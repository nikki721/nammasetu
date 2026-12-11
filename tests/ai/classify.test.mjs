import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createServer } from 'node:http';
import { Readable } from 'node:stream';
import test from 'node:test';
import { createClassifier, createCompletionVerifier } from '../../server/classify.mjs';

const photo = readFileSync(new URL('../../public/demo/pothole.webp', import.meta.url));
const observation = 'A depression is visible in the road surface.';
function upstream(category = 'pothole') {
  const output = JSON.stringify({ category, observation });
  return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text: output }] } }] });
}
async function request(fetchImpl, { bytes = photo, type = 'image/webp', method = 'POST', key = 'test-only' } = {}) {
  const req = Object.assign(Readable.from([bytes]), { headers: { 'content-type': type }, method });
  const res = { statusCode: 200, setHeader() {}, end(body) { this.json = JSON.parse(body); } };
  await createClassifier({ apiKey: key, fetchImpl })(req, res);
  return res;
}

test('sends the actual photo bytes and validates the model output', async () => {
  const res = await request(async (url, options) => {
    assert(url.endsWith('/gemini-3.1-flash-lite:generateContent'));
    assert.equal(options.headers['x-goog-api-key'], 'test-only');
    const payload = JSON.parse(options.body);
    assert.deepEqual(payload.contents[0].parts[1].inlineData, { mimeType: 'image/webp', data: photo.toString('base64') });
    return upstream();
  });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.json, { category: 'pothole', observation, model: 'gemini-3.1-flash-lite' });
});
for (const category of ['garbage', 'unclear', 'no_issue']) {
  test('accepts ' + category, async () => {
    assert.equal((await request(() => upstream(category))).json.category, category);
  });
}
for (const [name, fn, status] of [
  ['quota', () => new Response(null, { status: 429 }), 429],
  ['provider outage', () => new Response(null, { status: 503 }), 503],
  ['timeout', () => { throw new DOMException('timeout', 'TimeoutError'); }, 504],
  ['unknown category', () => upstream('unknown'), 502],
  ['blocked candidate', () => Response.json({ candidates: [{ finishReason: 'SAFETY' }] }), 502],
  ['malformed response', () => new Response('oops'), 502],
]) {
  test(name, async () => {
    const res = await request(fn);
    assert.equal(res.statusCode, status);
    assert.equal(typeof res.json.error, 'string');
  });
}
for (const [name, options, status] of [
  ['missing key', { key: '' }, 503],
  ['wrong method', { method: 'GET' }, 405],
  ['unsupported file', { type: 'text/plain' }, 415],
  ['wrong signature', { bytes: Buffer.from('hello') }, 400],
  ['oversize upload', { bytes: Buffer.alloc(3 * 1024 * 1024 + 1) }, 413],
]) {
  test(name, async () => {
    let contacted = false;
    const res = await request(() => { contacted = true; }, options);
    assert.equal(contacted, false);
    assert.equal(res.statusCode, status);
  });
}

test('recovers when Gemini becomes available after a 503', async () => {
  let calls = 0;
  const res = await request(() => ++calls === 1 ? new Response(null, { status: 503 }) : upstream());
  assert.equal(calls, 2);
  assert.equal(res.statusCode, 200);
});

test('sends a 413 over HTTP when the upload exceeds the size limit', async (t) => {
  const server = createServer(createClassifier({ apiKey: 'test-only', fetchImpl: () => assert.fail('contacted Gemini') }));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const response = await fetch(`http://127.0.0.1:${server.address().port}/api/classify`, {
    method: 'POST',
    headers: { 'Content-Type': 'image/webp' },
    body: Buffer.alloc(3 * 1024 * 1024 + 1),
  });
  assert.equal(response.status, 413);
  assert.match((await response.json()).error, /exceeds 3 MB/);
});
test('respects a long Retry-After without resending the photo', async () => {
  let calls = 0;
  const res = await request(() => {
    calls++;
    return new Response(null, { status: 503, headers: { 'Retry-After': '60' } });
  });
  assert.equal(calls, 1);
  assert.equal(res.statusCode, 503);
});

test('compares the original and completion photos and accepts only a supported verdict', async () => {
  const completed = readFileSync(new URL('../../public/demo/completed.webp', import.meta.url));
  const input = {
    category: 'pothole',
    original: 'data:image/webp;base64,' + photo.toString('base64'),
    completion: 'data:image/webp;base64,' + completed.toString('base64'),
  };
  const verify = async (payload, fetchImpl) => {
    const req = Object.assign(Readable.from([Buffer.from(JSON.stringify(payload))]), {
      headers: { 'content-type': 'application/json' },
      method: 'POST',
    });
    const res = { statusCode: 200, setHeader() {}, end(body) { this.json = JSON.parse(body); } };
    await createCompletionVerifier({ apiKey: 'test-only', fetchImpl })(req, res);
    return res;
  };
  const mockGemini = verdict => (_url, options) => {
    const request = JSON.parse(options.body);
    assert.deepEqual(request.contents[0].parts.filter(part => part.inlineData).map(part => part.inlineData.data), [
      photo.toString('base64'), completed.toString('base64'),
    ]);
    const text = JSON.stringify({ verdict, observation });
    return Response.json({ candidates: [{ finishReason: 'STOP', content: { parts: [{ text }] } }] });
  };
  for (const verdict of ['completed', 'not_completed', 'unclear']) {
    assert.equal((await verify(input, mockGemini(verdict))).json.verdict, verdict);
  }
  assert.equal((await verify(input, mockGemini('unsupported'))).statusCode, 502);
  const identical = await verify({ ...input, completion: input.original }, () => assert.fail('contacted Gemini'));
  assert.equal(identical.json.verdict, 'unclear');
});

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { beforeEach, test } from 'node:test';
import { dataService } from '../../src/services/dataService.ts';
import { classifyReport } from '../../src/services/photoWorkflow.ts';

const bytes = readFileSync(new URL('../../public/demo/pothole.webp', import.meta.url));
const report = {
  id: 'local-photo-test', category: 'other', reportedBy: 'test-citizen', description: '', status: 'reported',
  location: { lat: 12, lng: 77 }, photoUrl: 'data:image/webp;base64,' + bytes.toString('base64'),
};
beforeEach(() => {
  const memory = new Map();
  globalThis.window = { localStorage: {
    getItem: key => memory.get(key), setItem: (key, value) => memory.set(key, value),
  } };
  dataService.issues.add(report);
});
async function run(category) {
  let calls = 0;
  const steps = [];
  globalThis.fetch = async (path, init) => {
    calls++;
    assert.equal(path, '/api/classify');
    assert.deepEqual(Buffer.from(await init.body.arrayBuffer()), bytes);
    return Response.json({ category, observation: 'Test observation', model: 'fixture-model' });
  };
  await classifyReport(report, step => steps.push(step));
  await classifyReport(report, () => assert.fail('repeated analysis'));
  assert.deepEqual(steps, [1, 2]);
  assert.equal(calls, 1);
  return dataService.issues.getById(report.id);
}
test('routes using the visual category and preserves the citizen selection', async () => {
  dataService.issues.add({ ...report, id: 'nearby', category: 'pothole' });
  const stored = await run('pothole');
  assert.equal(stored.category, 'other');
  assert.equal(stored.ai.detectedCategory, 'pothole');
  assert.deepEqual(stored.ai.duplicateIssueIds, ['nearby']);
  assert(stored.ai.recommendedDepartmentId);
  assert(stored.ai.priorityToken);
  assert.equal(stored.ai.simulated, undefined);
  assert.equal(stored.ai.confidence, undefined);
});
for (const category of ['no_issue', 'unclear']) {
  test(category + ' is saved for review without triage', async () => {
    const stored = await run(category);
    assert.equal(stored.photoClassification.category, category);
    assert.equal(stored.ai, undefined);
  });
}
test('a service failure leaves the original report available for retry', async () => {
  globalThis.fetch = async () => Response.json({ error: 'Quota reached' }, { status: 429 });
  await assert.rejects(classifyReport(report, () => {}), /Quota reached/);
  assert.deepEqual(dataService.issues.getById(report.id), report);
  await run('garbage');
});

test('identifies a missing API route when the host serves the app HTML', async () => {
  globalThis.fetch = async () => new Response('<!doctype html>', {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
  await assert.rejects(classifyReport(report, () => {}), /app server is serving \/api\/classify/);
  assert.deepEqual(dataService.issues.getById(report.id), report);
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createSharedApi } from '../../server/shared.mjs';

test('shared rooms isolate records and photos and reject concurrent writes', async t => {
  const server = createServer(createSharedApi(':memory:'));
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = 'http://127.0.0.1:' + server.address().port;
  const request = (key, headers = {}, body) => fetch(url, {
    method: body ? 'PUT' : 'GET',
    headers: { Authorization: 'Bearer ' + key.repeat(64), ...headers }, body,
  });
  assert.equal((await fetch(url)).status, 401);
  const snapshot = { issues: [{ id: 'i1' }], assignments: [], notifications: [] };
  const write = () => request('a', { 'X-Version': '0' }, JSON.stringify(snapshot));
  assert.equal((await write()).status, 204);
  assert.equal((await write()).status, 409);
  assert.deepEqual(await (await request('a')).json(), snapshot);
  assert.deepEqual(await (await request('b')).json(), {});
  const headers = { 'X-Photo-Id': 'test', 'Content-Type': 'image/webp' };
  const photo = await import('node:fs').then(fs => fs.readFileSync('public/demo/pothole.webp'));
  assert.equal((await request('a', headers, photo)).status, 201);
  assert.equal((await request('b', headers)).status, 404);
  assert.deepEqual(Buffer.from(await (await request('a', headers)).arrayBuffer()), photo);
});

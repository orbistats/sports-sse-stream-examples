import { test } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { stream } from '../lib/client.js';

test('delivers events once, in order', async () => {
  const server = http.createServer((q, res) => {
    res.writeHead(200, { 'content-type': 'text/event-stream' });
    for (const v of [1, 2, 2, 1, 3]) res.write(`event: provider-event\ndata: {"version":${v}}\n\n`);
  }).listen(0);
  const ctl = new AbortController(), got = [];
  await stream({ base: `http://localhost:${server.address().port}`, key: 'k', signal: ctl.signal,
    onEvent: m => { got.push(m.version); if (m.version === 3) ctl.abort(); } });
  server.closeAllConnections(); server.close();
  assert.deepEqual(got, [1, 2, 3]);
});

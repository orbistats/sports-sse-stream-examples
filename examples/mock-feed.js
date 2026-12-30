// Local stand-in for the feed, with synthetic events. Not the real API.
import http from 'node:http';
let version = 0;
http.createServer((req, res) => {
  if (!req.url.startsWith('/api/customer/provider-data/stream')) return res.writeHead(404).end();
  version = Math.max(version, Number(new URL(req.url, 'http://x').searchParams.get('since')) || 0);
  res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
  const send = () => { const m = { version: ++version, data: { orbistatsId: 'DEMO-1', sport: 'football', live: true, synthetic: true } };
    res.write(`event: provider-event\nid: ${m.version}\ndata: ${JSON.stringify(m)}\n\n`); };
  send();
  const t = setInterval(send, 2000);
  res.on('close', () => clearInterval(t));
}).listen(4100, () => console.log('Mock feed on http://localhost:4100'));

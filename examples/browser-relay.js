// Server-side relay: the browser uses EventSource and never sees your key.
import http from 'node:http';
import { stream } from '../lib/client.js';
try { process.loadEnvFile(); } catch {}
const { ORBISTATS_BASE_URL: base = 'http://localhost:4100', ORBISTATS_KEY: key = 'demo' } = process.env;
const clients = new Set();
const page = `<!doctype html><meta charset="utf-8"><title>Sports SSE stream</title><h1>Live events</h1><ul id="list"></ul>
<script>new EventSource('/events').onmessage=e=>{const m=JSON.parse(e.data),li=document.createElement('li');
li.textContent=[m.version,m.data.orbistatsId,m.data.sport].join(' | ');list.prepend(li);if(list.children.length>50)list.lastChild.remove()}</script>`;
http.createServer((req, res) => {
  if (req.url === '/events') {
    res.writeHead(200, { 'content-type': 'text/event-stream', 'cache-control': 'no-cache' });
    res.write(': connected\n\n');
    clients.add(res); return res.on('close', () => clients.delete(res));
  }
  res.writeHead(200, { 'content-type': 'text/html' }).end(page);
}).listen(3000, () => console.log('http://localhost:3000'));
await stream({ base, key, onEvent: m => clients.forEach(c => c.write(`data: ${JSON.stringify(m)}\n\n`)) });

// Orbistats SSE client with resume, backoff and duplicate protection.
import { readEvents } from './sse.js';

export async function stream({ base, key, onEvent, since = 0, signal }) {
  let wait = 1000, last = since;
  while (!signal?.aborted) {
    const ctl = new AbortController();
    let idle;
    const watch = () => { clearTimeout(idle); idle = setTimeout(() => ctl.abort(), 45000); };
    try {
      watch();
      const res = await fetch(`${base}/api/customer/provider-data/stream?since=${last}`, {
        headers: { 'X-Customer-Key': key, accept: 'text/event-stream', 'Last-Event-ID': String(last) },
        signal: signal ? AbortSignal.any([signal, ctl.signal]) : ctl.signal });
      if (res.status === 401 || res.status === 403)
        throw Object.assign(new Error(`HTTP ${res.status}: check your key`), { fatal: true });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      for await (const e of readEvents(res.body)) {
        watch();
        if (e.type !== 'provider-event') continue;
        const message = JSON.parse(e.data);
        const version = Number(message.version ?? e.id);
        if (version && version <= last) continue;       // duplicate or old
        await onEvent(message);
        if (version) last = version;                    // advance after processing
        wait = 1000;
      }
    } catch (err) {
      if (err.fatal) throw err;
      if (!signal?.aborted) console.error('Stream error:', err.message);
    } finally { clearTimeout(idle); }
    if (!signal?.aborted) await new Promise(r => setTimeout(r, wait + Math.random() * 500));
    wait = Math.min(wait * 2, 30000);
  }
}

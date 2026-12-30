![Sports SSE Stream Examples by Orbistats](assets/banner.svg)

# Sports SSE Stream Examples

[Why SSE](#why-sse) · [Quickstart](#quickstart) · [Architecture](#architecture) · [Resume](#resume-and-reliability) · [Resources](#resources)

Node.js examples for consuming the live feed of the [Orbistats Sports Data API](https://orbistats.com/api/sports-data-api.html) with Server-Sent Events. Educational samples, not an official SDK. No dependencies.

## Why SSE
SSE is one-way push over plain HTTP, a good fit when your app only needs to receive. If you need to change filters on an open connection, look at the [WebSocket Sports Data API](https://orbistats.com/api/websocket-api.html).

## Quickstart
Requires Node.js 20.12 or newer.
```bash
git clone https://github.com/orbistats/sports-sse-stream-examples.git
cd sports-sse-stream-examples
npm run mock      # terminal 1: synthetic local feed
npm run console   # terminal 2
npm run relay     # or a browser view on http://localhost:3000
npm test
```
For the real feed, [request access](https://orbistats.com/request-access.html), copy `.env.example` to `.env` and replace both values.

## Architecture
```mermaid
flowchart LR
  A[Orbistats SSE feed] -->|X-Customer-Key| B[lib/client.js]
  B --> C[console example]
  B --> D[browser relay]
  D -->|EventSource| E[Browser]
```

## Examples
| File | Shows |
| --- | --- |
| `examples/console.js` | Reading `provider-event` messages |
| `examples/browser-relay.js` | Keeping the key on the server |
| `examples/curl.sh` | Inspecting the raw stream |

## Resume and reliability
The client sends the last version as `since` and `Last-Event-ID`, ignores older versions, backs off on errors and reconnects after 45 seconds of silence.

> **Verify before production:** check the event payload, resume parameters and keep-alive timing against your own account. The mock feed is not proof of real API behaviour. The cursor is held in memory; persist it if events must survive restarts. The relay has no login.

## Resources
- [Live Sports Scores API](https://orbistats.com/api/live-scores-api.html)
- [Webhook forwarding guide](https://orbistats.com/api/webhooks-api.html)
- [Orbistats API Documentation](https://docs.orbistats.com/)
- [Pricing](https://orbistats.com/pricing.html)

## License
Code: MIT. Feed data follows [Orbistats data licensing](https://orbistats.com/data-licensing.html).

import { stream } from '../lib/client.js';
try { process.loadEnvFile(); } catch {}
const { ORBISTATS_BASE_URL: base = 'http://localhost:4100', ORBISTATS_KEY: key = 'demo' } = process.env;
await stream({ base, key, onEvent: m => console.log(m.version, m.data.orbistatsId, m.data.sport) });

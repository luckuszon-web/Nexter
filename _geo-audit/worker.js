// Cloudflare Worker til Nexters gratis GEO-tjek.
//   GET https://<worker>/?url=dinvirksomhed.dk   ->  JSON med score og forbedringspunkter
// Udrulning: se geo-audit/README.md.
import { audit, AuditError } from './collect.js';

const ALLOWED_ORIGINS = ['https://nexter.dk', 'https://www.nexter.dk', 'http://localhost:8000', 'http://127.0.0.1:8000'];
const LIMIT = 8;            // forespørgsler pr. IP ...
const WINDOW_MS = 10 * 60_000; // ... pr. 10 minutter (pr. Worker-instans; supplér med Cloudflare Rate Limiting)
const hits = new Map();

function cors(origin) {
  const h = { 'content-type': 'application/json; charset=utf-8', vary: 'Origin' };
  if (origin && ALLOWED_ORIGINS.includes(origin)) { h['access-control-allow-origin'] = origin; h['access-control-allow-methods'] = 'GET, OPTIONS'; }
  return h;
}
const json = (body, status, origin, extra = {}) => new Response(JSON.stringify(body), { status, headers: { ...cors(origin), ...extra } });

function limited(ip) {
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < WINDOW_MS);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) for (const [k, v] of hits) if (!v.some((t) => now - t < WINDOW_MS)) hits.delete(k);
  return list.length > LIMIT;
}

export default {
  async fetch(request) {
    const origin = request.headers.get('origin');
    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors(origin) });
    if (request.method !== 'GET') return json({ error: 'method', message: 'Brug GET.' }, 405, origin);
    if (origin && !ALLOWED_ORIGINS.includes(origin)) return json({ error: 'origin', message: 'Ikke tilladt.' }, 403, origin);

    const ip = request.headers.get('cf-connecting-ip') || 'unknown';
    if (limited(ip)) return json({ error: 'rate_limited', message: 'Du har tjekket mange sider på kort tid. Prøv igen om lidt.' }, 429, origin);

    const target = new URL(request.url).searchParams.get('url');
    try {
      const result = await audit(target);
      return json(result, 200, origin, { 'cache-control': 'public, max-age=300' });
    } catch (e) {
      if (e instanceof AuditError) return json({ error: e.code, message: e.message }, e.status, origin);
      return json({ error: 'internal', message: 'Noget gik galt hos os. Prøv igen om et øjeblik.' }, 500, origin);
    }
  },
};

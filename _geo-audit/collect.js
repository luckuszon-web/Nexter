// Henter forside + robots.txt, llms.txt og sitemap for en adresse og kører analysen.
import { analyze } from './analyze.js';

const UA = 'Mozilla/5.0 (compatible; NexterGEOAudit/1.0; +https://nexter.dk/)';
const MAX_HTML = 1_500_000;
const MAX_FILE = 300_000;

export class AuditError extends Error {
  constructor(code, message, status = 400) { super(message); this.code = code; this.status = status; }
}

export function normalizeTarget(input) {
  let s = String(input || '').trim();
  if (!s || s.length > 300) throw new AuditError('bad_url', 'Skriv adressen på din hjemmeside, fx dinvirksomhed.dk.');
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  let u;
  try { u = new URL(s); } catch { throw new AuditError('bad_url', 'Adressen ser ikke ud til at være gyldig.'); }
  if (!/^https?:$/.test(u.protocol)) throw new AuditError('bad_url', 'Kun http- og https-adresser kan tjekkes.');
  const h = u.hostname.toLowerCase();
  const privateHost = h === 'localhost' || h.endsWith('.localhost') || h.endsWith('.local') || h.endsWith('.internal') || h.endsWith('.onion')
    || /^\d{1,3}(\.\d{1,3}){3}$/.test(h) || h.includes(':') || h.startsWith('[') || !h.includes('.');
  if (privateHost || u.username || u.password || (u.port && u.port !== '80' && u.port !== '443')) throw new AuditError('bad_url', 'Den adresse kan ikke tjekkes. Brug dit domænenavn, fx dinvirksomhed.dk.');
  u.hash = '';
  return u;
}

async function readLimited(res, max) {
  const reader = res.body && res.body.getReader ? res.body.getReader() : null;
  if (!reader) return (await res.text()).slice(0, max);
  const dec = new TextDecoder(); let out = ''; let size = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.length; out += dec.decode(value, { stream: true });
    if (size >= max) { await reader.cancel(); break; }
  }
  return out;
}

async function get(url, max, timeout = 8000) {
  const t0 = Date.now();
  const res = await fetch(url, { headers: { 'user-agent': UA, accept: 'text/html,application/xhtml+xml,text/plain;q=0.9,*/*;q=0.5' }, redirect: 'follow', signal: AbortSignal.timeout(timeout) });
  const ttfb = Date.now() - t0;
  const text = await readLimited(res, max);
  const headers = {}; res.headers.forEach((v, k) => { headers[k.toLowerCase()] = v; });
  return { status: res.status, url: res.url || url, headers, text, ttfb };
}

export async function audit(input, { fetchImpl } = {}) {
  const orig = globalThis.fetch;
  if (fetchImpl) globalThis.fetch = fetchImpl;
  try {
    const target = normalizeTarget(input);
    let page;
    try { page = await get(target.toString(), MAX_HTML); }
    catch (e) { throw new AuditError('fetch_failed', 'Vi kunne ikke hente siden. Tjek at adressen er rigtig, og at siden er tilgængelig fra internettet.', 502); }
    const finalUrl = new URL(page.url);
    // beskyt mod omdirigering til interne adresser
    normalizeTarget(finalUrl.toString());
    const ctype = page.headers['content-type'] || '';
    if (!/html|xml/i.test(ctype) && !/<html|<!doctype/i.test(page.text.slice(0, 2000))) throw new AuditError('not_html', 'Adressen returnerer ikke en hjemmeside (HTML).', 422);
    const origin = finalUrl.origin;

    const file = async (path, accept) => {
      try { const r = await get(origin + path, MAX_FILE, 6000); return r.status === 200 && accept(r) ? r.text : null; } catch { return null; }
    };
    const looksHtml = (r) => /<html|<!doctype/i.test(r.text.slice(0, 500));
    const [robotsTxt, llmsTxt] = await Promise.all([
      file('/robots.txt', (r) => !looksHtml(r)),
      file('/llms.txt', (r) => !looksHtml(r) && r.text.trim().length > 10),
    ]);
    const robotsSitemaps = (robotsTxt || '').split(/\r?\n/).map((l) => l.match(/^\s*sitemap\s*:\s*(\S+)/i)).filter(Boolean).map((m) => m[1]);
    let sitemapOk = false;
    for (const sm of [...robotsSitemaps.slice(0, 2), origin + '/sitemap.xml']) {
      try { const r = await get(sm, MAX_FILE, 6000); if (r.status === 200 && /<urlset|<sitemapindex/i.test(r.text)) { sitemapOk = true; break; } } catch { /* prøv næste */ }
    }
    return analyze({ url: finalUrl.toString(), status: page.status, html: page.text, headers: page.headers, ttfb: page.ttfb, robotsTxt, llmsTxt, sitemapOk });
  } finally { if (fetchImpl) globalThis.fetch = orig; }
}

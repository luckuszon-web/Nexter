// Tjekker den byggede side (_site) for de fejl, der før er rettet bagefter i Nexters projekter.
// Kør: npm test   (bygger og tjekker). Fejler med exit 1, så GitHub Actions stopper udgivelsen.
import fs from "node:fs";
import path from "node:path";

const SITE = path.resolve("_site");
const site = JSON.parse(fs.readFileSync("src/_data/site.json", "utf8"));
const problems = [], warnings = [];
const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]));
const pages = walk(SITE).filter((f) => f.endsWith(".html")).map((f) => ({
  url: "/" + path.relative(SITE, f).replace(/index\.html$/, "").replace(/\\/g, "/"),
  html: fs.readFileSync(f, "utf8"),
}));
const strip = (s) => s.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)[\s\S]*?<\/\1>/g, "");
const text = (s) => strip(s).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ");

const seenT = new Map(), seenD = new Map();
for (const p of pages) {
  const at = (m) => problems.push(`${p.url}: ${m}`);
  const title = p.html.match(/<title>([^<]*)<\/title>/)?.[1] ?? "";
  const desc = p.html.match(/<meta name="description" content="([^"]*)"/)?.[1] ?? "";
  if (!title) at("mangler <title>"); else if (title.replace(/&amp;/g, "&").length > 60) warnings.push(`${p.url}: titlen er ${title.length} tegn (Google viser ca. 60)`);
  if (!desc) at("mangler meta-beskrivelse"); else if (desc.length > 160) warnings.push(`${p.url}: beskrivelsen er ${desc.length} tegn (hold den under 160)`);
  if (p.url !== "/404.html") {
    if (seenT.has(title)) at(`samme titel som ${seenT.get(title)}`); seenT.set(title, p.url);
    if (seenD.has(desc)) at(`samme beskrivelse som ${seenD.get(desc)}`); seenD.set(desc, p.url);
  }
  const h1 = (strip(p.html).match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) at(`${h1} H1'er (skal være præcis 1)`);
  if (!p.html.includes('rel="canonical"')) at("mangler canonical");
  if (/\{\{|\{%/.test(p.html)) at("indeholder ufortolket {{ }} eller {% %}");
  if (/fonts\.googleapis|fonts\.gstatic|kit\.fontawesome|use\.fontawesome/.test(p.html)) at("henter skrifter eller ikoner udefra (host dem selv)");
  if (/<script[^>]+src="https?:\/\//.test(p.html)) at("indlæser et eksternt script uden samtykke");
  if (!p.html.includes(`CVR ${site.cvr}`)) at("footeren mangler CVR");
  if (!p.html.includes("/privatlivspolitik/")) at("mangler link til privatlivspolitik");
  if (/[–—]/.test(text(p.html))) at("indeholder tankestreg (– eller —). Brug komma eller punktum");
  for (const img of p.html.match(/<img\b[^>]*>/g) || []) {
    if (!/\balt=/.test(img)) at(`billede uden alt: ${img.slice(0, 80)}`);
    if (/src="data:/.test(img)) at("base64-billede i HTML (læg det som fil)");
    if (!/\bwidth=/.test(img) || !/\bheight=/.test(img)) warnings.push(`${p.url}: billede uden width/height (giver hop i layoutet)`);
  }
  if (/cdn-cgi\/l\/email-protection/.test(p.html)) at("Cloudflare-sløret e-mail (brug et almindeligt mailto-link)");
}
for (const f of ["robots.txt", "sitemap.xml", "llms.txt"]) if (!fs.existsSync(path.join(SITE, f))) problems.push(`mangler /${f}`);
if (/example\.dk|12345678|XXXXXXXX/.test(JSON.stringify(site))) warnings.push("site.json indeholder stadig eksempeldata");

warnings.forEach((w) => console.log("ADVARSEL  " + w));
problems.forEach((p) => console.log("FEJL      " + p));
console.log(problems.length ? `\n${problems.length} fejl på ${pages.length} sider.` : `\nAlle ${pages.length} sider er OK.`);
process.exit(problems.length ? 1 : 0);

// Rebuilt on demand by pushing a change to this file; otherwise weekly. (rebuild 2026-12-10: listing removed by owner)
// Generate city + service landing pages ("Plumbing Drain Repair in Houston, TX") from the
// live provider directory, so Google can send people searching for a service in their city.
//
// Run: node scripts/generate-local-pages.mjs            (fetches the public directory)
//      LOCAL_PAGES_DATA=rows.json node scripts/...      (offline test with saved rows)
//
// Only real listings are used. A city/service page is created only when at least MIN_PER_PAGE
// providers are listed there, so no page is thin or empty. Phone numbers and web links are
// stripped from descriptions: contact details stay behind sign-in, as on the rest of the site.
import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const SITE = 'https://texcontractor.com';
const SUPABASE_URL = 'https://rryehtaskbjnfbodymjj.supabase.co';
const SUPABASE_KEY = 'sb_publishable_10LgFmHximAplWyQXKNopw_2peqDb7r';
const MIN_PER_PAGE = Number(process.env.LOCAL_MIN_PER_PAGE || 5);
const CITY_MIN = Number(process.env.LOCAL_CITY_MIN || 3); // city hubs with fewer listings are noindex
const PAGE_INDEX_MIN = Number(process.env.LOCAL_PAGE_INDEX_MIN || 3); // every city+service has a page; smaller ones are noindex
const NEARBY_MILES = Number(process.env.LOCAL_NEARBY_MILES || 25); // nearby cities used to fill small pages
const NEARBY_TARGET = Number(process.env.LOCAL_NEARBY_TARGET || 9); // fill a page up to this many pros
const NEARBY_INDEX_MIN = Number(process.env.LOCAL_NEARBY_INDEX_MIN || 6); // local + nearby needed to index a small page
const OUT = join(root, 'local');

const STATES = { AL:'Alabama',AK:'Alaska',AZ:'Arizona',AR:'Arkansas',CA:'California',CO:'Colorado',CT:'Connecticut',DE:'Delaware',FL:'Florida',GA:'Georgia',HI:'Hawaii',ID:'Idaho',IL:'Illinois',IN:'Indiana',IA:'Iowa',KS:'Kansas',KY:'Kentucky',LA:'Louisiana',ME:'Maine',MD:'Maryland',MA:'Massachusetts',MI:'Michigan',MN:'Minnesota',MS:'Mississippi',MO:'Missouri',MT:'Montana',NE:'Nebraska',NV:'Nevada',NH:'New Hampshire',NJ:'New Jersey',NM:'New Mexico',NY:'New York',NC:'North Carolina',ND:'North Dakota',OH:'Ohio',OK:'Oklahoma',OR:'Oregon',PA:'Pennsylvania',RI:'Rhode Island',SC:'South Carolina',SD:'South Dakota',TN:'Tennessee',TX:'Texas',UT:'Utah',VT:'Vermont',VA:'Virginia',WA:'Washington',WV:'West Virginia',WI:'Wisconsin',WY:'Wyoming',DC:'District of Columbia' };

const esc = (s) => String(s ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const slug = (s) => String(s).toLowerCase().normalize('NFKD').replace(/[\u0300-\u036f]/g, '').replace(/&/g, ' and ').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 85);
const titleCase = (s) => String(s || '').trim().replace(/\s+/g, ' ').toLowerCase().replace(/(^|[\s\-'.])\S/g, (m) => m.toUpperCase());
// Craigslist page chrome ("CL dallas > services > ... reply favorite flag") that slipped into some
// imported descriptions, decorative unicode fonts and emoji are removed before anything is shown.
const JUNK_LINE = /^(cl|post|account|reply|favorite|favorites|hide|flag|share|⚐|◀.*|.*▶|\d+ favorites?|posted .*|updated .*|©.*|.*map data.*|.*>\s*)$/i;
const plain = (s) => String(s || '').normalize('NFKC').replace(/[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu, '');
const cleanAbout = (s) => {
  let lines = String(s || '').normalize('NFKC').split(/\n+/).map((l) => l.trim()).filter(Boolean);
  // A pasted Craigslist page starts with "CL" and its navigation; the real text follows "Posted …".
  if (/^cl$/i.test(lines[0] || '')) { const at = lines.findIndex((l) => /^posted\b/i.test(l)); lines = at >= 0 ? lines.slice(at + 1) : []; }
  lines = lines.filter((l) => !JUNK_LINE.test(l) && !/prev.*next/i.test(l)).map(plain).map((l) => l.trim()).filter(Boolean);
  let text = lines.join(' ')
    .replace(/https?:\/\/\S+|www\.\S+/gi, '')
    .replace(/\b[\w.+-]+@[\w-]+\.[\w.]+\b/g, '')
    .replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}/g, '')
    .replace(/[*]{2,}/g, ' ').replace(/\s+/g, ' ').trim()
    .replace(/\b(call|text|call or text|call\/text)( me| us)?( at| now| today)?\s*[:.!]*$/i, '').trim();
  if (text.length > 240) text = text.slice(0, 240).replace(/\s+\S*$/, '') + '…';
  return text;
};
const cleanName = (s) => plain(s).replace(/\s*@\s*[a-z0-9-]+(\.[a-z]{2,})*\b/gi, ' ').replace(/[*()\[\]"“”]+/g, ' ').replace(/^[^\p{L}\p{N}]+|[^\p{L}\p{N}.!)]+$/gu, '').replace(/\s+/g, ' ').trim();

async function fetchAll(table, select, extra = {}) {
  const rows = [];
  for (let offset = 0; ; offset += 1000) {
    const q = new URLSearchParams({ select, order: 'id.asc', limit: '1000', offset: String(offset), ...extra });
    const r = await fetch(`${SUPABASE_URL}/rest/v1/${table}?${q}`, { headers: { apikey: SUPABASE_KEY } });
    if (!r.ok) throw new Error(`${table}: HTTP ${r.status} ${await r.text()}`);
    const page = await r.json();
    rows.push(...page);
    if (page.length < 1000) return rows;
  }
}

async function loadRows() {
  if (process.env.LOCAL_PAGES_DATA) return JSON.parse(readFileSync(process.env.LOCAL_PAGES_DATA, 'utf8'));
  const imported = await fetchAll('texcontractor_approved_imported_directory', 'id,business_name,service,city,state,about,speaks_spanish');
  const registered = await fetchAll('texcontractor_public_services', 'id,display_name,service,city,state,about,speaks_spanish', { is_published: 'eq.true' });
  const rows = [
    ...registered.map((r) => ({ id: r.id, kind: 'contractor', name: r.display_name, service: r.service, city: r.city, state: r.state, about: r.about, es: !!r.speaks_spanish })),
    ...imported.map((r) => ({ id: r.id, kind: 'imported', name: r.business_name, service: r.service, city: r.city, state: r.state, about: r.about, es: !!r.speaks_spanish })),
  ];
  await tagRepeatedNames(rows);
  return rows;
}

// Owner 11-29: many listings from ads had no business name and got "City + Service" (e.g. 25x "Houston Movers").
// Repeated names (same name + service + state) get " #123" = last 3 digits of their phone, the same digits
// already shown on the site's Text button. The page URL keeps the original name (slugName) so links do not change.
async function tagRepeatedNames(rows) {
  const key = (r) => [String(r.name || '').trim().toLowerCase(), r.service, r.state].join('|');
  const count = new Map();
  for (const r of rows) count.set(key(r), (count.get(key(r)) || 0) + 1);
  const dup = rows.filter((r) => r.kind === 'contractor' && count.get(key(r)) > 1);
  if (!dup.length) return;
  const last3 = new Map();
  for (let i = 0; i < dup.length; i += 100) {
    const ids = dup.slice(i, i + 100).map((r) => r.id);
    try {
      const res = await fetch(`${SUPABASE_URL}/rest/v1/rpc/texcontractor_phone_last3`, { method: 'POST', headers: { apikey: SUPABASE_KEY, Authorization: `Bearer ${SUPABASE_KEY}`, 'Content-Type': 'application/json' }, body: JSON.stringify({ p_ids: ids }) });
      if (res.ok) for (const x of await res.json()) if (/^\d{3}$/.test(x.last3 || '')) last3.set(x.id, x.last3);
    } catch (_) {}
  }
  let n = 0;
  for (const r of dup) { const t = last3.get(r.id); if (t) { r.slugName = r.name; r.name = `${String(r.name).trim()} #${t}`; n++; } }
  console.log(`Repeated names tagged with #last3: ${n} of ${dup.length}`);
}

const gtag = `<script async src="https://www.googletagmanager.com/gtag/js?id=AW-18516159223"></script>
<script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','AW-18516159223');</script>`;

const css = `:root{--ink:#14262b;--muted:#5a6c70;--line:#dbe4e6;--bg:#f5f8f8;--card:#fff;--accent:#0b6a55;--accent-soft:#e3f2ee;--gold:#f5b84b}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.6 system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}
a{color:var(--accent)}.wrap{max-width:960px;margin:0 auto;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}
header.top{background:#fff;border-bottom:1px solid var(--line)}header.top .wrap{display:flex;align-items:center;justify-content:space-between;gap:12px;padding-block:10px}
header.top img{height:44px;width:auto;display:block}.crumbs{font-size:14px;color:var(--muted);padding-block:14px 0}.crumbs a{color:var(--muted)}
h1{font-size:clamp(26px,5vw,38px);line-height:1.15;margin:10px 0 8px;text-wrap:balance}.lead{color:#111;max-width:68ch;margin:0 0 18px}
.cta{display:inline-flex;align-items:center;justify-content:center;min-height:48px;padding:0 20px;border-radius:12px;background:var(--gold);color:#1b1b1b;font-weight:800;text-decoration:none}
.reqbox{display:block;margin:6px 0 22px;padding:18px 20px;border-radius:16px;background:#1d4ed8;color:#fff;text-decoration:none;box-shadow:0 6px 18px rgba(29,78,216,.25)}.reqbox b{display:block;font-size:1.25rem;line-height:1.3;margin-bottom:6px}.reqbox span{display:block;opacity:.95;line-height:1.45}.reqbox .reqbtn{display:inline-block;margin-top:12px;padding:10px 18px;border-radius:10px;background:#facc15;color:#1b1b1b;font-weight:800;opacity:1}.reqbox:hover{background:#1e40af}.cta.alt{background:var(--accent);color:#fff}.cta.req{background:#1d4ed8;color:#fff}.ctas{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 26px}
.hablo{display:inline-flex;align-items:center;gap:6px;align-self:flex-start;padding:3px 10px 3px 6px;border-radius:999px;background:#fff;border:2px solid #006847;font-weight:800;font-size:13px;color:#111}.hablo .mxf{flex:none;border-radius:3px;box-shadow:0 0 0 1px #cfd8d3}.hablo b{color:#006847}.hablo em{font-style:normal;color:#ce1126}
.nearest{display:block;margin:0 0 22px;padding:16px 20px;border-radius:14px;background:#f5b84b;border:2px solid #d4a017;color:#000;text-decoration:none;box-shadow:0 4px 14px rgba(212,160,23,.35)}.nearest b{display:block;font-size:clamp(18px,3.4vw,22px);line-height:1.25}.nearest span{display:block;font-size:15px;font-weight:600;margin-top:4px}.nearest:hover{background:#ffc94d}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,280px),1fr));gap:14px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;display:flex;flex-direction:column;gap:8px;min-width:0}
.card h3{margin:0;font-size:18px;line-height:1.3}.card .loc{font-size:13px;color:var(--muted);font-weight:600}.card p{margin:0;color:#34484c;font-size:15px}
.card a.more{margin-top:auto;font-weight:700;text-decoration:none}.badge{display:inline-block;background:var(--accent-soft);color:var(--accent);font-size:12px;font-weight:700;border-radius:999px;padding:2px 10px;align-self:flex-start}
h2{font-size:22px;margin:34px 0 10px}.links{display:flex;flex-wrap:wrap;gap:8px;padding:0;margin:0;list-style:none}
.links a{display:inline-block;background:#fff;border:2px solid #d4a017;border-radius:999px;padding:7px 14px;text-decoration:none;color:#000;font-size:15px;font-weight:700;box-shadow:0 0 0 1px #f7d774 inset,0 1px 4px rgba(212,160,23,.35)}
.links a:hover{background:#fff8e1;border-color:#f5b800}.links a span{color:#000;font-weight:800}.note{font-size:14px;color:var(--muted);max-width:70ch}
footer{margin-top:40px;border-top:1px solid var(--line);background:#fff}footer .wrap{padding-block:18px;font-size:14px;color:var(--muted);display:flex;gap:14px;flex-wrap:wrap}`;

// Owner 11-22: customers first. Big "post your request" box at the top of every city page.
function reqBox({ service, city, state, es = false, term }) {
  const q = new URLSearchParams({ post: 1, ...(service ? { service } : {}), ...(city ? { city } : {}), ...(state ? { state } : {}), utm_source: 'local_req' });
  const href = `/requests.html?${q}`;
  const what = term || service;
  if (es) return `<a class="reqbox" href="${esc(href)}"><b>¿Necesitas ${what ? esc(what.toLowerCase()) : 'un profesional'}${city ? ` en ${esc(city)}` : ''}? Publica tu solicitud gratis</b><span>Describe el trabajo y agrega fotos. Los profesionales cerca de ti te mandan mensaje con su oferta y tú eliges.</span><span class="reqbtn">Publicar mi solicitud →</span></a>`;
  return `<a class="reqbox" href="${esc(href)}"><b>Need ${what ? esc(what.toLowerCase()) : 'a pro'}${city ? ` in ${esc(city)}` : ''}? Post your request free</b><span>Describe the job and add photos. Local pros text you with offers, and you choose.</span><span class="reqbtn">Post my request →</span></a>`;
}
function page({ path, title, description, crumbs, body, jsonld, noindex, lang = 'en', alt = null, css: cssMode = 'shared' }) {
  const url = `${SITE}/${path}`;
  const es = lang === 'es';
  // alt = { en: 'local/…', es: 'es/local/…' } when both language versions of a page exist.
  const hreflang = alt ? `<link rel="alternate" hreflang="en" href="${SITE}/${alt.en}"><link rel="alternate" hreflang="es" href="${SITE}/${alt.es}"><link rel="alternate" hreflang="x-default" href="${SITE}/${alt.en}">` : '';
  return `<!doctype html>
<html lang="${lang}"><head>
${gtag}
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex,follow' : 'index,follow'}"><link rel="canonical" href="${url}">${hreflang}
<meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(description)}"><meta property="og:url" content="${url}"><meta property="og:type" content="website"><meta property="og:image" content="${SITE}/texcontractor-logo.png">
<link rel="icon" type="image/png" sizes="192x192" href="/texcontractor-icon-192.png">
<script src="/tex-readable.js?v=5" defer></script><script src="/tex-local-zip.js?v=1" defer></script>
${cssMode === 'inline' ? `<style>${css}</style>` : '<link rel="stylesheet" href="/tc-local.css?v=1">'}
${jsonld ? `<script type="application/ld+json">${JSON.stringify(jsonld).replace(/</g, '\\u003c')}</script>` : ''}
</head><body>
<header class="top"><div class="wrap"><a href="/" aria-label="TexContractor home"><img src="/texcontractor-logo.png" alt="TexContractor" width="132" height="44"></a>${alt ? `<span style="display:flex;gap:10px;align-items:center"><a href="/${es ? alt.en : alt.es}" hreflang="${es ? 'en' : 'es'}" lang="${es ? 'en' : 'es'}" style="font-weight:700">${es ? 'English' : 'Español'}</a><a class="cta" href="/auth.html">${es ? 'Regístrate' : 'Sign up'}</a></span>` : '<a class="cta" href="/auth.html">Sign up</a>'}</div></header>
<main class="wrap">
<nav class="crumbs" aria-label="Breadcrumb">${crumbs.map(([label, href]) => href ? `<a href="${href}">${esc(label)}</a>` : esc(label)).join(' › ')}</nav>
${body}
</main>
<footer><div class="wrap">${es ? '<a href="/">TexContractor</a><a href="/es/local/tx/">Buscar por ciudad en Texas</a><a href="/es/servicios/">Todos los servicios</a><span>Los perfiles vienen del directorio de TexContractor y cambian con el tiempo. Confirma los detalles directamente con cada proveedor.</span>' : '<a href="/">TexContractor home</a><a href="/local/">Browse by city</a><a href="/services/">All services</a><span>Listings come from the TexContractor directory and change over time. Confirm details directly with each provider.</span>'}</div></footer>
<script src="/tex-call.js?v=20261124wa" defer></script>
</body></html>
`;
}

// Owner 11-16: one static, indexable page per listed pro (Angi-style), so every pro in the
// directory can be found on Google/Bing by name, service and city. No phone numbers or links;
// the page sends people to the live profile to sign in and text. Paths do not change week to week.
const proId8 = (r) => String(r.id).replace(/[^a-z0-9]/gi, '').slice(0, 8).toLowerCase();
const proPath = (r) => `pro/${String(r.state).toLowerCase()}/${slug(r.city)}/${(slug(r.slugName || r.name).slice(0, 60).replace(/-+$/, '') || 'pro')}-${proId8(r)}.html`;
const liveProfile = (r) => `/profile.html?${new URLSearchParams(r.kind === 'contractor' ? { contractor: r.id, service: r.service } : { imported: r.id, service: r.service })}`;
const PRO_INDEX_ABOUT = Number(process.env.PRO_INDEX_ABOUT || 40); // short or empty "about" = noindex,follow
// Boilerplate sentences that were filled in for many imported listings. A pro page is indexed only
// when its "about" still has real, own text after these are removed (no thin duplicate pages).
const TEMPLATE_SENTENCE = /[^.!?]*(is a local .* provider in|text them directly on texcontractor|text a short description of the job|message directly with your job details|send a text to ask about availability|text to check the schedule|describe what you need by text|reach out by text with the details|a quick text with the job details|^\s*(based|located|works|serves|local) (in|to|the)\b)[^.!?]*[.!?]?/gi;
const ownText = (r) => String(r.about || '').replace(TEMPLATE_SENTENCE, ' ').replace(new RegExp(`\\b(${[r.city, r.state, r.service].filter(Boolean).map((x) => String(x).replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|')})\\b`, 'gi'), ' ').replace(/[^a-z]+/gi, ' ').trim();

// Each listed pro as a small LocalBusiness so search engines and AI assistants (ChatGPT via Bing,
// Perplexity, Gemini) can read "who does what, where" and link to the profile. No phone numbers.
const proLd = (r, p) => ({
  '@type': 'LocalBusiness', name: r.name,
  url: SITE + '/' + proPath(r),
  address: { '@type': 'PostalAddress', addressLocality: r.city || p.city, addressRegion: r.state || p.state, addressCountry: 'US' },
  areaServed: { '@type': 'City', name: `${p.city}, ${p.state}` },
  makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: r.service || p.service } },
  ...(r.es ? { knowsLanguage: ['en', 'es'] } : {})
});
const breadcrumbLd = (items) => ({ '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items.map(([name, href], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + href })) });

async function main() {
  const raw = await loadRows();
  const servicePages = new Set(existsSync(join(root, 'services')) ? readdirSync(join(root, 'services')) : []);
  const rows = raw
    .map((r) => ({ ...r, state: String(r.state || '').trim().toUpperCase(), city: titleCase(r.city), service: String(r.service || '').trim(), name: cleanName(String(r.name || '').replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g, ' ')), slugName: r.slugName ? cleanName(String(r.slugName).replace(/(\+?1[\s.-]?)?\(?\d{3}\)?[\s.-]*\d{3}[\s.-]*\d{4}/g, ' ')) : undefined, about: cleanAbout(r.about) }))
    // A provider who typed a phone number as their name keeps their listing under a neutral name.
    .map((r) => (r.name ? r : { ...r, name: r.service ? `${r.service} pro` : '' }))
    .filter((r) => STATES[r.state] && r.city && r.service && r.name && r.id);

  // Statewide count per service: the main search lists all of them, same city first, then nearest.
  const stateSvc = new Map();
  for (const r of rows) { const k = `${r.state}|${r.service}`; stateSvc.set(k, (stateSvc.get(k) || 0) + 1); }

  // Group by state → city → service.
  const groups = new Map();
  for (const r of rows) {
    const key = `${r.state}|${r.city}|${r.service}`;
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(r);
  }
  const pages = [...groups.entries()].map(([key, list]) => {
    const [state, city, service] = key.split('|');
    list.sort((a, b) => (a.kind === b.kind ? 0 : a.kind === 'contractor' ? -1 : 1) || a.name.localeCompare(b.name));
    return { state, city, service, list, indexable: list.length >= PAGE_INDEX_MIN, path: `local/${state.toLowerCase()}/${slug(city)}/${slug(service)}.html` };
  });

  // Owner 11-11: like the main search, a small city page also shows the same service from the
  // nearest cities (within NEARBY_MILES), so it is useful and can be indexed (Thumbtack-style).
  let geo = {};
  try { geo = JSON.parse(readFileSync(join(root, 'city-coordinates-2025.json'), 'utf8')); } catch (_) {}
  const ll = (st, c) => geo[`${st}|${String(c).toLowerCase()}`];
  const miles = (a, b) => { const R = 3958.8, r = Math.PI / 180, dLa = (b[0] - a[0]) * r, dLo = (b[1] - a[1]) * r; const h = Math.sin(dLa / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dLo / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
  const bySvc = new Map(); // "ST|service" -> pages
  for (const p of pages) { const k = `${p.state}|${p.service}`; if (!bySvc.has(k)) bySvc.set(k, []); bySvc.get(k).push(p); }
  for (const p of pages) {
    p.nearby = [];
    if (p.list.length >= NEARBY_TARGET) continue;
    const here = ll(p.state, p.city); if (!here) continue;
    const cand = [];
    for (const o of bySvc.get(`${p.state}|${p.service}`) || []) {
      if (o === p) continue; const there = ll(o.state, o.city); if (!there) continue;
      const d = miles(here, there); if (d <= NEARBY_MILES) for (const r of o.list) cand.push({ r, d: Math.max(1, Math.round(d)) });
    }
    cand.sort((x, y) => x.d - y.d || x.r.name.localeCompare(y.r.name));
    p.nearby = cand.slice(0, NEARBY_TARGET - p.list.length);
    if (!p.indexable && p.list.length + p.nearby.length >= NEARBY_INDEX_MIN) p.indexable = true;
  }

  rmSync(OUT, { recursive: true, force: true });
  const cityMap = new Map(); // "ST|City" -> service pages (5+ providers)
  for (const p of pages) { const k = `${p.state}|${p.city}`; if (!cityMap.has(k)) cityMap.set(k, []); cityMap.get(k).push(p); }
  // Every listing appears on its city hub, so no provider is hidden just because their
  // service has fewer than MIN_PER_PAGE listings in that city.
  const cityRows = new Map(); // "ST|City" -> all listings
  for (const r of rows) { const k = `${r.state}|${r.city}`; if (!cityRows.has(k)) cityRows.set(k, []); cityRows.get(k).push(r); }
  for (const k of cityRows.keys()) if (!cityMap.has(k)) cityMap.set(k, []);
  const cityTotal = (k) => cityRows.get(k).length;
  const indexable = (k) => cityTotal(k) >= CITY_MIN;
  const stateMap = new Map(); // ST -> [city keys]
  for (const k of cityMap.keys()) { const st = k.split('|')[0]; if (!stateMap.has(st)) stateMap.set(st, []); stateMap.get(st).push(k); }
  const updated = new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Spanish versions: Texas only, only pages that are indexable in English and whose service has a
  // Spanish name in scripts/data/services-es.json. Same real listings, same counts, Spanish wording.
  let esNames = {};
  try { const d = JSON.parse(readFileSync(join(root, 'scripts/data/services-es.json'), 'utf8')); for (const [k, v] of Object.entries(d)) esNames[k] = v.name; } catch (_) {}
  let terms = {};
  try { terms = JSON.parse(readFileSync(join(root, 'scripts/data/service-search-terms.json'), 'utf8')); } catch (_) {}
  for (const p of pages) { const t = terms[slug(p.service)]; p.term = t ? t[0] : p.service; p.esTerm = t ? t[1] : null; }
  const ES_STATES = new Set(['TX']);
  for (const p of pages) if (ES_STATES.has(p.state) && p.indexable && esNames[slug(p.service)]) { p.esName = esNames[slug(p.service)]; p.esPath = 'es/' + p.path; }
  rmSync(join(root, 'es', 'local'), { recursive: true, force: true });

  // City + service pages.
  for (const p of pages) {
    const stName = STATES[p.state];
    const cityPath = `/local/${p.state.toLowerCase()}/${slug(p.city)}/`;
    const others = cityMap.get(`${p.state}|${p.city}`).filter((o) => o !== p).sort((a, b) => b.list.length - a.list.length);
    const sameServiceElsewhere = pages.filter((o) => o.state === p.state && o.service === p.service && o.city !== p.city).sort((a, b) => b.list.length - a.list.length).slice(0, 12);
    const browse = `/contractor.html?${new URLSearchParams({ service: p.service, city: p.city, state: p.state })}`;
    const serviceSlug = slug(p.service) + '.html';
    const cardEn = (r, d) => {
      const href = '/' + proPath(r);
      return `<article class="card"><h3>${esc(r.name)}</h3><div class="loc">${esc(r.city)}, ${esc(r.state)}${d ? ` · about ${d} mi from ${esc(p.city)}` : ''}</div>${r.es ? '<span class="hablo" lang="es"><b>Hablo</b> <em>español</em></span>' : ''}${r.about ? `<p>${esc(r.about)}</p>` : ''}<a class="more" href="${esc(href)}">View profile &amp; text →</a></article>`;
    };
    const nearbyCards = (p.nearby || []).map((n) => cardEn(n.r, n.d)).join('\n');
    const total = p.list.length + (p.nearby || []).length;
    const cards = p.list.map((r) => {
      const href = '/' + proPath(r);
      return `<article class="card"><h3>${esc(r.name)}</h3><div class="loc">${esc(r.city)}, ${esc(r.state)}</div>${r.es ? '<span class="hablo" lang="es"><svg class="mxf" viewBox="0 0 30 20" width="27" height="18" aria-hidden="true"><rect width="10" height="20" fill="#006847"/><rect x="10" width="10" height="20" fill="#fff"/><rect x="20" width="10" height="20" fill="#ce1126"/><circle cx="15" cy="10" r="3.2" fill="#8c5a2b"/><circle cx="15" cy="10" r="1.6" fill="#3f7d3a"/></svg><b>Hablo</b> <em>español</em></span>' : ''}${r.about ? `<p>${esc(r.about)}</p>` : ''}<a class="more" href="${esc(href)}">View profile &amp; text →</a></article>`;
    }).join('\n');
    const body = `<h1>${esc(p.term)} in ${esc(p.city)}, ${esc(p.state)}</h1>
${reqBox({ service: p.service, city: p.city, state: p.state, term: p.term })}
<p class="lead">${p.list.length} ${esc(p.service.toLowerCase())} provider${p.list.length === 1 ? '' : 's'} based in ${esc(p.city)}, ${esc(stName)} are listed on TexContractor. Open a profile, sign in to see the phone number, and text the provider directly for a quote — no middleman.</p>
<a class="nearest" href="${esc(browse)}"><b>See all ${stateSvc.get(`${p.state}|${p.service}`)} ${esc(p.service.toLowerCase())} providers near ${esc(p.city)}</b><span>Nearest first: ${esc(p.city)}, then nearby cities, then the rest of ${esc(stName)} →</span></a>
<div class="ctas"><a class="cta req" href="${esc(`/requests.html?${new URLSearchParams({ post: 1, service: p.service })}`)}">Post a request</a><a class="cta alt" href="/start.html">List your service</a></div>
<section class="grid" aria-label="${esc(p.service)} providers in ${esc(p.city)}">
${cards}
</section>
${nearbyCards ? `<h2>More ${esc(p.service.toLowerCase())} pros near ${esc(p.city)}</h2><p class="lead">From nearby cities, nearest first. They also serve ${esc(p.city)} and the area around it.</p><section class="grid" aria-label="${esc(p.service)} providers near ${esc(p.city)}">\n${nearbyCards}\n</section>` : ''}
<p class="note">Before you hire, describe the job, share photos if helpful, and ask about price, timing, licensing and insurance where they apply. TexContractor does not perform the work or verify every listing.</p>
${others.length ? `<h2>Other services in ${esc(p.city)}</h2><ul class="links">${others.map((o) => `<li><a href="/${o.path}">${esc(o.service)} <span>(${o.list.length})</span></a></li>`).join('')}</ul>` : ''}
${sameServiceElsewhere.length ? `<h2>${esc(p.service)} in other ${esc(stName)} cities</h2><ul class="links">${sameServiceElsewhere.map((o) => `<li><a href="/${o.path}">${esc(o.city)} <span>(${o.list.length})</span></a></li>`).join('')}</ul>` : ''}
${servicePages.has(serviceSlug) ? `<p class="note">Tips for hiring: <a href="/services/${serviceSlug}">${esc(p.service)} guide</a>.</p>` : ''}`;
    const crumbs = [['Home', '/'], ['Browse by city', '/local/'], [stName, `/local/${p.state.toLowerCase()}/`], [p.city, cityPath], [p.service, null]];
    const html = page({
      path: p.path,
      title: total > p.list.length ? `${p.term} in ${p.city}, ${p.state}: ${total} Pros In & Near ${p.city} to Text | TexContractor` : `${p.term} in ${p.city}, ${p.state}: ${p.list.length} Local ${p.list.length === 1 ? 'Pro' : 'Pros'} to Text | TexContractor`,
      description: total > p.list.length ? `Need ${p.term.toLowerCase()} in ${p.city}, ${p.state}? Compare ${total} ${p.service.toLowerCase()} pros in and near ${p.city} on TexContractor, see their profiles and text them directly for a quote. No middleman.` : `Need ${p.term.toLowerCase()} in ${p.city}, ${p.state}? Compare ${p.list.length} local ${p.service.toLowerCase()} ${p.list.length === 1 ? 'pro' : 'pros'} on TexContractor, see their profiles and text them directly for a quote. No middleman.`,
      crumbs, body, noindex: !p.indexable, alt: p.esPath ? { en: p.path, es: p.esPath } : null,
      jsonld: [breadcrumbLd(crumbs.slice(0, 4).concat([[p.service, '/' + p.path]])), { '@context': 'https://schema.org', '@type': 'ItemList', name: `${p.service} in ${p.city}, ${p.state}`, numberOfItems: p.list.length, itemListElement: p.list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, item: proLd(r, p) })) }],
    });
    mkdirSync(join(root, p.path, '..'), { recursive: true });
    writeFileSync(join(root, p.path), html);

    if (p.esPath) {
      const n = p.list.length, svc = p.esName, low = svc.charAt(0).toLowerCase() + svc.slice(1);
      const esCityPath = `/es/local/${p.state.toLowerCase()}/${slug(p.city)}/`;
      const esOthers = others.filter((o) => o.esPath);
      const esElsewhere = sameServiceElsewhere.filter((o) => o.esPath);
      const esCards = p.list.map((r) => {
        const href = '/' + proPath(r);
        return `<article class="card"><h3>${esc(r.name)}</h3><div class="loc">${esc(r.city)}, ${esc(r.state)}</div>${r.es ? '<span class="badge">Habla español</span>' : ''}${r.about ? `<p lang="en">${esc(r.about)}</p>` : ''}<a class="more" href="${esc(href)}">Ver perfil y enviar mensaje →</a></article>`;
      }).join('\n');
      const esCount = p.list.filter((r) => r.es).length;
      const esH = p.esTerm || svc;
      const esBody = `<h1>${esc(esH)} en ${esc(p.city)}, ${esc(p.state)}</h1>
${reqBox({ service: p.service, city: p.city, state: p.state, es: true, term: esH })}
<p class="lead">En TexContractor hay ${n} ${n === 1 ? 'proveedor' : 'proveedores'} de ${esc(low)} en ${esc(p.city)}, Texas${esCount ? ` (${esCount} ${esCount === 1 ? 'dice' : 'dicen'} que habla${esCount === 1 ? '' : 'n'} español)` : ''}. Abre un perfil, inicia sesión para ver el número y mándale un mensaje directo al proveedor para pedir un precio, sin intermediarios.</p>
<a class="nearest" href="${esc(browse)}"><b>Ver los ${stateSvc.get(`${p.state}|${p.service}`)} proveedores de ${esc(low)} cerca de ${esc(p.city)}</b><span>Primero los más cercanos: ${esc(p.city)}, luego ciudades cercanas y el resto de Texas →</span></a>
<div class="ctas"><a class="cta req" href="${esc(`/requests.html?${new URLSearchParams({ post: 1, service: p.service })}`)}">Publicar una solicitud</a><a class="cta alt" href="/start.html">Anuncia tu servicio gratis</a></div>
<section class="grid" aria-label="${esc(svc)} en ${esc(p.city)}">
${esCards}
</section>
${(p.nearby || []).length ? `<h2>Más proveedores de ${esc(low)} cerca de ${esc(p.city)}</h2><p class="lead">De ciudades cercanas, primero los más cercanos. También atienden ${esc(p.city)} y sus alrededores.</p><section class="grid" aria-label="${esc(svc)} cerca de ${esc(p.city)}">\n${p.nearby.map((x) => { const r = x.r; const href = '/' + proPath(r); return `<article class="card"><h3>${esc(r.name)}</h3><div class="loc">${esc(r.city)}, ${esc(r.state)} · a unas ${x.d} millas de ${esc(p.city)}</div>${r.es ? '<span class="badge">Habla español</span>' : ''}${r.about ? `<p lang="en">${esc(r.about)}</p>` : ''}<a class="more" href="${esc(href)}">Ver perfil y enviar mensaje →</a></article>`; }).join('\n')}\n</section>` : ''}
<p class="note">Antes de contratar, describe el trabajo, comparte fotos si ayudan y pregunta por el precio, el tiempo y la licencia o el seguro cuando apliquen. TexContractor no realiza los trabajos ni verifica cada perfil. Las descripciones las escribe cada proveedor.</p>
${esOthers.length ? `<h2>Otros servicios en ${esc(p.city)}</h2><ul class="links">${esOthers.map((o) => `<li><a href="/${o.esPath}">${esc(o.esName)} <span>(${o.list.length})</span></a></li>`).join('')}</ul>` : ''}
${esElsewhere.length ? `<h2>${esc(svc)} en otras ciudades de Texas</h2><ul class="links">${esElsewhere.map((o) => `<li><a href="/${o.esPath}">${esc(o.city)} <span>(${o.list.length})</span></a></li>`).join('')}</ul>` : ''}
${servicePages.has(serviceSlug) ? `<p class="note">Consejos para contratar: <a href="/es/servicios/${serviceSlug}">guía de ${esc(low)}</a>.</p>` : ''}`;
      const esCrumbs = [['Inicio', '/'], ['Texas', '/es/local/tx/'], [p.city, esCityPath], [svc, null]];
      mkdirSync(join(root, p.esPath, '..'), { recursive: true });
      writeFileSync(join(root, p.esPath), page({
        path: p.esPath, lang: 'es', alt: { en: p.path, es: p.esPath },
        title: `${esH} en ${p.city}, ${p.state}: ${n} ${n === 1 ? 'proveedor local' : 'proveedores locales'} | TexContractor`,
        description: `¿Buscas ${esH.toLowerCase()} en ${p.city}? Encuentra ${n} ${n === 1 ? 'proveedor' : 'proveedores'} de ${low} en ${p.city}, Texas. Mira los perfiles y mándales un mensaje directo para pedir un precio en TexContractor.`,
        crumbs: esCrumbs, body: esBody,
        jsonld: [breadcrumbLd(esCrumbs.slice(0, 3).concat([[svc, '/' + p.esPath]])), { '@context': 'https://schema.org', '@type': 'ItemList', inLanguage: 'es', name: `${svc} en ${p.city}, ${p.state}`, numberOfItems: n, itemListElement: p.list.map((r, i) => ({ '@type': 'ListItem', position: i + 1, item: proLd(r, p) })) }],
      }));
    }
  }

  // City hubs: one button per service; each opens the page listing every provider for it.
  for (const [k, list] of cityMap) {
    const [state, city] = k.split('|');
    const path = `local/${state.toLowerCase()}/${slug(city)}/index.html`;
    list.sort((a, b) => b.list.length - a.list.length || a.service.localeCompare(b.service));
    const total = cityTotal(k);
    const crumbs = [['Home', '/'], ['Browse by city', '/local/'], [STATES[state], `/local/${state.toLowerCase()}/`], [city, null]];
    const body = `<h1>Local services in ${esc(city)}, ${esc(state)}</h1>
${reqBox({ city, state })}
<p class="lead">${total} provider${total === 1 ? '' : 's'} across ${list.length} service ${list.length === 1 ? 'category' : 'categories'} in ${esc(city)}, ${esc(STATES[state])}. Choose a service to see every provider listed and text them directly.</p>
<ul class="links">${list.map((p) => `<li><a href="/${p.path}">${esc(p.service)} <span>(${p.list.length})</span></a></li>`).join('')}</ul>
<div class="ctas" style="margin-top:22px"><a class="cta req" href="/requests.html?post=1">Post a request</a><a class="cta alt" href="/start.html">List your service</a></div>`;
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), page({ path: path.replace(/index\.html$/, ''), noindex: !indexable(k), alt: list.some((p) => p.esPath) ? { en: path.replace(/index\.html$/, ''), es: 'es/' + path.replace(/index\.html$/, '') } : null, title: `Local services in ${city}, ${state} — ${total} providers | TexContractor`, description: `Find local service providers in ${city}, ${STATES[state]}: ${list.slice(0, 4).map((p) => p.service).join(', ')} and more. Text providers directly on TexContractor.`, crumbs, body, jsonld: breadcrumbLd(crumbs.slice(0, 3).concat([[city, '/' + path.replace(/index\.html$/, '')]])) }));
  }

  // State hubs.
  for (const [st, cityKeys] of stateMap) {
    const path = `local/${st.toLowerCase()}/index.html`;
    const cities = cityKeys.map((k) => ({ city: k.split('|')[1], count: cityTotal(k) })).sort((a, b) => b.count - a.count || a.city.localeCompare(b.city));
    const crumbs = [['Home', '/'], ['Browse by city', '/local/'], [STATES[st], null]];
    const body = `<h1>Local service providers in ${esc(STATES[st])}</h1>
<p class="lead">Choose your city to see local providers by service.</p>
<ul class="links">${cities.map((c) => `<li><a href="/local/${st.toLowerCase()}/${slug(c.city)}/">${esc(c.city)} <span>(${c.count})</span></a></li>`).join('')}</ul>`;
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), page({ path: `local/${st.toLowerCase()}/`, alt: st === 'TX' && pages.some((p) => p.esPath) ? { en: 'local/tx/', es: 'es/local/tx/' } : null, title: `Local service providers in ${STATES[st]} by city | TexContractor`, description: `Browse local service providers in ${STATES[st]} by city on TexContractor and text them directly.`, crumbs, body, jsonld: breadcrumbLd(crumbs.slice(0, 2).concat([[STATES[st], `/local/${st.toLowerCase()}/`]])) }));
  }

  // Root hub.
  const states = [...stateMap.keys()].sort((a, b) => STATES[a].localeCompare(STATES[b]));
  const topCities = [...cityMap.keys()].map((k) => ({ k, count: cityTotal(k) })).sort((a, b) => b.count - a.count).slice(0, 30);
  writeFileSync(join(OUT, 'index.html'), page({
    path: 'local/', title: 'Browse local service providers by city | TexContractor',
    description: 'Find local service providers by state and city on TexContractor — plumbers, electricians, AC repair, cleaning, lawn care and more. Text providers directly.',
    crumbs: [['Home', '/'], ['Browse by city', null]],
    body: `<h1>Browse local service providers by city</h1>
<p class="lead">Pick your state or one of the most-listed cities below.</p>
<h2>States</h2><ul class="links">${states.map((st) => `<li><a href="/local/${st.toLowerCase()}/">${esc(STATES[st])}</a></li>`).join('')}</ul>
<h2>Popular cities</h2><ul class="links">${topCities.map(({ k, count }) => { const [st, c] = k.split('|'); return `<li><a href="/local/${st.toLowerCase()}/${slug(c)}/">${esc(c)}, ${st} <span>(${count})</span></a></li>`; }).join('')}</ul>`,
  }));

  // Spanish Texas hubs (cities that have at least one Spanish city/service page) and their sitemap.
  const esUrls = [];
  const esCities = [];
  for (const [k, list] of cityMap) {
    const [state, city] = k.split('|');
    const esList = list.filter((p) => p.esPath);
    if (!esList.length) continue;
    const path = `es/local/${state.toLowerCase()}/${slug(city)}/`;
    const enPath = `local/${state.toLowerCase()}/${slug(city)}/`;
    const total = esList.reduce((a, p) => a + p.list.length, 0);
    esCities.push({ city, path, total });
    const crumbs = [['Inicio', '/'], ['Texas', '/es/local/tx/'], [city, null]];
    const body = `<h1>Servicios locales en ${esc(city)}, ${esc(state)}</h1>
${reqBox({ city, state, es: true })}
<p class="lead">Elige un servicio para ver los proveedores de ${esc(city)}, Texas, que están en TexContractor y mandarles un mensaje directo.</p>
<ul class="links">${esList.map((p) => `<li><a href="/${p.esPath}">${esc(p.esName)} <span>(${p.list.length})</span></a></li>`).join('')}</ul>
<div class="ctas" style="margin-top:22px"><a class="cta req" href="/requests.html?post=1">Publicar una solicitud</a><a class="cta alt" href="/start.html">Anuncia tu servicio gratis</a></div>`;
    mkdirSync(join(root, path), { recursive: true });
    writeFileSync(join(root, path, 'index.html'), page({ path, lang: 'es', alt: { en: enPath, es: path }, title: `Servicios locales en ${city}, ${state} | TexContractor`, description: `Encuentra proveedores locales en ${city}, Texas: ${esList.slice(0, 4).map((p) => p.esName.toLowerCase()).join(', ')} y más. Mándales un mensaje directo en TexContractor.`, crumbs, body, jsonld: breadcrumbLd(crumbs.slice(0, 2).concat([[city, '/' + path]])) }));
    esUrls.push(path, ...esList.map((p) => p.esPath));
  }
  if (esCities.length) {
    esCities.sort((a, b) => b.total - a.total || a.city.localeCompare(b.city));
    const crumbs = [['Inicio', '/'], ['Texas', null]];
    writeFileSync(join(root, 'es/local/tx/index.html'), page({ path: 'es/local/tx/', lang: 'es', alt: { en: 'local/tx/', es: 'es/local/tx/' }, title: 'Proveedores de servicios en Texas por ciudad | TexContractor', description: 'Busca plomeros, electricistas, técnicos de aire acondicionado, limpieza, jardinería y más en tu ciudad de Texas. Mándales un mensaje directo en TexContractor.', crumbs,
      body: `<h1>Proveedores de servicios en Texas</h1>\n<p class="lead">Elige tu ciudad para ver los proveedores locales por servicio.</p>\n<ul class="links">${esCities.map((c) => `<li><a href="/${c.path}">${esc(c.city)}</a></li>`).join('')}</ul>`,
      jsonld: breadcrumbLd([['Inicio', '/'], ['Texas', '/es/local/tx/']]) }));
    esUrls.unshift('es/local/tx/');
  }
  const esToday = new Date().toISOString().slice(0, 10);
  writeFileSync(join(root, 'sitemap-es-local.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${esUrls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${esToday}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Spanish pages: ${esUrls.length} URLs (${esCities.length} Texas cities).`);

  writeFileSync(join(root, 'tc-local.css'), css + `
.sub{font-size:18px;margin:0 0 14px;display:flex;flex-wrap:wrap;gap:10px;align-items:center}.about{background:#fff;border:1px solid var(--line);border-radius:14px;padding:4px 18px 14px;margin:0 0 18px}.about h2{margin:12px 0 4px;font-size:18px}.about p{margin:0}
.plist{list-style:none;padding:0;margin:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:8px}.plist li{background:#fff;border:1px solid var(--line);border-radius:10px;padding:10px 12px}.plist a{font-weight:700;text-decoration:none}.plist .loc{display:block;font-size:13px;color:var(--muted)}
.claim{margin:30px 0 0;padding:16px 18px;border-radius:14px;background:var(--accent-soft);border:1px solid #b9ddd3}.claim a{font-weight:800}
`);
  // ---- One static page per pro (owner 11-16, Angi-style "every business has a page"). ----
  const PRO_OUT = join(root, 'pro');
  rmSync(PRO_OUT, { recursive: true, force: true });
  const pageByKey = new Map(pages.map((p) => [`${p.state}|${p.city}|${p.service}`, p]));
  const proUrls = [];
  const seenPro = new Set();
  for (const r of rows) {
    const path = proPath(r);
    if (seenPro.has(path)) continue; seenPro.add(path);
    const p = pageByKey.get(`${r.state}|${r.city}|${r.service}`);
    const stName = STATES[r.state];
    const cityPath = `/local/${r.state.toLowerCase()}/${slug(r.city)}/`;
    const serviceSlug = slug(r.service) + '.html';
    const same = (p ? p.list : []).filter((o) => o !== r).slice(0, 8);
    const near = (p && p.nearby ? p.nearby : []).filter((x) => x.r !== r).slice(0, 6);
    const otherSvcs = (cityMap.get(`${r.state}|${r.city}`) || []).filter((o) => o.service !== r.service).sort((a, b) => b.list.length - a.list.length).slice(0, 12);
    const indexablePro = ownText(r).length >= PRO_INDEX_ABOUT;
    const low = r.service.toLowerCase();
    const mini = (o, d) => `<li><a href="/${proPath(o)}">${esc(o.name)}</a> <span class="loc">${esc(o.city)}${d ? ` · ${d} mi` : ''}</span></li>`;
    const body = `<h1>${esc(r.name)}</h1>
<p class="sub"><b>${esc(r.service)}</b> in ${esc(r.city)}, ${esc(r.state)}${r.es ? ' <span class="hablo" lang="es"><b>Hablo</b> <em>español</em></span>' : ''}</p>
${r.about ? `<section class="about"><h2>About</h2><p>${esc(r.about)}</p></section>` : `<p class="lead">${esc(r.name)} offers ${esc(low)} in ${esc(r.city)}, ${esc(stName)} and is listed on TexContractor.</p>`}
<div class="ctas"><a class="cta" href="${esc(liveProfile(r))}" rel="nofollow">Text ${esc(r.name.length > 28 ? 'this pro' : r.name)} on TexContractor</a><a class="cta req" href="${esc(`/requests.html?${new URLSearchParams({ post: 1, service: r.service })}`)}">Post a request</a></div>
<p class="note">Sign in to see contact options and text directly — no middleman. Before you hire, ask about price, timing, licensing and insurance where they apply. TexContractor does not perform the work or verify every listing.</p>
${same.length ? `<h2>More ${esc(low)} pros in ${esc(r.city)}</h2><ul class="plist">${same.map((o) => mini(o)).join('')}</ul>` : ''}
${near.length ? `<h2>${esc(r.service)} pros near ${esc(r.city)}</h2><ul class="plist">${near.map((x) => mini(x.r, x.d)).join('')}</ul>` : ''}
<h2>Find more in ${esc(r.city)}</h2><ul class="links">${p ? `<li><a href="/${p.path}">All ${esc(low)} in ${esc(r.city)}</a></li>` : ''}<li><a href="${cityPath}">All services in ${esc(r.city)}</a></li>${otherSvcs.map((o) => `<li><a href="/${o.path}">${esc(o.service)}</a></li>`).join('')}</ul>
${servicePages.has(serviceSlug) ? `<p class="note">Hiring tips: <a href="/services/${serviceSlug}">${esc(r.service)} guide</a>.</p>` : ''}
<div class="claim"><b>Is this your business?</b> Claim it free, add photos and get your own business card. <a href="/start.html">Claim this page →</a></div>`;
    const crumbs = [['Home', '/'], [stName, `/local/${r.state.toLowerCase()}/`], [r.city, cityPath], ...(p ? [[r.service, '/' + p.path]] : []), [r.name, null]];
    const ld = { '@context': 'https://schema.org', '@type': 'LocalBusiness', name: r.name, url: SITE + '/' + path,
      ...(r.about ? { description: r.about } : {}),
      address: { '@type': 'PostalAddress', addressLocality: r.city, addressRegion: r.state, addressCountry: 'US' },
      areaServed: { '@type': 'City', name: `${r.city}, ${r.state}` },
      makesOffer: { '@type': 'Offer', itemOffered: { '@type': 'Service', name: r.service } },
      ...(r.es ? { knowsLanguage: ['en', 'es'] } : {}) };
    const html = page({ path, crumbs, body, noindex: !indexablePro,
      title: `${r.name} — ${r.service} in ${r.city}, ${r.state} | TexContractor`,
      description: (r.about ? `${r.name}: ${r.service.toLowerCase()} in ${r.city}, ${r.state}. ${r.about}` : `${r.name} offers ${low} in ${r.city}, ${stName}. See the profile and text them directly on TexContractor.`).slice(0, 158),
      jsonld: [breadcrumbLd(crumbs.slice(0, -1).concat([[r.name, '/' + path]])), ld] });
    mkdirSync(join(root, path, '..'), { recursive: true });
    writeFileSync(join(root, path), html);
    if (indexablePro) proUrls.push(path);
  }
  writeFileSync(join(root, 'sitemap-pros.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${proUrls.map((u) => `  <url><loc>${SITE}/${u}</loc></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Pro pages: ${seenPro.size} pages, ${proUrls.length} indexable in sitemap-pros.xml.`);

  // Small city list for the home page sidebar ("Nearby cities", "Cities by state").
  let coords = {};
  try { coords = JSON.parse(readFileSync(join(root, 'city-coordinates-2025.json'), 'utf8')); } catch (_) {}
  const sideCities = [...cityMap.keys()].filter(indexable).map((k) => { const [st, c] = k.split('|'); const ll = coords[`${st}|${c.toLowerCase()}`]; return ll ? [`${st.toLowerCase()}/${slug(c)}`, c, Math.round(ll[0] * 100) / 100, Math.round(ll[1] * 100) / 100] : null; }).filter(Boolean);
  writeFileSync(join(OUT, 'cities.json'), JSON.stringify({ states: states.map((st) => [st.toLowerCase(), STATES[st]]), cities: sideCities }));

  // Separate sitemap so the existing 66-URL sitemap and its checks stay untouched.
  const urls = ['local/', ...states.map((st) => `local/${st.toLowerCase()}/`), ...[...cityMap.keys()].filter(indexable).map((k) => { const [st, c] = k.split('|'); return `local/${st.toLowerCase()}/${slug(c)}/`; }), ...pages.filter((p) => p.indexable).map((p) => p.path)];
  // Two spellings of a city (e.g. "San Jose"/"San José") share one path; the last page written wins.
  // Keep only URLs whose final file is indexable, so the sitemap never lists a noindex page.
  const isIndexed = (u) => { const f = join(root, u.endsWith('.html') ? u : u + 'index.html'); try { return !/name="robots" content="noindex/.test(readFileSync(f, 'utf8').slice(0, 4000)); } catch (_) { return false; } };
  for (let i = urls.length - 1; i >= 0; i--) if (!isIndexed(urls[i])) urls.splice(i, 1);
  const today = new Date().toISOString().slice(0, 10);
  writeFileSync(join(root, 'sitemap-local.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>${SITE}/${u}</loc><lastmod>${today}</lastmod></url>`).join('\n')}\n</urlset>\n`);
  console.log(`Local pages: ${pages.length} city/service pages, ${cityMap.size} city hubs (${[...cityMap.keys()].filter(indexable).length} indexable), ${stateMap.size} state hubs, ${urls.length} sitemap URLs (min ${MIN_PER_PAGE} providers per page, ${rows.length} usable listings).`);
}

main().catch((e) => { console.error(e); process.exit(1); });

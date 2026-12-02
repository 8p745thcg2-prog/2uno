import providers from '../../data/providers.json';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function ltPlural(n, one, few, many) {
  const abs = Math.abs(Number(n)) % 100;
  const last = abs % 10;
  if (abs >= 11 && abs <= 19) return many;
  if (last === 1) return one;
  if (last >= 2 && last <= 9) return few;
  return many;
}

const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6" stroke-linecap="round"/></g></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5V16.5a2 2 0 0 1-1-1.7z" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.7v5.3c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.2z M9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function renderPage(p, baseUrl) {
  const url = `${baseUrl}/imone/${p.slug}`;
  const ratingStr = p.rating.toFixed(1).replace('.', ',');
  const allStrengths = [...(p.features || []), ...(p.highlights || [])];
  const software = Array.isArray(p.software) ? p.software : [];
  const legalForms = Array.isArray(p.legalForms) ? p.legalForms : ['UAB', 'MB'];
  const ws = p.workStyle || {};
  const reviewsLabel = `${p.reviews} ${ltPlural(p.reviews, 'atsiliepimas', 'atsiliepimai', 'atsiliepimų')}`;
  const clientsLabel = `${ltPlural(p.clients, 'klientas', 'klientai', 'klientų')} pasirinko`;

  const strengthsHtml = allStrengths
    .map((f) => `<li><span class="st-ic" aria-hidden="true">${ICON.check}</span><span>${esc(f)}</span></li>`)
    .join('');
  const chips = (arr) => arr.map((s) => `<span class="chip">${esc(s)}</span>`).join('');

  return `<!doctype html>
<html lang="lt">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="light only">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} – ${esc(p.tag)} | 2UNO</title>
<meta name="description" content="${esc(p.name)}: ${esc(p.desc)} Susipažinkite su įmonės stipriosiomis pusėmis, darbo tvarka, apskaitos programomis ir bendradarbiavimo sąlygomis 2UNO platformoje.">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.name)} | 2UNO">
<meta property="og:description" content="${esc(p.tag)}: ${esc(p.desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="lt_LT">
<meta property="og:site_name" content="2UNO">
<meta property="og:url" content="${url}">
<link rel="stylesheet" href="/assets/typography.css?v=76">
<link rel="stylesheet" href="/assets/scroll-reveal.css">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{background-color:#ffffff !important;background-image:radial-gradient(circle at 15% 10%, rgba(11,37,105,0.065) 0%, transparent 28%), radial-gradient(circle at 90% 25%, rgba(56,179,179,0.075) 0%, transparent 30%), radial-gradient(circle at 10% 70%, rgba(56,179,179,0.045) 0%, transparent 26%), radial-gradient(circle at 85% 90%, rgba(11,37,105,0.055) 0%, transparent 28%) !important;background-repeat:no-repeat !important}
body{margin:0;color:var(--text-primary)}
a{color:inherit;text-decoration:none}

.cp{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 var(--container-pad) 88px}
.cp svg{width:100%;height:100%;display:block}
.cp .back{display:inline-flex;align-items:center;gap:6px;margin:28px 0 26px -10px;padding:7px 10px;border-radius:var(--radius-btn);font-size:var(--text-ui);font-weight:var(--weight-medium);color:var(--text-secondary);transition:background-color .18s ease,color .18s ease}
.cp .back:hover{background:#edf3fa;color:var(--btn-bg)}

/* Atviras redakcinis hero – be rėmelio, tiesiai ant puslapio erdvės */
.cp .hero{padding:0 0 40px;border-bottom:1px solid #e6edf5}
.cp .hero-top{display:flex;align-items:center;gap:20px}
.cp .mono{width:64px;height:64px;flex-shrink:0;border-radius:16px;background:var(--brand-teal-soft);color:var(--brand-teal-text);display:grid;place-items:center;font-size:26px;font-weight:var(--weight-bold);letter-spacing:-.02em}
.cp .title-col{min-width:0}
.cp .title-row{display:flex;align-items:center;flex-wrap:wrap;gap:10px 14px}
.cp h1{font-size:clamp(2rem,2.9vw,2.625rem);line-height:1.14;letter-spacing:-.026em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}
.cp .tag{display:inline-flex;align-items:center;background:var(--brand-teal-soft);color:var(--brand-teal-text);padding:5px 11px;border-radius:6px;font-size:12.5px;font-weight:var(--weight-semibold);line-height:1.25}
.cp .lead{margin:24px 0 0;font-size:17.5px;line-height:1.72;color:var(--text-secondary);max-width:68ch}

.cp .facts{display:flex;flex-wrap:wrap;align-items:center;gap:14px 0;margin-top:28px}
.cp .fact{display:inline-flex;align-items:baseline;gap:8px;padding-right:28px}
.cp .fact+.fact{padding-left:28px;border-left:1px solid #e2e8f0}
.cp .fact b{display:inline-flex;align-items:baseline;gap:5px;font-size:16px;font-weight:var(--weight-bold);color:var(--heading-color);font-variant-numeric:tabular-nums}
.cp .fact .star{color:#dfaa40;font-size:15px;line-height:1}
.cp .fact span{font-size:14px;color:var(--text-muted)}

/* Dviejų stulpelių turinio ir šoninės juostos tinklelis */
.cp .layout{display:grid;grid-template-columns:minmax(0,1fr) 348px;gap:64px;align-items:start;padding-top:48px}
.cp .content{min-width:0}

.cp .sec+.sec{margin-top:52px;padding-top:48px;border-top:1px solid #e6edf5}
.cp .eb{font-size:12px;font-weight:var(--weight-bold);letter-spacing:.09em;text-transform:uppercase;color:var(--text-eyebrow-color);margin:0 0 10px}
.cp h2.t{font-size:clamp(1.375rem,1.75vw,1.625rem);line-height:1.26;letter-spacing:-.018em;font-weight:var(--weight-bold);margin:0 0 24px;color:var(--heading-color)}
.cp p{margin:0;line-height:1.7;color:var(--text-secondary);font-size:var(--text-body-sm)}

/* Stipriosios pusės – švarus, orus sąrašas be dėžučių */
.cp .strengths{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:0 40px}
.cp .strengths li{display:flex;gap:13px;align-items:flex-start;padding:18px 0;border-top:1px solid #edf2f7;font-size:15.5px;line-height:1.62;color:var(--text-primary);font-weight:var(--weight-medium)}
.cp .st-ic{width:18px;height:18px;flex-shrink:0;color:var(--brand-teal);margin-top:3px}

/* Darbo tvarka – gryna tipografija ir erdvė be įrėminimų */
.cp .how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px}
.cp .how > div{min-width:0}
.cp .how h3{font-size:15.5px;font-weight:var(--weight-semibold);margin:0 0 8px;color:var(--heading-color);line-height:1.35}
.cp .how p{font-size:14.5px;line-height:1.68;color:var(--text-secondary)}

.cp .meta-row{display:grid;grid-template-columns:1fr 1fr;gap:24px 36px;margin-top:32px;padding-top:26px;border-top:1px solid #edf2f7}
.cp .meta-row h4{font-size:12px;text-transform:uppercase;letter-spacing:.07em;margin:0 0 12px;color:var(--text-muted);font-weight:var(--weight-semibold)}
.cp .chips{display:flex;flex-wrap:wrap;gap:8px}
.cp .chip{display:inline-flex;align-items:center;padding:6px 12px;border-radius:8px;background:#f1f5f9;font-size:13.5px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.25}
.cp .foot{font-size:13.5px;color:var(--text-muted);margin-top:20px;line-height:1.65;max-width:68ch}

/* Bendradarbiavimo eiga – švarūs sunumeruoti žingsniai */
.cp .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:32px}
.cp .steps .st{min-width:0;font-size:14.5px;line-height:1.65;color:var(--text-secondary)}
.cp .steps .sn{display:block;font-size:12.5px;font-weight:var(--weight-bold);letter-spacing:.08em;color:var(--brand-teal);margin-bottom:8px;font-variant-numeric:tabular-nums}
.cp .steps b{display:block;color:var(--heading-color);font-size:15.5px;font-weight:var(--weight-semibold);margin-bottom:6px;line-height:1.35}

/* Vienintelis subtilus akcentinis paviršius – šoninė partnerio kortelė */
.cp .side{position:sticky;top:98px}
.cp .panel{position:relative;background:rgba(255,255,255,.92);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(15,30,45,.08);border-radius:16px;padding:28px;box-shadow:inset 0 1px 0 rgba(255,255,255,.96),0 14px 36px -18px rgba(15,30,45,.11)}
.cp .panel::before{content:"";position:absolute;top:0;left:20px;right:20px;height:1px;background:var(--silver-sheen);pointer-events:none}
.cp .panel h2{font-size:19px;line-height:1.3;letter-spacing:-.015em;font-weight:var(--weight-bold);color:var(--heading-color);margin:0 0 8px}
.cp .panel .sub{font-size:14px;line-height:1.6;color:var(--text-secondary);margin:0}

.cp .spec-list{margin:20px 0 22px;padding:0;border-top:1px solid #edf2f7}
.cp .spec-list div{display:flex;justify-content:space-between;align-items:baseline;gap:14px;padding:10px 0;border-bottom:1px solid #edf2f7;font-size:13.5px}
.cp .spec-list dt{color:var(--text-muted);flex-shrink:0}
.cp .spec-list dd{margin:0;font-weight:var(--weight-semibold);color:var(--heading-color);text-align:right}

.cp .cta{display:flex;align-items:center;justify-content:center;width:100%;height:44px;border-radius:var(--radius-btn);background:var(--btn-bg);border:1px solid var(--btn-bg);color:#ffffff;font-weight:var(--weight-semibold);font-size:var(--text-ui);transition:background-color .18s ease,border-color .18s ease}
.cp .cta:hover{background:var(--btn-bg-hover);border-color:var(--btn-bg-hover);color:#ffffff}
.cp .cta-link{display:flex;align-items:center;justify-content:center;width:100%;margin-top:10px;padding:8px 10px;border-radius:var(--radius-btn);font-size:13.5px;font-weight:var(--weight-medium);color:var(--text-secondary);transition:background-color .18s ease,color .18s ease}
.cp .cta-link:hover{background:#f1f5f9;color:var(--heading-color)}
.cp .panel .note{font-size:12px;color:var(--text-muted);margin-top:12px;line-height:1.55}

.cp .trust-list{margin-top:20px;padding-top:18px;border-top:1px solid #edf2f7}
.cp .trust-list div{display:flex;gap:10px;align-items:flex-start;font-size:13px;color:var(--text-secondary);line-height:1.5}
.cp .trust-list div+div{margin-top:10px}
.cp .trust-list .ti{width:16px;height:16px;flex-shrink:0;color:var(--brand-teal-text);margin-top:2px}

@media(max-width:1040px){
  .cp .layout{grid-template-columns:1fr;gap:44px;padding-top:36px}
  .cp .side{position:static}
}
@media(max-width:760px){
  .cp{padding:0 18px 64px}
  .cp .back{margin:20px 0 18px -10px}
  .cp .hero{padding-bottom:28px}
  .cp .hero-top{gap:14px}
  .cp .mono{width:52px;height:52px;font-size:21px;border-radius:13px}
  .cp h1{font-size:24px;line-height:1.2}
  .cp .lead{margin-top:18px;font-size:15.5px}
  .cp .facts{gap:8px 20px;margin-top:20px}
  .cp .fact{padding:0}
  .cp .fact+.fact{padding:0;border-left:0}
  .cp .fact b{font-size:14.5px}
  .cp .fact span{font-size:13px}
  .cp .sec+.sec{margin-top:38px;padding-top:34px}
  .cp .strengths,.cp .how,.cp .meta-row,.cp .steps{grid-template-columns:1fr;gap:22px}
  .cp .strengths{gap:0}
  .cp .panel{padding:22px 20px}
}
</style>
</head>
<body>
<header>
<a class="logo brand-logo" href="/index.html" aria-label="2UNO pradžia"><img src="/assets/2uno-logo.png" alt="2UNO.lt"></a>
<nav>
<a href="/kaip-tai-veikia.html">Kaip veikia</a>
<a class="current" href="/imones.html">Įmonės</a>
<a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
</nav>
<a class="navcta" href="/index.html#skaiciuokle">Rasti buhalterį</a>
<details class="nav-mobile"><summary class="nav-toggle" aria-label="Meniu"><span aria-hidden="true"></span></summary><div class="nav-mobile-panel" aria-label="Navigacija">
<a href="/kaip-tai-veikia.html">Kaip veikia</a>
<a class="current" href="/imones.html">Įmonės</a>
<a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
</div></details>
</header>

<main class="cp">
<a class="back" href="/imones.html">← Visos buhalterinės įmonės</a>

<section class="hero">
<div class="hero-top">
<div class="mono" aria-hidden="true">${esc(p.mark)}</div>
<div class="title-col">
<div class="title-row"><h1>${esc(p.name)}</h1><span class="tag">${esc(p.tag)}</span></div>
</div>
</div>
<p class="lead">${esc(p.summary || p.desc)}</p>
<div class="facts">
<div class="fact"><b><span class="star" aria-hidden="true">★</span> ${ratingStr}</b><span>${esc(reviewsLabel)}</span></div>
<div class="fact"><b>${p.clients}</b><span>${esc(clientsLabel)}</span></div>
<div class="fact"><b>Per 1 d. d.</b><span>atsakymo terminas</span></div>
</div>
</section>

<div class="layout">
<div class="content">

<section class="sec">
<div class="eb">Stipriosios pusės</div>
<h2 class="t">Kodėl verta rinktis</h2>
<ul class="strengths">${strengthsHtml}</ul>
</section>

<section class="sec">
<div class="eb">Darbo tvarka</div>
<h2 class="t">Kaip dirba ${esc(p.name)}</h2>
<div class="how">
<div><h3>Kam tinka geriausiai</h3><p>${esc(ws.focus || p.desc)}</p></div>
<div><h3>Dokumentai</h3><p>${esc(ws.documents || 'Dokumentai perduodami elektroniniu būdu pagal suderintą grafiką.')}</p></div>
<div><h3>Bendravimas</h3><p>${esc(ws.communication || 'Tiesioginis ryšys su priskirtu buhalteriu darbo dienomis.')}</p></div>
</div>
<div class="meta-row">
<div><h4>Apskaitos programos</h4><div class="chips">${chips(software)}</div></div>
<div><h4>Aptarnaujamos teisinės formos</h4><div class="chips">${chips(legalForms)}</div></div>
</div>
<p class="foot">Jei jau naudojate vieną iš šių programų ir klausimyne pasirinksite jos nekeisti, ši įmonė bus rodoma jūsų pasiūlymuose.</p>
</section>

<section class="sec">
<div class="eb">Bendradarbiavimo eiga</div>
<h2 class="t">Trys žingsniai iki sutarties</h2>
<div class="steps">
<div class="st"><span class="sn">01</span><b>Užpildykite klausimyną</b>Vieną kartą nurodote savo verslo poreikius ir mėnesio apimtis.</div>
<div class="st"><span class="sn">02</span><b>Peržiūrėkite pasiūlymus</b>Matote šio ir kitų tinkamiausių partnerių sąlygas bei pasiūlymus.</div>
<div class="st"><span class="sn">03</span><b>Pasirašykite internetu</b>Sutartį pasirašote kvalifikuotu el. parašu, partneris susisiekia per 1 d. d.</div>
</div>
</section>

</div>

<aside class="side">
<div class="panel">
<div class="eb">Patikrintas partneris</div>
<h2>Gaukite asmeninį pasiūlymą</h2>
<p class="sub">Užpildykite trumpą klausimyną apie savo verslą – pamatysite tikslų šio partnerio pasiūlymą, pritaikytą jūsų veiklai.</p>
<dl class="spec-list">
<div><dt>Specializacija</dt><dd>${esc(p.tag)}</dd></div>
<div><dt>Programos</dt><dd>${esc(software.join(', '))}</dd></div>
<div><dt>Teisinės formos</dt><dd>${esc(legalForms.join(', '))}</dd></div>
<div><dt>Atsakymo terminas</dt><dd>Per 1 darbo dieną</dd></div>
</dl>
<a class="cta" href="/index.html#skaiciuokle">Gauti asmeninį pasiūlymą</a>
<a class="cta-link" href="/imones.html">Peržiūrėti kitas įmones →</a>
<p class="note">Galutines bendradarbiavimo sąlygas ir pasiūlymą patvirtina pati įmonė sutarties peržiūros etape.</p>
<div class="trust-list">
<div><span class="ti">${ICON.shield}</span><span>Dirba pagal partnerystės sutartį su 2UNO</span></div>
<div><span class="ti">${ICON.chat}</span><span>Atsako ir susisiekia per 1 darbo dieną</span></div>
<div><span class="ti">${ICON.doc}</span><span>Sutartis pasirašoma kvalifikuotu el. parašu</span></div>
</div>
</div>
</aside>
</div>
</main>

<footer class="site-footer">
<div class="footer-top">
<div class="footer-col footer-entity">
<h4>MB „Duvienas“</h4>
<p>Buhalterinių paslaugų palyginimo ir sutarties pasirašymo platforma verslui.</p>
<ul class="footer-meta">
<li>Įmonės kodas: 308188308</li>
<li><a href="tel:+37064111306">+370 641 11306</a></li>
<li><a href="mailto:info@2uno.lt">info@2uno.lt</a></li>
</ul>
</div>
<div class="footer-col">
<h4>Platforma</h4>
<a href="/index.html#skaiciuokle">Skaičiuoklė</a>
<a href="/kaip-tai-veikia.html">Kaip veikia</a>
<a href="/imones.html">Buhalterinės įmonės</a>
<a href="/index.html#duk">Dažniausi klausimai</a>
</div>
<div class="footer-col">
<h4>Partneriams</h4>
<a href="/buhalteriams.html">Buhalterinėms įmonėms</a>
<a href="/partnerio-paskyra.html">Partnerio paskyra</a>
</div>
<div class="footer-col">
<h4>Teisinė informacija</h4>
<a href="/privatumo-politika.html">Privatumo politika</a>
<a href="/slapukai.html">Slapukų politika</a>
<a href="/teisiniai-dokumentai.html">Teisiniai dokumentai</a>
</div>
</div>
<div class="footer-bottom">
<a class="footer-logo" href="/index.html" aria-label="2UNO pradžia"><img src="/assets/2uno-logo.png" alt="2UNO.lt"></a>
<div class="footer-bottom-meta">
<div class="footer-social" aria-label="Socialiniai tinklai"><!-- Vieta socialinių tinklų nuorodoms --></div>
<span>© 2026 MB „Duvienas“ · 2UNO. Visos teisės saugomos.</span>
</div>
</div>
</footer>

<script type="application/ld+json">
${JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'AccountingService',
  name: p.name,
  description: p.desc,
  areaServed: 'LT',
  aggregateRating: { '@type': 'AggregateRating', ratingValue: String(p.rating), reviewCount: String(p.reviews) },
})}
</script>
<link rel="stylesheet" href="/assets/cookie-consent.css">
<script src="/assets/cookie-consent.js" defer></script>
</body>
</html>
`;
}

export async function onRequestGet(context) {
  const { params, request } = context;
  const slug = params.slug;
  const provider = providers.find((p) => p.slug === slug);
  if (!provider) {
    return new Response('Not found', { status: 404 });
  }
  const url = new URL(request.url);
  const baseUrl = `${url.protocol}//${url.host}`;
  const html = renderPage(provider, baseUrl);
  return new Response(html, {
    headers: { 'Content-Type': 'text/html; charset=utf-8' },
  });
}

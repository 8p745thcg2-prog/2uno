import providers from '../../data/providers.json';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtEur(n) {
  return `${Number(n).toFixed(2).replace('.', ',')} €`;
}

const ICON = {
  check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  star: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z" fill="currentColor"/></svg>',
  users: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><circle cx="9" cy="8" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9" r="2.4"/><path d="M16 14.2c2.4.1 4 1.7 4.5 4.3"/></g></svg>',
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r="1" fill="currentColor"/></g></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6" stroke-linecap="round"/></g></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5V16.5a2 2 0 0 1-1-1.7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>',
  calc: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 7.5h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16h.01M12 16h.01M15.5 16h.01"/></g></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.7v5.3c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.2z M9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

// Orientacinis pavyzdys tiems patiems tarifams, kaip skaičiuoklėje (app.js: kiekiai virš įskaičiuoto limito).
const EXAMPLE = { invoices: 25, bank: 40, employees: 1 };

function exampleQuote(pr) {
  const inc = pr.included || { invoices: 0, bank: 0, employees: 0 };
  const rows = [];
  const add = (label, qty, included, rate) => {
    const units = Math.max(0, qty - (included || 0));
    rows.push({ label, detail: units ? `${units} × ${fmtEur(rate)}` : 'įskaičiuota', value: units * rate });
  };
  add(`${EXAMPLE.invoices} sąskaitų`, EXAMPLE.invoices, inc.invoices, pr.invoiceRate);
  add(`${EXAMPLE.bank} banko operacijų (importas)`, EXAMPLE.bank, inc.bank, pr.bankImportRate);
  add(`${EXAMPLE.employees} darbuotojas`, EXAMPLE.employees, inc.employees, pr.employeeRate);
  const total = Number(pr.base) + rows.reduce((a, r) => a + r.value, 0);
  return { rows, total };
}

function renderPage(p, baseUrl) {
  const url = `${baseUrl}/imone/${p.slug}`;
  const ratingStr = p.rating.toFixed(1).replace('.', ',');
  const allStrengths = [...(p.features || []), ...(p.highlights || [])];
  const software = Array.isArray(p.software) ? p.software : [];
  const legalForms = Array.isArray(p.legalForms) ? p.legalForms : ['UAB', 'MB'];
  const ws = p.workStyle || {};
  const pr = p.pricing || {};
  const inc = pr.included || { invoices: 0, bank: 0, employees: 0 };
  const ann = pr.annual || { included: false, base: 0, member: 8, employee: 4, asset: 2, vehicle: 15 };
  const isPackage = pr.model === 'package';
  const modelLabel = isPackage ? 'Planas su įskaičiuotais kiekiais' : 'Bazinis mokestis + faktiniai darbai';
  const ex = exampleQuote(pr);
  const stars = Array.from({ length: 5 }, (_, i) => `<span class="${i < Math.round(p.rating) ? 'on' : ''}">${ICON.star}</span>`).join('');

  const strengthsHtml = allStrengths.map((f) => `<li><span class="ic">${ICON.check}</span><span>${esc(f)}</span></li>`).join('');
  const chips = (arr) => arr.map((s) => `<span class="chip">${esc(s)}</span>`).join('');
  const includedHtml = isPackage
    ? `<ul class="inc"><li><b>${inc.invoices}</b> sąskaitų</li><li><b>${inc.bank}</b> banko operacijų</li><li><b>${inc.employees}</b> darbuotojas</li></ul>`
    : `<p class="muted">Į bazę kiekiai neįskaičiuoti – mokate tik už faktiškai per mėnesį atliktus darbus.</p>`;
  const annualHtml = ann.included
    ? `<div class="ann-ok"><span class="ic">${ICON.check}</span><div><b>Įskaičiuota į mėnesinį mokestį</b><p>Metinė finansinė atskaitomybė ir metinės deklaracijos nuolatiniams klientams atskirai neapmokestinamos.</p></div></div>`
    : `<p class="muted">Vienkartinis mokestis pagal veiklos apimtį deklaruojamu laikotarpiu.</p>
<dl class="rates">
<div><dt>Metinių deklaracijų bazė</dt><dd>${fmtEur(ann.base)}</dd></div>
<div><dt>MB nariui</dt><dd>${fmtEur(ann.member)}</dd></div>
<div><dt>Darbuotojui</dt><dd>${fmtEur(ann.employee)}</dd></div>
<div><dt>Ilgalaikio turto vienetui</dt><dd>${fmtEur(ann.asset)}</dd></div>
<div><dt>Transporto priemonei</dt><dd>${fmtEur(ann.vehicle)}</dd></div>
</dl>`;

  return `<!doctype html>
<html lang="lt">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="light only">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} – ${esc(p.tag)} | 2UNO</title>
<meta name="description" content="${esc(p.name)}: ${esc(p.desc)} Peržiūrėkite specializaciją, apskaitos programas, kainodarą ir reitingą, tada gaukite orientacinę kainą per 2UNO.">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.name)} | 2UNO">
<meta property="og:description" content="${esc(p.tag)}: ${esc(p.desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="lt_LT">
<meta property="og:site_name" content="2UNO">
<meta property="og:url" content="${url}">
<link rel="stylesheet" href="/assets/typography.css?v=67">
<style>
:root{--ink:#0f2042;--muted:#4a5b75;--line:#e3e9f1;--teal:#38b3b3;--teal-d:#166e73;--teal-s:#e6f5f5;--navy:#0b2569;--navy-2:#142e52;--blue-s:#edf3fa;--paper:#ffffff}
body{margin:0;background:#f6f8fb;color:var(--ink)}
a{color:inherit;text-decoration:none}
.cp{max-width:1180px;margin:0 auto;padding:0 32px 72px}
.cp svg{width:100%;height:100%;display:block}
.cp .back{display:inline-flex;gap:6px;margin:26px 0 18px;font-size:13px;font-weight:600;color:var(--muted)}
.cp .back:hover{color:var(--navy)}
.cp .grid{display:grid;grid-template-columns:minmax(0,1fr) 360px;gap:28px;align-items:start}
.cp .card{background:#fff;border:1px solid var(--line);border-radius:20px;padding:30px 32px;box-shadow:0 1px 2px rgba(15,32,66,.04),0 10px 30px -18px rgba(15,32,66,.12)}
.cp .card+.card{margin-top:22px}
.cp .eb{font-size:12px;font-weight:600;letter-spacing:.08em;text-transform:uppercase;color:var(--teal);margin:0 0 8px}
.cp h2.t{font-size:22px;line-height:1.25;letter-spacing:-.02em;margin:0 0 16px;color:var(--navy-2)}
.cp p{margin:0;line-height:1.65;color:var(--muted);font-size:15px}
.cp .muted{color:var(--muted);font-size:14px}
/* Hero */
.cp .hero{position:relative;overflow:hidden;background:linear-gradient(135deg,#fff 55%,#eef8f8 100%)}
.cp .hero:after{content:"";position:absolute;right:-60px;top:-60px;width:220px;height:220px;border-radius:50%;background:radial-gradient(circle,rgba(56,179,179,.16),rgba(56,179,179,0) 70%)}
.cp .id{display:flex;gap:20px;align-items:center;position:relative;z-index:1}
.cp .mono{width:76px;height:76px;flex-shrink:0;border-radius:20px;background:var(--navy);color:#fff;display:grid;place-items:center;font-size:32px;font-weight:700;letter-spacing:-.02em;box-shadow:0 10px 24px -10px rgba(11,37,105,.5)}
.cp h1{font-size:34px;line-height:1.1;letter-spacing:-.03em;margin:0 0 8px;color:var(--navy-2)}
.cp .tag{display:inline-flex;align-items:center;background:var(--teal-s);color:var(--teal-d);padding:5px 12px;border-radius:999px;font-size:13px;font-weight:600}
.cp .lead{margin:22px 0 0;font-size:16px;color:#3c4d68;max-width:62ch;position:relative;z-index:1}
.cp .facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:24px;position:relative;z-index:1}
.cp .fact{background:rgba(255,255,255,.75);border:1px solid var(--line);border-radius:14px;padding:14px 16px;display:flex;gap:12px;align-items:center}
.cp .fact .fi{width:36px;height:36px;flex-shrink:0;border-radius:10px;background:var(--blue-s);color:var(--navy);padding:8px}
.cp .fact b{display:block;font-size:17px;color:var(--navy-2);line-height:1.2}
.cp .fact small{font-size:12.5px;color:var(--muted)}
.cp .stars{display:inline-flex;gap:1px;vertical-align:-2px}
.cp .stars span{width:15px;height:15px;color:#d6dde7}
.cp .stars span.on{color:#f0b43c}
/* Stiprybės */
.cp .strengths{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.cp .strengths li{display:flex;gap:12px;align-items:flex-start;background:var(--teal-s);border-radius:14px;padding:14px 16px;font-size:14.5px;line-height:1.5;color:#21405a;font-weight:500}
.cp .ic{width:22px;height:22px;flex-shrink:0;border-radius:50%;background:var(--teal);color:#fff;padding:4px;margin-top:1px}
/* Darbo tvarka */
.cp .how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.cp .how > div{border:1px solid var(--line);border-radius:16px;padding:18px}
.cp .how .hi{width:40px;height:40px;border-radius:12px;background:var(--blue-s);color:var(--navy);padding:9px;margin-bottom:12px}
.cp .how h3{font-size:15px;margin:0 0 6px;color:var(--navy-2)}
.cp .how p{font-size:14px;line-height:1.55}
.cp .row2{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:14px}
.cp .row2 > div{background:#f8fafd;border-radius:14px;padding:16px 18px}
.cp .row2 h4{font-size:13px;margin:0 0 10px;color:var(--muted);font-weight:600}
.cp .chip{display:inline-flex;margin:0 6px 6px 0;padding:6px 12px;border-radius:999px;background:#fff;border:1px solid var(--line);font-size:13px;font-weight:600;color:var(--navy-2)}
/* Kainodara */
.cp .price-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}
.cp .pbox{border:1px solid var(--line);border-radius:16px;padding:20px}
.cp .pbox h3{font-size:16px;margin:0 0 4px;color:var(--navy-2)}
.cp .badge{display:inline-flex;font-size:12px;font-weight:600;color:var(--navy);background:var(--blue-s);padding:4px 10px;border-radius:999px;margin-bottom:12px}
.cp .big{font-size:30px;font-weight:700;letter-spacing:-.03em;color:var(--navy-2);margin:6px 0 2px}
.cp .big small{font-size:14px;font-weight:500;color:var(--muted);letter-spacing:0}
.cp .inc{list-style:none;padding:0;margin:10px 0 0;display:flex;gap:8px;flex-wrap:wrap}
.cp .inc li{background:var(--teal-s);color:var(--teal-d);border-radius:10px;padding:6px 10px;font-size:13px}
.cp .rates{margin:12px 0 0}
.cp .rates div{display:flex;justify-content:space-between;gap:12px;padding:9px 0;border-top:1px dashed var(--line);font-size:14px}
.cp .rates dt{color:var(--muted)}
.cp .rates dd{margin:0;font-weight:600;color:var(--navy-2);text-align:right;white-space:nowrap}
.cp .ann-ok{display:flex;gap:12px;background:var(--teal-s);border-radius:14px;padding:14px 16px;margin-top:6px}
.cp .ann-ok b{color:var(--teal-d);font-size:14.5px}
.cp .ann-ok p{font-size:13.5px;margin-top:4px}
.cp .foot{font-size:12.5px;color:var(--muted);margin-top:16px;line-height:1.55}
/* Šoninė kortelė */
.cp .side{position:sticky;top:96px}
.cp .quote{background:var(--navy);color:#fff;border:0;padding:26px}
.cp .quote .eb{color:#7fd6d6}
.cp .quote .from{font-size:14px;color:#b9c6e0}
.cp .quote .sum{font-size:40px;font-weight:700;letter-spacing:-.03em;line-height:1.05;margin:4px 0 2px}
.cp .quote .sum small{font-size:15px;font-weight:500;color:#b9c6e0;letter-spacing:0}
.cp .quote hr{border:0;border-top:1px solid rgba(255,255,255,.14);margin:18px 0}
.cp .quote .ex{font-size:13px;color:#b9c6e0;margin-bottom:8px}
.cp .quote .ex b{color:#fff}
.cp .quote table{width:100%;border-collapse:collapse;font-size:13px}
.cp .quote td{padding:5px 0;color:#d6e0f2}
.cp .quote td:last-child{text-align:right;color:#fff;white-space:nowrap}
.cp .quote td small{display:block;color:#8fa3c8;font-size:11.5px}
.cp .quote tr.tot td{border-top:1px solid rgba(255,255,255,.18);padding-top:10px;font-weight:700;color:#fff;font-size:15px}
.cp .cta{display:flex;align-items:center;justify-content:center;width:100%;height:48px;margin-top:18px;border-radius:12px;background:var(--teal);color:#fff;font-weight:600;font-size:15px;transition:background .2s}
.cp .cta:hover{background:#2fa2a2}
.cp .cta2{display:flex;align-items:center;justify-content:center;width:100%;height:44px;margin-top:10px;border-radius:12px;border:1px solid rgba(255,255,255,.25);color:#fff;font-weight:500;font-size:14px}
.cp .cta2:hover{background:rgba(255,255,255,.08)}
.cp .quote .note{font-size:12px;color:#8fa3c8;margin-top:14px;line-height:1.5}
.cp .trust{margin-top:16px;padding:18px 20px}
.cp .trust div{display:flex;gap:10px;align-items:flex-start;font-size:13.5px;color:var(--muted);line-height:1.5}
.cp .trust div+div{margin-top:12px}
.cp .trust .ti{width:22px;height:22px;flex-shrink:0;color:var(--teal)}
/* Žingsniai */
.cp .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;counter-reset:s}
.cp .steps div{position:relative;padding:18px 18px 18px 58px;border-radius:16px;background:#f8fafd;font-size:14px;line-height:1.5;color:var(--muted)}
.cp .steps div:before{counter-increment:s;content:counter(s);position:absolute;left:16px;top:16px;width:30px;height:30px;border-radius:9px;background:var(--navy);color:#fff;display:grid;place-items:center;font-weight:700;font-size:14px}
.cp .steps b{display:block;color:var(--navy-2);font-size:14.5px;margin-bottom:2px}
@media(max-width:980px){.cp .grid{grid-template-columns:1fr;gap:18px}.cp .grid>div:first-child{display:contents}.cp .grid .card+.card{margin-top:0}.cp .hero{order:1}.cp .side{position:static;order:2}.cp .grid>div:first-child>.card:not(.hero){order:3}.cp .trust{margin-top:16px}}
@media(max-width:720px){.cp{padding:0 16px 56px}.cp .card{padding:22px 18px;border-radius:16px}.cp h1{font-size:26px}.cp .mono{width:60px;height:60px;font-size:26px;border-radius:16px}.cp .facts,.cp .how,.cp .steps,.cp .strengths,.cp .price-grid,.cp .row2{grid-template-columns:1fr}}
</style>
</head>
<body>
<header>
<a class="logo brand-logo" href="/index.html" aria-label="2UNO pradžia"><img src="/assets/2uno-logo.png" alt="2UNO.lt"></a>
<nav>
<a href="/kaip-tai-veikia.html">Kaip veikia</a>
<a class="current" href="/imones.html">Įmonės</a>
<a href="/index.html#duk">Klausimai</a>
<a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
</nav>
<a class="navcta" href="/index.html#skaiciuokle">Rasti buhalterį</a>
<details class="nav-mobile"><summary class="nav-toggle" aria-label="Meniu"><span aria-hidden="true"></span></summary><div class="nav-mobile-panel" aria-label="Navigacija">
<a href="/kaip-tai-veikia.html">Kaip veikia</a>
<a class="current" href="/imones.html">Įmonės</a>
<a href="/index.html#duk">Klausimai</a>
<a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
</div></details>
</header>

<main class="cp">
<a class="back" href="/imones.html">← Visos buhalterinės įmonės</a>
<div class="grid">
<div>

<section class="card hero">
<div class="id">
<div class="mono" aria-hidden="true">${esc(p.mark)}</div>
<div><h1>${esc(p.name)}</h1><span class="tag">${esc(p.tag)}</span></div>
</div>
<p class="lead">${esc(p.summary || p.desc)}</p>
<div class="facts">
<div class="fact"><span class="fi">${ICON.star}</span><div><b>${ratingStr} <span class="stars" aria-label="${ratingStr} iš 5">${stars}</span></b><small>${p.reviews} atsiliepimai</small></div></div>
<div class="fact"><span class="fi">${ICON.users}</span><div><b>${p.clients}</b><small>klientų pasirinko</small></div></div>
<div class="fact"><span class="fi">${ICON.calc}</span><div><b>nuo ${pr.base} €</b><small>per mėn. be PVM</small></div></div>
</div>
</section>

<section class="card">
<div class="eb">Stiprybės</div>
<h2 class="t">Kodėl verta rinktis</h2>
<ul class="strengths">${strengthsHtml}</ul>
</section>

<section class="card">
<div class="eb">Darbo tvarka</div>
<h2 class="t">Kaip dirba ${esc(p.name)}</h2>
<div class="how">
<div><div class="hi">${ICON.target}</div><h3>Kam tinka geriausiai</h3><p>${esc(ws.focus || p.desc)}</p></div>
<div><div class="hi">${ICON.doc}</div><h3>Dokumentai</h3><p>${esc(ws.documents || 'Dokumentai perduodami elektroniniu būdu pagal suderintą grafiką.')}</p></div>
<div><div class="hi">${ICON.chat}</div><h3>Bendravimas</h3><p>${esc(ws.communication || 'Tiesioginis ryšys su priskirtu buhalteriu darbo dienomis.')}</p></div>
</div>
<div class="row2">
<div><h4>Apskaitos programos</h4>${chips(software)}</div>
<div><h4>Aptarnaujamos teisinės formos</h4>${chips(legalForms)}</div>
</div>
<p class="foot">Jei jau naudojate vieną iš šių programų ir klausimyne pasirinksite jos nekeisti, ši įmonė bus rodoma jūsų palyginime.</p>
</section>

<section class="card" id="kainodara">
<div class="eb">Kainodara</div>
<h2 class="t">Aiškūs įkainiai be staigmenų</h2>
<div class="price-grid">
<div class="pbox">
<span class="badge">${esc(modelLabel)}</span>
<h3>Mėnesinė apskaita</h3>
<div class="big">${pr.base} € <small>/ mėn. be PVM</small></div>
${includedHtml}
<dl class="rates">
<div><dt>${isPackage ? 'Sąskaita virš limito' : 'Sąskaita (pirkimo / pardavimo)'}</dt><dd>${fmtEur(pr.invoiceRate)}</dd></div>
<div><dt>Banko operacija (importas)</dt><dd>${fmtEur(pr.bankImportRate)}</dd></div>
<div><dt>Banko operacija (PDF)</dt><dd>${fmtEur(pr.bankPdfRate)}</dd></div>
<div><dt>Darbuotojo apskaita</dt><dd>${fmtEur(pr.employeeRate)} / mėn.</dd></div>
</dl>
</div>
<div class="pbox">
<span class="badge">${ann.included ? 'Įskaičiuota į planą' : 'Vienkartinis mokestis'}</span>
<h3>Metinės deklaracijos</h3>
${annualHtml}
</div>
</div>
<p class="foot">Papildomos paslaugos (PVM / SVS apskaita, kasa, ilgalaikis turtas, transporto priemonės, komandiruotės, valiutiniai ar ES / OSS sandoriai, sandėlio apskaita) skaičiuoklėje pridedamos tik tada, kai jas pažymite klausimyne. Visi įkainiai nurodyti be PVM.</p>
</section>

<section class="card">
<div class="eb">Kaip pradėti</div>
<h2 class="t">Trys žingsniai iki sutarties</h2>
<div class="steps">
<div><b>Užpildykite klausimyną</b>Vieną kartą nurodote savo verslo duomenis ir mėnesio apimtis.</div>
<div><b>Palyginkite pasiūlymus</b>Matote ${esc(p.name)} ir kitų partnerių orientacines kainas.</div>
<div><b>Pasirašykite internetu</b>Sutartį pasirašote kvalifikuotu el. parašu, partneris susisiekia per 1 d. d.</div>
</div>
</section>

</div>

<aside class="side">
<div class="card quote">
<div class="eb">Orientacinė kaina</div>
<div class="from">Bazinis mokestis</div>
<div class="sum">${pr.base} € <small>/ mėn.</small></div>
<div class="from">be PVM · ${ann.included ? 'metinės deklaracijos įskaičiuotos' : 'metinės deklaracijos atskirai'}</div>
<hr>
<div class="ex">Pavyzdys: <b>mažai MB ar UAB</b> per mėnesį</div>
<table>
<tr><td>Bazinis mokestis</td><td>${fmtEur(pr.base)}</td></tr>
${ex.rows.map((r) => `<tr><td>${esc(r.label)}<small>${esc(r.detail)}</small></td><td>${r.value ? fmtEur(r.value) : '0,00 €'}</td></tr>`).join('')}
<tr class="tot"><td>Iš viso per mėn.</td><td>${fmtEur(ex.total)}</td></tr>
</table>
<a class="cta" href="/index.html#skaiciuokle">Gauti tikslią kainą</a>
<a class="cta2" href="/imones.html">Palyginti su kitomis įmonėmis</a>
<p class="note">Pavyzdys be papildomų paslaugų. Galutinę kainą ir sąlygas patvirtina pati įmonė sutarties peržiūros etape.</p>
</div>
<div class="card trust">
<div><span class="ti">${ICON.shield}</span><span>Dirba pagal partnerystės sutartį su 2UNO</span></div>
<div><span class="ti">${ICON.chat}</span><span>Atsako ir susisiekia per 1 darbo dieną</span></div>
<div><span class="ti">${ICON.doc}</span><span>Sutartis pasirašoma kvalifikuotu el. parašu</span></div>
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

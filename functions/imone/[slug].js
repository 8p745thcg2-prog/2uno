import providers from '../../data/providers.json';

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function fmtEur(n) {
  return `${Number(n).toFixed(2).replace('.', ',')} €`;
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
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6" stroke-linecap="round"/></g></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5V16.5a2 2 0 0 1-1-1.7z" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.7v5.3c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.2z M9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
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
  add(`${EXAMPLE.employees} ${ltPlural(EXAMPLE.employees, 'darbuotojas', 'darbuotojai', 'darbuotojų')}`, EXAMPLE.employees, inc.employees, pr.employeeRate);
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
  const reviewsLabel = `${p.reviews} ${ltPlural(p.reviews, 'atsiliepimas', 'atsiliepimai', 'atsiliepimų')}`;
  const clientsLabel = `${ltPlural(p.clients, 'klientas', 'klientai', 'klientų')} pasirinko`;

  const strengthsHtml = allStrengths.map((f) => `<li>${esc(f)}</li>`).join('');
  const chips = (arr) => arr.map((s) => `<span class="chip">${esc(s)}</span>`).join('');
  const includedHtml = isPackage
    ? `<div class="inc-wrap"><div class="inc-label">Į bazinį mokestį įskaičiuota:</div><ul class="inc"><li><b>${inc.invoices}</b> ${ltPlural(inc.invoices, 'sąskaita', 'sąskaitos', 'sąskaitų')}</li><li><b>${inc.bank}</b> ${ltPlural(inc.bank, 'banko operacija', 'banko operacijos', 'banko operacijų')}</li><li><b>${inc.employees}</b> ${ltPlural(inc.employees, 'darbuotojas', 'darbuotojai', 'darbuotojų')}</li></ul></div>`
    : `<p class="muted">Į bazę kiekiai neįskaičiuoti – mokate tik už faktiškai per mėnesį atliktus darbus.</p>`;
  const annualHtml = ann.included
    ? `<div class="ann-ok"><span class="ann-ic">${ICON.check}</span><div><b>Įskaičiuota į mėnesinį mokestį</b><p>Metinė finansinė atskaitomybė ir metinės deklaracijos nuolatiniams klientams atskirai neapmokestinamos.</p></div></div>`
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
<link rel="stylesheet" href="/assets/typography.css?v=76">
<link rel="stylesheet" href="/assets/scroll-reveal.css">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{background-color:#ffffff !important;background-image:radial-gradient(circle at 15% 10%, rgba(11,37,105,0.07) 0%, transparent 28%), radial-gradient(circle at 90% 25%, rgba(56,179,179,0.08) 0%, transparent 30%), radial-gradient(circle at 10% 70%, rgba(56,179,179,0.05) 0%, transparent 26%), radial-gradient(circle at 85% 90%, rgba(11,37,105,0.06) 0%, transparent 28%) !important;background-repeat:no-repeat !important}
body{margin:0;color:var(--text-primary)}
a{color:inherit;text-decoration:none}

.cp{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 var(--container-pad) 72px}
.cp svg{width:100%;height:100%;display:block}
.cp .back{display:inline-flex;align-items:center;gap:6px;margin:24px 0 18px -10px;padding:7px 10px;border-radius:var(--radius-btn);font-size:var(--text-ui);font-weight:var(--weight-medium);color:var(--text-secondary);transition:background-color .18s ease,color .18s ease}
.cp .back:hover{background:#edf3fa;color:var(--btn-bg)}

.cp .grid{display:grid;grid-template-columns:minmax(0,1fr) 368px;gap:28px;align-items:start}
.cp .card{position:relative;background:#ffffff;border:1px solid rgba(15,30,45,.08);border-radius:18px;padding:30px 34px;box-shadow:inset 0 1px 0 rgba(255,255,255,.94),0 8px 24px -12px rgba(15,30,45,.06)}
.cp .card::before{content:"";position:absolute;top:0;left:20px;right:20px;height:1px;background:var(--silver-sheen);pointer-events:none}
.cp .card+.card{margin-top:20px}

.cp .eb{font-size:12px;font-weight:var(--weight-bold);letter-spacing:.08em;text-transform:uppercase;color:var(--text-eyebrow-color);margin:0 0 8px}
.cp h2.t{font-size:clamp(1.3125rem,1.65vw,1.5rem);line-height:1.28;letter-spacing:-.016em;font-weight:var(--weight-bold);margin:0 0 18px;color:var(--heading-color)}
.cp p{margin:0;line-height:1.68;color:var(--text-secondary);font-size:var(--text-body-sm)}
.cp .muted{color:var(--text-secondary);font-size:var(--text-ui);line-height:1.6}

/* Hero kortelė */
.cp .id{display:flex;gap:18px;align-items:center}
.cp .mono{width:64px;height:64px;flex-shrink:0;border-radius:14px;background:var(--brand-teal-soft);color:var(--brand-teal-text);display:grid;place-items:center;font-size:26px;font-weight:var(--weight-bold);letter-spacing:-.02em}
.cp .title-col{min-width:0}
.cp .title-row{display:flex;align-items:center;flex-wrap:wrap;gap:8px 12px}
.cp h1{font-size:clamp(1.75rem,2.4vw,2.125rem);line-height:1.18;letter-spacing:-.022em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}
.cp .tag{display:inline-flex;align-items:center;background:var(--brand-teal-soft);color:var(--brand-teal-text);padding:4px 10px;border-radius:6px;font-size:var(--text-xs);font-weight:var(--weight-semibold);line-height:1.3}
.cp .lead{margin:20px 0 0;font-size:16px;line-height:1.7;color:var(--text-secondary);max-width:64ch}

.cp .facts{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:0;margin-top:24px;padding-top:22px;border-top:1px solid #edf2f7}
.cp .fact{padding-right:20px}
.cp .fact+.fact{padding-left:20px;border-left:1px solid #edf2f7}
.cp .fact b{display:flex;align-items:baseline;gap:6px;font-size:18px;font-weight:var(--weight-bold);color:var(--heading-color);line-height:1.25;font-variant-numeric:tabular-nums}
.cp .fact .star{color:#dfaa40;font-size:16px;line-height:1}
.cp .fact small{display:block;margin-top:4px;font-size:13px;color:var(--text-muted);line-height:1.4}

/* Stiprybės */
.cp .strengths{list-style:none;margin:0;padding:18px 0 0;border-top:1px solid #edf2f7;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 32px}
.cp .strengths li{position:relative;padding-left:24px;font-size:var(--text-body-sm);line-height:1.62;color:var(--text-primary)}
.cp .strengths li::before{content:"✓";position:absolute;left:0;top:0;color:var(--brand-teal);font-weight:var(--weight-bold)}

/* Darbo tvarka */
.cp .how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:26px}
.cp .how > div{border-top:1px solid #e6eef5;padding-top:16px;min-width:0}
.cp .how h3{font-size:15px;font-weight:var(--weight-semibold);margin:0 0 8px;color:var(--heading-color);line-height:1.35}
.cp .how p{font-size:var(--text-ui);line-height:1.62;color:var(--text-secondary)}
.cp .row2{display:grid;grid-template-columns:1fr 1fr;gap:16px 28px;margin-top:24px;padding:18px 20px;border-radius:14px;background:#f8fafc;border:1px solid rgba(15,30,45,.06)}
.cp .row2 h4{font-size:12px;text-transform:uppercase;letter-spacing:.05em;margin:0 0 10px;color:var(--text-muted);font-weight:var(--weight-semibold)}
.cp .chips{display:flex;flex-wrap:wrap;gap:7px}
.cp .chip{display:inline-flex;align-items:center;padding:5px 11px;border-radius:8px;background:#ffffff;border:1px solid rgba(15,30,45,.1);font-size:13px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.25}

/* Kainodara */
.cp .price-grid{display:grid;grid-template-columns:1fr 1fr;gap:18px}
.cp .pbox{background:#fafcfd;border:1px solid rgba(15,30,45,.07);border-radius:14px;padding:22px 24px;min-width:0}
.cp .pbox h3{font-size:16px;font-weight:var(--weight-semibold);margin:0 0 6px;color:var(--heading-color)}
.cp .badge{display:inline-flex;align-items:center;font-size:12px;font-weight:var(--weight-semibold);color:var(--heading-color);background:#eef4f9;padding:4px 10px;border-radius:6px;margin-bottom:12px;line-height:1.25}
.cp .big{font-size:30px;font-weight:var(--weight-bold);letter-spacing:-.025em;color:var(--heading-color);margin:4px 0 6px;line-height:1.15;font-variant-numeric:tabular-nums}
.cp .big small{font-size:14px;font-weight:var(--weight-medium);color:var(--text-muted);letter-spacing:0}
.cp .inc-wrap{margin-top:10px}
.cp .inc-label{font-size:12.5px;color:var(--text-muted);margin-bottom:8px}
.cp .inc{list-style:none;padding:0;margin:0;display:flex;gap:7px;flex-wrap:wrap}
.cp .inc li{background:#ffffff;border:1px solid #e2e8f0;color:var(--text-primary);border-radius:8px;padding:5px 10px;font-size:13px}
.cp .inc li b{color:var(--heading-color);font-weight:var(--weight-semibold)}
.cp .rates{margin:14px 0 0;padding:0}
.cp .rates div{display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:9px 0;border-top:1px solid #e6eef5;font-size:var(--text-ui)}
.cp .rates dt{color:var(--text-secondary)}
.cp .rates dd{margin:0;font-weight:var(--weight-semibold);color:var(--heading-color);text-align:right;white-space:nowrap;font-variant-numeric:tabular-nums}
.cp .ann-ok{display:flex;gap:12px;align-items:flex-start;background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:14px 16px;margin-top:10px}
.cp .ann-ic{width:18px;height:18px;flex-shrink:0;color:var(--brand-teal);margin-top:2px}
.cp .ann-ok b{display:block;color:var(--heading-color);font-size:14px;font-weight:var(--weight-semibold)}
.cp .ann-ok p{font-size:13.5px;line-height:1.55;margin-top:4px;color:var(--text-secondary)}
.cp .foot{font-size:13px;color:var(--text-muted);margin-top:16px;line-height:1.6}

/* Žingsniai */
.cp .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:22px}
.cp .steps .st{border-top:1px solid #e6eef5;padding-top:16px;font-size:var(--text-ui);line-height:1.6;color:var(--text-secondary)}
.cp .steps .sn{display:inline-flex;align-items:center;justify-content:center;padding:3px 9px;border-radius:6px;background:#eef4f9;color:var(--heading-color);font-size:12px;font-weight:var(--weight-bold);letter-spacing:.04em;margin-bottom:10px;font-variant-numeric:tabular-nums}
.cp .steps b{display:block;color:var(--heading-color);font-size:15px;font-weight:var(--weight-semibold);margin-bottom:6px;line-height:1.35}

/* Šoninė kortelė (rami balta su subtilia pavyzdžio išklotine) */
.cp .side{position:sticky;top:96px}
.cp .quote{padding:26px 28px;border-color:rgba(20,46,82,.13);box-shadow:inset 0 1px 0 rgba(255,255,255,.96),0 14px 32px -16px rgba(15,30,45,.12)}
.cp .quote .from{font-size:13px;color:var(--text-muted);line-height:1.45}
.cp .quote .sum{font-size:36px;font-weight:var(--weight-bold);letter-spacing:-.03em;line-height:1.1;color:var(--heading-color);margin:4px 0 4px;font-variant-numeric:tabular-nums}
.cp .quote .sum small{font-size:15px;font-weight:var(--weight-medium);color:var(--text-muted);letter-spacing:0}
.cp .quote-ex{margin:18px 0 20px;padding:16px 18px;border-radius:12px;background:#f8fafc;border:1px solid rgba(15,30,45,.06)}
.cp .quote-ex .ex{font-size:12.5px;color:var(--text-muted);margin-bottom:10px}
.cp .quote-ex .ex b{color:var(--heading-color);font-weight:var(--weight-semibold)}
.cp .quote-ex table{width:100%;border-collapse:collapse;font-size:13px}
.cp .quote-ex td{padding:6px 0;color:var(--text-secondary);vertical-align:top}
.cp .quote-ex td:last-child{text-align:right;color:var(--text-primary);font-weight:var(--weight-medium);white-space:nowrap;font-variant-numeric:tabular-nums}
.cp .quote-ex td small{display:block;color:var(--text-muted);font-size:11.5px;margin-top:1px}
.cp .quote-ex tr.tot td{border-top:1px solid #e2e8f0;padding-top:10px;padding-bottom:0;font-weight:var(--weight-bold);color:var(--heading-color);font-size:14.5px}

.cp .cta{display:flex;align-items:center;justify-content:center;width:100%;height:44px;border-radius:var(--radius-btn);background:var(--btn-bg);border:1px solid var(--btn-bg);color:#ffffff;font-weight:var(--weight-semibold);font-size:var(--text-ui);transition:background-color .18s ease,border-color .18s ease}
.cp .cta:hover{background:var(--btn-bg-hover);border-color:var(--btn-bg-hover);color:#ffffff}
.cp .cta2{display:flex;align-items:center;justify-content:center;width:100%;height:42px;margin-top:9px;border-radius:var(--radius-btn);background:#ffffff;border:1px solid var(--silver-border);color:var(--heading-color);font-weight:var(--weight-medium);font-size:var(--text-ui);transition:background-color .18s ease,border-color .18s ease}
.cp .cta2:hover{background:var(--surface-pill);border-color:var(--silver-border-hover)}
.cp .quote .note{font-size:12px;color:var(--text-muted);margin-top:14px;line-height:1.55}

.cp .trust{margin-top:16px;padding:20px 22px}
.cp .trust div{display:flex;gap:11px;align-items:flex-start;font-size:13.5px;color:var(--text-secondary);line-height:1.5}
.cp .trust div+div{margin-top:12px;padding-top:12px;border-top:1px solid #f1f5f9}
.cp .trust .ti{width:18px;height:18px;flex-shrink:0;color:var(--brand-teal-text);margin-top:2px}

@media(max-width:1024px){
  .cp .grid{grid-template-columns:1fr;gap:18px}
  .cp .grid>div:first-child{display:contents}
  .cp .grid .card+.card{margin-top:0}
  .cp .hero{order:1}
  .cp .side{position:static;order:2}
  .cp .grid>div:first-child>.card:not(.hero){order:3}
  .cp .trust{margin-top:16px}
}
@media(max-width:760px){
  .cp{padding:0 16px 56px}
  .cp .card{padding:22px 18px;border-radius:16px}
  .cp .quote{padding:22px 18px}
  .cp .id{gap:14px}
  .cp .mono{width:50px;height:50px;font-size:20px;border-radius:12px}
  .cp h1{font-size:23px;line-height:1.2}
  .cp .title-row{gap:6px 10px}
  .cp .facts{grid-template-columns:repeat(3,minmax(0,1fr));gap:0;padding-top:16px;margin-top:18px}
  .cp .fact{padding-right:10px}
  .cp .fact+.fact{padding-left:10px}
  .cp .fact b{font-size:15.5px;gap:4px}
  .cp .fact small{font-size:11.5px;line-height:1.35}
  .cp .how,.cp .steps,.cp .strengths,.cp .price-grid,.cp .row2{grid-template-columns:1fr}
  .cp .pbox{padding:18px 16px}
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
<div class="grid">
<div>

<section class="card hero">
<div class="id">
<div class="mono" aria-hidden="true">${esc(p.mark)}</div>
<div class="title-col">
<div class="title-row"><h1>${esc(p.name)}</h1><span class="tag">${esc(p.tag)}</span></div>
</div>
</div>
<p class="lead">${esc(p.summary || p.desc)}</p>
<div class="facts">
<div class="fact"><b><span class="star" aria-hidden="true">★</span> ${ratingStr}</b><small>${esc(reviewsLabel)}</small></div>
<div class="fact"><b>${p.clients}</b><small>${esc(clientsLabel)}</small></div>
<div class="fact"><b>nuo ${pr.base} €</b><small>per mėn. be PVM</small></div>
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
<div><h3>Kam tinka geriausiai</h3><p>${esc(ws.focus || p.desc)}</p></div>
<div><h3>Dokumentai</h3><p>${esc(ws.documents || 'Dokumentai perduodami elektroniniu būdu pagal suderintą grafiką.')}</p></div>
<div><h3>Bendravimas</h3><p>${esc(ws.communication || 'Tiesioginis ryšys su priskirtu buhalteriu darbo dienomis.')}</p></div>
</div>
<div class="row2">
<div><h4>Apskaitos programos</h4><div class="chips">${chips(software)}</div></div>
<div><h4>Aptarnaujamos teisinės formos</h4><div class="chips">${chips(legalForms)}</div></div>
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
<div class="st"><span class="sn">01</span><b>Užpildykite klausimyną</b>Vieną kartą nurodote savo verslo duomenis ir mėnesio apimtis.</div>
<div class="st"><span class="sn">02</span><b>Palyginkite pasiūlymus</b>Matote ${esc(p.name)} ir kitų partnerių orientacines kainas.</div>
<div class="st"><span class="sn">03</span><b>Pasirašykite internetu</b>Sutartį pasirašote kvalifikuotu el. parašu, partneris susisiekia per 1 d. d.</div>
</div>
</section>

</div>

<aside class="side">
<div class="card quote">
<div class="eb">Orientacinė kaina</div>
<div class="from">Bazinis mokestis</div>
<div class="sum">${pr.base} € <small>/ mėn.</small></div>
<div class="from">be PVM · ${ann.included ? 'metinės deklaracijos įskaičiuotos' : 'metinės deklaracijos atskirai'}</div>
<div class="quote-ex">
<div class="ex">Pavyzdys: <b>mažai MB ar UAB</b> per mėnesį</div>
<table>
<tr><td>Bazinis mokestis</td><td>${fmtEur(pr.base)}</td></tr>
${ex.rows.map((r) => `<tr><td>${esc(r.label)}<small>${esc(r.detail)}</small></td><td>${r.value ? fmtEur(r.value) : '0,00 €'}</td></tr>`).join('')}
<tr class="tot"><td>Iš viso per mėn.</td><td>${fmtEur(ex.total)}</td></tr>
</table>
</div>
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

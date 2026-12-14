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
  target: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r="1" fill="currentColor"/></g></svg>',
  doc: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"><path d="M7 3.5h7l4 4V20a.5.5 0 0 1-.5.5h-10.5a.5.5 0 0 1-.5-.5V4a.5.5 0 0 1 .5-.5z"/><path d="M14 3.5V8h4M9 12.5h6M9 16h6" stroke-linecap="round"/></g></svg>',
  chat: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H10l-4.5 3.5V16.5a2 2 0 0 1-1-1.7z" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linejoin="round"/></svg>',
  shield: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5l7 2.7v5.3c0 4.3-2.9 7.6-7 9-4.1-1.4-7-4.7-7-9V6.2z M9 12l2.2 2.2L15.5 10" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  arrow: '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4.5 10h11m-4.5-4.5L15.5 10 11 14.5" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>',
};

function renderPage(p, baseUrl) {
  const url = `${baseUrl}/imone/${p.slug}`;
  const ratingStr = p.rating.toFixed(1).replace('.', ',');
  const features = Array.isArray(p.features) ? p.features : [];
  const highlights = Array.isArray(p.highlights) ? p.highlights : [];
  const allStrengths = [
    ...highlights.map((text) => ({ text, highlight: true })),
    ...features.map((text) => ({ text, highlight: false })),
  ];
  const software = Array.isArray(p.software) ? p.software : [];
  const legalForms = Array.isArray(p.legalForms) ? p.legalForms : ['UAB', 'MB'];
  const ws = p.workStyle || {};
  const reviewsLabel = `${p.reviews} ${ltPlural(p.reviews, 'atsiliepimas', 'atsiliepimai', 'atsiliepimų')}`;

  const officeNames = Array.isArray(p.offices) && p.offices.length
    ? p.offices.map((o) => String(o).split('(')[0].trim()).filter(Boolean)
    : [];
  const languages = Array.isArray(p.languages) ? p.languages : [];
  const legalFormsList = legalForms.join(', ');

  const factRows = [
    ['Apskaitos sistema', software.join(', ') || 'Lanksčiai'],
    ['Aptarnaujamos formos', legalFormsList],
    ...(officeNames.length ? [['Paslaugų centrai', `${officeNames.join(', ')} (ir nuotoliniu būdu)`]] : []),
    ...(languages.length ? [['Aptarnavimo kalbos', languages.join(', ')]] : []),
    ...(p.legalName ? [['Juridinis asmuo', `${p.legalName}${p.companyCode ? `, į. k. ${p.companyCode}` : ''}`]] : []),
  ];

  const strengthsHtml = allStrengths
    .map((item, idx) => {
      const num = String(idx + 1).padStart(2, '0');
      const badge = item.highlight ? '<span class="st-badge">Išskirtinis privalumas</span>' : '';
      return `<li class="${item.highlight ? 'is-hi' : ''}"><div class="st-top"><span class="st-num">${num}</span>${badge}</div><p>${esc(item.text)}</p></li>`;
    })
    .join('');

  const chips = (arr) => arr.map((s) => `<span class="chip">${esc(s)}</span>`).join('');

  return `<!doctype html>
<html lang="lt">
<head>
<meta charset="utf-8">
<meta name="color-scheme" content="light only">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(p.name)} – ${esc(p.tag)} | 2UNO</title>
<meta name="description" content="${esc(p.name)}: ${esc(p.desc)} Susipažinkite su įmonės stipriosiomis pusėmis, darbo tvarka ir apskaitos programomis 2UNO platformoje.">
<link rel="canonical" href="${url}">
<meta property="og:title" content="${esc(p.name)} | 2UNO">
<meta property="og:description" content="${esc(p.tag)}: ${esc(p.desc)}">
<meta property="og:type" content="website">
<meta property="og:locale" content="lt_LT">
<meta property="og:site_name" content="2UNO">
<meta property="og:url" content="${url}">
<link rel="stylesheet" href="/assets/typography.css?v=85">
<link rel="stylesheet" href="/assets/scroll-reveal.css">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{background-color:#f7fafd !important;background-image:radial-gradient(ellipse 75% 55% at 14% 8%, rgba(11,37,105,0.045) 0%, transparent 65%), radial-gradient(ellipse 70% 55% at 88% 22%, rgba(56,179,179,0.07) 0%, transparent 68%), radial-gradient(ellipse 65% 50% at 16% 72%, rgba(56,179,179,0.055) 0%, transparent 66%), radial-gradient(ellipse 70% 55% at 86% 92%, rgba(56,179,179,0.06) 0%, transparent 68%), linear-gradient(135deg,#ffffff 0%,#f7fafd 52%,#f0f8f8 100%) !important;background-repeat:no-repeat !important}
body{margin:0;color:var(--text-primary)}
a{color:inherit;text-decoration:none}

.cp{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 var(--container-pad) 96px}
.cp svg{width:100%;height:100%;display:block}
.cp .back{display:inline-flex;align-items:center;gap:6px;margin:26px 0 22px -10px;padding:7px 10px;border-radius:var(--radius-btn);font-size:var(--text-ui);font-weight:var(--weight-medium);color:var(--text-secondary);transition:background-color .18s ease,color .18s ease}
.cp .back:hover{background:#edf3fa;color:var(--btn-bg)}

.cp .eb{display:block;font-size:var(--text-eyebrow);font-weight:var(--weight-bold);letter-spacing:var(--tracking-eyebrow);text-transform:uppercase;color:var(--text-eyebrow-color);margin:0 0 var(--eyebrow-gap)}
.cp h2.t{font-size:var(--text-h2);line-height:1.2;letter-spacing:-.022em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}

/* 1. Hero – vientisa, rami B2B profilio kortelė be kainos akcentavimo */
.cp .hero-shell{background:#ffffff;border:1px solid rgba(15,30,45,.085);border-radius:24px;padding:44px 48px;box-shadow:0 16px 40px -28px rgba(15,30,45,.16);display:grid;grid-template-columns:minmax(0,1.4fr) minmax(300px,380px);gap:36px 52px;align-items:stretch}
.cp .hero-main{min-width:0;display:flex;flex-direction:column}
.cp .hero-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:24px}
.cp .brand-logo-img{height:44px;width:auto;max-width:170px;object-fit:contain;display:block}
.cp .mono{width:52px;height:52px;flex-shrink:0;border-radius:14px;background:linear-gradient(145deg,#eff9f9 0%,#dff2f2 100%);border:1px solid rgba(56,179,179,.22);color:var(--brand-teal-text);display:grid;place-items:center;font-size:22px;font-weight:var(--weight-bold)}
.cp .verified-mark{display:inline-flex;align-items:center;gap:6px;font-size:13px;font-weight:var(--weight-semibold);color:var(--brand-teal-text)}
.cp .verified-mark svg{width:16px;height:16px;flex-shrink:0}
.cp .hero-kicker{font-size:12.5px;font-weight:var(--weight-bold);letter-spacing:.08em;text-transform:uppercase;color:var(--text-eyebrow-color);margin-bottom:8px}
.cp h1{font-size:clamp(2rem,3vw,2.625rem);line-height:1.12;letter-spacing:-.03em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}
.cp .rating-line{margin-top:12px;display:flex;flex-wrap:wrap;align-items:center;gap:6px 10px;font-size:14px;color:var(--text-muted);line-height:1.45}
.cp .rating-line b{font-size:15px;font-weight:700;color:var(--heading-color)}
.cp .rating-line .star{color:#e0a93b;font-size:15px}
.cp .rating-sep{color:#cbd5e1}
.cp .lead{margin:20px 0 0;font-size:16px;line-height:1.74;color:var(--text-secondary);max-width:62ch}
.cp .hero-actions{margin-top:28px;display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px}
.cp .btn-main{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:46px;padding:0 24px;border-radius:11px;background:var(--btn-bg);border:1px solid var(--btn-bg);color:#ffffff;font-size:14.5px;font-weight:var(--weight-semibold);white-space:nowrap;box-shadow:0 10px 24px -12px rgba(20,46,82,.4);transition:background-color .2s ease,border-color .2s ease,transform .2s ease,box-shadow .2s ease}
.cp .btn-main:hover{background:var(--btn-bg-hover);border-color:var(--btn-bg-hover);color:#ffffff;transform:translateY(-1px);box-shadow:0 14px 28px -12px rgba(20,46,82,.48)}
.cp .btn-main .ar{width:17px;height:17px;transition:transform .2s ease}
.cp .btn-main:hover .ar{transform:translateX(2px)}
.cp .hero-note{font-size:13px;color:var(--text-muted)}

/* Dešinysis stulpelis – ramūs, aiškūs įmonės faktai (be kainos) */
.cp .hero-facts{padding-left:44px;border-left:1px solid rgba(15,30,45,.08);display:flex;flex-direction:column;justify-content:center}
.cp .hf-title{font-size:12px;font-weight:var(--weight-bold);letter-spacing:.08em;text-transform:uppercase;color:var(--text-muted);margin:0 0 18px}
.cp .hf-list{margin:0;display:grid;gap:0}
.cp .hf-row{padding:13px 0;border-top:1px solid rgba(15,30,45,.07)}
.cp .hf-row:first-child{padding-top:0;border-top:0}
.cp .hf-row:last-child{padding-bottom:0}
.cp .hf-row dt{margin:0;font-size:12.5px;font-weight:var(--weight-medium);color:var(--text-muted);line-height:1.35}
.cp .hf-row dd{margin:4px 0 0;font-size:14.5px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.45}

/* 2. Stipriosios pusės – pagrindinė redakcinė sekcija su numeruotais akcentais */
.cp .strengths-sec{margin-top:80px;display:grid;grid-template-columns:400px minmax(0,1fr);gap:36px 64px;align-items:start}
.cp .sec-sub{margin:18px 0 0;font-size:15.5px;line-height:1.76;color:var(--text-secondary);max-width:38ch}
.cp .strengths{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:40px 48px}
.cp .strengths li{position:relative;padding-top:26px;border-top:1px solid rgba(15,30,45,.1);transition:border-color .22s ease}
.cp .strengths li::before{content:"";position:absolute;top:-1px;left:0;width:42px;height:2px;background:var(--brand-teal);border-radius:2px;transition:width .25s ease}
.cp .strengths li.is-hi::before{width:64px}
.cp .strengths li:hover::before{width:84px}
.cp .st-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.cp .st-num{font-size:12.5px;font-weight:var(--weight-bold);letter-spacing:.08em;color:var(--text-muted);font-variant-numeric:tabular-nums}
.cp .st-badge{font-size:11.5px;font-weight:var(--weight-semibold);color:var(--brand-teal-text);background:var(--brand-teal-soft);padding:3px 9px;border-radius:999px}
.cp .strengths li p{margin:0;font-size:16px;line-height:1.68;font-weight:var(--weight-semibold);color:var(--text-primary);letter-spacing:-.006em}

/* 3. Darbo tvarka – ramus šviesus sluoksnis vizualiniam ritmui */
.cp .work-band{margin-top:84px;padding:52px 54px;border-radius:24px;background:linear-gradient(160deg,rgba(255,255,255,.88) 0%,rgba(244,249,252,.8) 100%);backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);border:1px solid rgba(15,30,45,.065);box-shadow:inset 0 1px 0 rgba(255,255,255,.94)}
.cp .work-head{max-width:58ch;margin-bottom:40px}
.cp .how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:44px}
.cp .how > div{min-width:0}
.cp .how-ic{width:40px;height:40px;border-radius:12px;background:#ffffff;border:1px solid rgba(15,30,45,.075);box-shadow:0 4px 12px -6px rgba(15,30,45,.12);color:var(--brand-teal-text);padding:9px;margin-bottom:18px}
.cp .how h3{font-size:16.5px;font-weight:var(--weight-semibold);margin:0 0 10px;color:var(--heading-color);line-height:1.35}
.cp .how p{margin:0;font-size:15px;line-height:1.74;color:var(--text-secondary)}

.cp .cap-row{margin-top:40px;padding-top:32px;border-top:1px solid rgba(15,30,45,.08);display:grid;grid-template-columns:1fr 1fr;gap:28px 52px;align-items:start}
.cp .cap-row h4{font-size:12px;text-transform:uppercase;letter-spacing:.08em;margin:0 0 12px;color:var(--text-muted);font-weight:var(--weight-semibold)}
.cp .chips{display:flex;flex-wrap:wrap;gap:9px}
.cp .chip{display:inline-flex;align-items:center;padding:6px 13px;border-radius:8px;background:#ffffff;border:1px solid rgba(15,30,45,.085);box-shadow:0 1px 2px rgba(15,30,45,.03);font-size:13.5px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.25}
.cp .cap-note{margin:14px 0 0;font-size:13.5px;color:var(--text-muted);line-height:1.65;max-width:48ch}
.cp .cap-meta{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px;line-height:1.55;color:var(--text-secondary)}
.cp .cap-meta strong{color:var(--heading-color);font-weight:var(--weight-semibold)}

/* 4. Bendradarbiavimo eiga – sujungta horizontali linija */
.cp .flow-sec{margin-top:84px}
.cp .flow-head{margin-bottom:44px}
.cp .timeline{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:44px}
.cp .timeline::before{content:"";position:absolute;top:21px;left:21px;right:calc(33.333% - 24px);height:1px;background:linear-gradient(90deg,rgba(56,179,179,.45) 0%,rgba(20,46,82,.14) 100%);pointer-events:none}
.cp .tl-step{position:relative;z-index:1;min-width:0}
.cp .tl-dot{width:42px;height:42px;border-radius:50%;background:#ffffff;border:1px solid rgba(20,46,82,.15);box-shadow:0 6px 16px -8px rgba(20,46,82,.2);display:grid;place-items:center;font-size:13px;font-weight:var(--weight-bold);color:var(--heading-color);font-variant-numeric:tabular-nums;margin-bottom:22px}
.cp .tl-step:first-child .tl-dot{border-color:rgba(56,179,179,.45);color:var(--brand-teal-text)}
.cp .tl-step h3{font-size:16.5px;font-weight:var(--weight-semibold);color:var(--heading-color);margin:0 0 10px;line-height:1.35}
.cp .tl-step p{margin:0;font-size:15px;line-height:1.74;color:var(--text-secondary)}

.cp .trust-strip{margin-top:44px;padding-top:26px;border-top:1px solid #edf2f7;display:flex;flex-wrap:wrap;gap:16px 40px}
.cp .trust-strip > div{display:inline-flex;align-items:center;gap:10px;font-size:14px;color:var(--text-secondary)}
.cp .trust-strip .ti{width:17px;height:17px;flex-shrink:0;color:var(--brand-teal-text)}

/* 5. Švarus, modernus apatinis CTA blokas */
.cp .cta-banner{position:relative;margin-top:84px;padding:46px 50px;border-radius:22px;background:linear-gradient(135deg,#ffffff 0%,#f5f9fd 58%,#edf7f7 100%);border:1px solid rgba(20,46,82,.1);box-shadow:inset 0 1px 0 rgba(255,255,255,.95),0 20px 48px -28px rgba(20,46,82,.18);display:flex;align-items:center;justify-content:space-between;gap:36px}
.cp .cta-banner::before{content:"";position:absolute;top:0;left:28px;right:28px;height:1px;background:var(--silver-sheen);pointer-events:none}
.cp .cta-copy{max-width:54ch}
.cp .cta-copy h2{font-size:clamp(1.375rem,1.9vw,1.75rem);line-height:1.24;letter-spacing:-.02em;font-weight:var(--weight-bold);color:var(--heading-color);margin:0 0 10px}
.cp .cta-copy p{margin:0;font-size:15px;line-height:1.65;color:var(--text-secondary)}
.cp .cta-copy .fine{margin-top:10px;font-size:12.5px;color:var(--text-muted)}
.cp .cta-actions{display:flex;flex-direction:column;align-items:center;gap:10px;flex-shrink:0}
.cp .cta-secondary{font-size:13.5px;font-weight:var(--weight-medium);color:var(--text-secondary);padding:4px 8px;border-radius:6px;transition:color .18s ease}
.cp .cta-secondary:hover{color:var(--heading-color)}

@media(max-width:960px){
  .cp .hero-shell{grid-template-columns:1fr;padding:32px 28px;gap:28px}
  .cp .hero-facts{padding-left:0;padding-top:24px;border-left:0;border-top:1px solid rgba(15,30,45,.08)}
  .cp .strengths-sec{grid-template-columns:1fr;gap:28px}
  .cp .work-band{padding:34px 28px}
  .cp .how,.cp .timeline{grid-template-columns:1fr;gap:26px}
  .cp .timeline::before{display:none}
  .cp .cta-banner{flex-direction:column;align-items:flex-start;padding:34px 28px}
  .cp .cta-actions{align-items:flex-start;width:100%}
}
@media(max-width:680px){
  .cp{padding:0 18px 64px}
  .cp .back{margin:20px 0 18px -10px}
  .cp .hero-shell{padding:24px 20px;border-radius:18px}
  .cp .brand-logo-img{height:36px}
  .cp h1{font-size:28px;line-height:1.15}
  .cp .lead{font-size:15px}
  .cp .btn-main{width:100%}
  .cp .strengths-sec,.cp .work-band,.cp .flow-sec,.cp .cta-banner{margin-top:52px}
  .cp .strengths,.cp .cap-row{grid-template-columns:1fr;gap:24px}
  .cp .work-band{padding:28px 20px;border-radius:18px}
  .cp .cta-banner{padding:28px 20px;border-radius:18px}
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
<div class="hero-shell">
<div class="hero-main">
<div class="hero-top">
${p.logo ? `<img class="brand-logo-img" src="${esc(p.logo)}" alt="${esc(p.name)}">` : `<div class="mono" aria-hidden="true">${esc(p.mark)}</div>`}
<span class="verified-mark">${ICON.shield} Patikrintas 2UNO partneris</span>
</div>
<div class="hero-kicker">${esc(p.tag)}</div>
<h1>${esc(p.name)}</h1>
<div class="rating-line"><span class="star" aria-hidden="true">★</span> <b>${ratingStr}</b> <span class="rating-sep">·</span> <span>${esc(reviewsLabel)}</span> <span class="rating-sep">·</span> <span>Pasirinko ${p.clients} ${ltPlural(p.clients, 'klientas', 'klientai', 'klientų')}</span></div>
<p class="lead">${esc(p.summary || p.desc)}</p>
<div class="hero-actions">
<a class="btn-main" href="/index.html#skaiciuokle">Gauti individualų pasiūlymą <span class="ar" aria-hidden="true">${ICON.arrow}</span></a>
<span class="hero-note">Sutartis pasirašoma kvalifikuotu el. parašu</span>
</div>
</div>

<aside class="hero-facts" aria-label="Pagrindinė informacija apie įmonę">
<h2 class="hf-title">Pagrindinė informacija</h2>
<dl class="hf-list">
${factRows.map(([k, v]) => `<div class="hf-row"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div>`).join('')}
</dl>
</aside>
</div>
</section>

<section class="strengths-sec">
<div>
<div class="eb">Stipriosios pusės</div>
<h2 class="t">Kuo išsiskiria ši įmonė</h2>
<p class="sec-sub">Pagrindinės priežastys, kodėl verslai renkasi šią apskaitos komandą kasdieniam darbui ir augimui.</p>
</div>
<ul class="strengths">${strengthsHtml}</ul>
</section>

<section class="work-band">
<div class="work-head">
<div class="eb">Darbo tvarka</div>
<h2 class="t">Kaip vyksta bendradarbiavimas</h2>
</div>
<div class="how">
<div>
<div class="how-ic" aria-hidden="true">${ICON.target}</div>
<h3>Kam tinka geriausiai</h3>
<p>${esc(ws.focus || p.desc)}</p>
</div>
<div>
<div class="how-ic" aria-hidden="true">${ICON.doc}</div>
<h3>Dokumentų perdavimas</h3>
<p>${esc(ws.documents || 'Dokumentai perduodami elektroniniu būdu pagal suderintą grafiką.')}</p>
</div>
<div>
<div class="how-ic" aria-hidden="true">${ICON.chat}</div>
<h3>Bendravimas ir palaikymas</h3>
<p>${esc(ws.communication || 'Tiesioginis ryšys su priskirtu buhalteriu darbo dienomis.')}</p>
</div>
</div>
<div class="cap-row">
<div>
<h4>Apskaitos programos</h4>
<div class="chips">${chips(software)}</div>
<p class="cap-note">Jei jau naudojate vieną iš šių programų ir klausimyne pasirinksite jos nekeisti, ši įmonė bus rodoma tarp jūsų pasiūlymų.</p>
</div>
${p.legalName || (Array.isArray(p.offices) && p.offices.length) ? `<div>
<h4>Paslaugų teikėjas ir padaliniai</h4>
<ul class="cap-meta">
${p.legalName ? `<li><strong>${esc(p.legalName)}</strong>${p.companyCode ? ` · į. k. ${esc(p.companyCode)}` : ''}${p.vatCode ? ` · PVM kodas ${esc(p.vatCode)}` : ''}</li>` : ''}
${p.address ? `<li>Buveinė: ${esc(p.address)}</li>` : ''}
${Array.isArray(p.offices) && p.offices.length ? `<li>Paslaugų centrai: ${esc(p.offices.join(' · '))}</li>` : ''}
</ul>
</div>` : `<div>
<h4>Aptarnaujamos teisinės formos</h4>
<div class="chips">${chips(legalForms)}</div>
</div>`}
</div>
</section>

<section class="flow-sec">
<div class="flow-head">
<div class="eb">Kaip pradėti</div>
<h2 class="t">Trys žingsniai iki sutarties</h2>
</div>
<div class="timeline">
<div class="tl-step">
<div class="tl-dot">01</div>
<h3>Užpildykite klausimyną</h3>
<p>Vieną kartą nurodote savo verslo poreikius, teisinę formą ir mėnesio apimtis.</p>
</div>
<div class="tl-step">
<div class="tl-dot">02</div>
<h3>Peržiūrėkite pasiūlymus</h3>
<p>Iškart matote šios ir kitų jūsų veiklai tinkamų įmonių sąlygas bei pasiūlymus.</p>
</div>
<div class="tl-step">
<div class="tl-dot">03</div>
<h3>Pasirašykite internetu</h3>
<p>Sutartį pasirašote kvalifikuotu el. parašu, o partneris susisiekia per 1 darbo dieną.</p>
</div>
</div>
<div class="trust-strip">
<div><span class="ti" aria-hidden="true">${ICON.shield}</span><span>Dirba pagal partnerystės sutartį su 2UNO</span></div>
<div><span class="ti" aria-hidden="true">${ICON.chat}</span><span>Atsako ir susisiekia per 1 darbo dieną</span></div>
<div><span class="ti" aria-hidden="true">${ICON.doc}</span><span>Sutartis pasirašoma kvalifikuotu el. parašu</span></div>
</div>
</section>

<section class="cta-banner">
<div class="cta-copy">
<div class="eb">Klausimynas verslui</div>
<h2>Sužinokite, ar ${esc(p.name)} tinka jūsų verslui</h2>
<p>Užpildykite vieną trumpą klausimyną – iškart matysite šios ir kitų jūsų veiklai tinkamų buhalterinių įmonių pasiūlymus.</p>
<p class="fine">Galutines bendradarbiavimo sąlygas patvirtina pati įmonė sutarties peržiūros etape.</p>
</div>
<div class="cta-actions">
<a class="btn-main" href="/index.html#skaiciuokle">Užpildyti klausimyną <span class="ar" aria-hidden="true">${ICON.arrow}</span></a>
<a class="cta-secondary" href="/imones.html">Peržiūrėti kitas įmones →</a>
</div>
</section>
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

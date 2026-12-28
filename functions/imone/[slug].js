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
  system: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M8.5 20h7M12 16.5V20"/></g></svg>',
  forms: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20h16M6 20V7l6-3 6 3v13M10 11h4M10 15h4"/></g></svg>',
  pin: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><path d="M12 21s-6.5-5.2-6.5-10.5a6.5 6.5 0 1 1 13 0C18.5 15.8 12 21 12 21z"/><circle cx="12" cy="10.5" r="2.2"/></g></svg>',
  globe: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65"><circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="4" ry="8.5"/><path d="M3.8 12h16.4"/></g></svg>',
  entity: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="7" width="16" height="12.5" rx="2"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7"/></g></svg>',
};

function renderPage(p, baseUrl) {
  const url = `${baseUrl}/imone/${p.slug}`;
  const hasRating = typeof p.rating === 'number' && Number(p.reviews) > 0;
  const hasClients = Number(p.clients) > 0;
  const ratingStr = hasRating ? p.rating.toFixed(1).replace('.', ',') : '';
  const features = Array.isArray(p.features) ? p.features : [];
  const highlights = Array.isArray(p.highlights) ? p.highlights : [];
  const allStrengths = [
    ...highlights.map((text) => ({ text, highlight: true })),
    ...features.map((text) => ({ text, highlight: false })),
  ];
  const software = Array.isArray(p.software) ? p.software : [];
  const legalForms = Array.isArray(p.legalForms) ? p.legalForms : ['UAB', 'MB'];
  const ws = p.workStyle || {};
  const reviewsLabel = hasRating ? `${p.reviews}${p.reviewsSource ? ` ${p.reviewsSource}` : ''} ${ltPlural(p.reviews, 'atsiliepimas', 'atsiliepimai', 'atsiliepimų')}` : '';

  const officeNames = Array.isArray(p.offices) && p.offices.length
    ? p.offices.map((o) => String(o).split('(')[0].trim()).filter(Boolean)
    : [];
  const languages = Array.isArray(p.languages) ? p.languages : [];
  const legalFormsList = legalForms.join(', ');

  const proofMetrics = [
    ...(p.experience ? [{ val: p.experience, lbl: 'apskaitos patirties' }] : []),
    ...(hasClients
      ? [{ val: `${p.clients}`, lbl: ltPlural(p.clients, 'klientas', 'klientai', 'klientų') }]
      : (p.totalClients ? [{ val: String(p.totalClients), lbl: 'aptarnaujamų klientų' }] : [])),
    { val: p.responseTime || 'Per 1 d. d.', lbl: 'reakcijos laikas' },
    ...(hasRating ? [{ val: `★ ${ratingStr}`, lbl: reviewsLabel, accent: true }] : []),
  ];

  const factRows = [
    [ICON.system, 'Apskaitos sistema', software.join(', ') || 'Lanksčiai'],
    [ICON.forms, 'Aptarnaujamos formos', legalFormsList],
    ...(officeNames.length ? [[ICON.pin, 'Paslaugų centrai', `${officeNames.join(', ')} · visoje Lietuvoje`]] : []),
    ...(languages.length ? [[ICON.globe, 'Aptarnavimo kalbos', languages.join(', ')]] : []),
    ...(p.legalName ? [[ICON.entity, 'Juridinis asmuo', `${p.legalName}${p.companyCode ? `, į. k. ${p.companyCode}` : ''}`]] : []),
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
<link rel="stylesheet" href="/assets/scroll-reveal.css?v=75">
<style>
*,*::before,*::after{box-sizing:border-box}
html,body{background-color:#f6f9fc !important;background-image:radial-gradient(ellipse 75% 55% at 12% 6%, rgba(11,37,105,0.05) 0%, transparent 64%), radial-gradient(ellipse 70% 55% at 88% 18%, rgba(56,179,179,0.085) 0%, transparent 66%), radial-gradient(ellipse 65% 50% at 16% 74%, rgba(56,179,179,0.055) 0%, transparent 66%), linear-gradient(135deg,#ffffff 0%,#f7fafd 52%,#eef7f8 100%) !important;background-repeat:no-repeat !important}
body{margin:0;color:var(--text-primary)}
a{color:inherit;text-decoration:none}

.cp{width:100%;max-width:var(--container-max);margin:0 auto;padding:0 var(--container-pad) 96px}
.cp svg{width:100%;height:100%;display:block}
.cp .back{display:inline-flex;align-items:center;gap:6px;margin:26px 0 20px -10px;padding:7px 10px;border-radius:var(--radius-btn);font-size:var(--text-ui);font-weight:var(--weight-medium);color:var(--text-secondary);transition:background-color .18s ease,color .18s ease}
.cp .back:hover{background:#edf3fa;color:var(--btn-bg)}

.cp .eb{display:block;font-size:var(--text-eyebrow);font-weight:var(--weight-bold);letter-spacing:var(--tracking-eyebrow);text-transform:uppercase;color:var(--text-eyebrow-color);margin:0 0 var(--eyebrow-gap)}
.cp h2.t{font-size:var(--text-h2);line-height:1.18;letter-spacing:-.024em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}

/* 1. Hero – reprezentatyvi B2B profilio kortelė su patikimumo rodikliais ir šonine faktų panele */
.cp .hero-shell{position:relative;background:#ffffff;border:1px solid rgba(15,30,45,.08);border-radius:26px;padding:42px 44px;box-shadow:0 2px 6px rgba(15,30,45,.03),0 22px 48px -28px rgba(15,30,45,.16);display:grid;grid-template-columns:minmax(0,1.42fr) minmax(320px,390px);gap:36px 44px;align-items:stretch}
.cp .hero-shell::before{content:"";position:absolute;top:0;left:36px;right:36px;height:1px;background:var(--silver-sheen);pointer-events:none}
.cp .hero-main{min-width:0;display:flex;flex-direction:column}
.cp .hero-top{display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap;margin-bottom:26px}
.cp .brand-logo-img{height:48px;width:auto;max-width:185px;object-fit:contain;display:block}
.cp .mono{width:54px;height:54px;flex-shrink:0;border-radius:14px;background:linear-gradient(145deg,#eff9f9 0%,#dff2f2 100%);border:1px solid rgba(56,179,179,.22);color:var(--brand-teal-text);display:grid;place-items:center;font-size:22px;font-weight:var(--weight-bold)}
.cp .verified-mark{display:inline-flex;align-items:center;gap:6px;padding:6px 12px;border-radius:999px;background:#f3fbfb;border:1px solid rgba(56,179,179,.22);font-size:12.5px;font-weight:var(--weight-semibold);color:var(--brand-teal-text)}
.cp .verified-mark svg{width:15px;height:15px;flex-shrink:0}
.cp .hero-kicker{font-size:12px;font-weight:var(--weight-bold);letter-spacing:.1em;text-transform:uppercase;color:var(--text-eyebrow-color);margin-bottom:8px}
.cp h1{font-size:clamp(2.125rem,3.2vw,2.75rem);line-height:1.08;letter-spacing:-.032em;font-weight:var(--weight-bold);margin:0;color:var(--heading-color)}
.cp .lead{margin:16px 0 0;font-size:16px;line-height:1.74;color:var(--text-secondary);max-width:60ch}

/* Patikimumo rodiklių juosta (be kainos) */
.cp .proof-bar{margin-top:26px;padding:18px 0;border-top:1px solid rgba(15,30,45,.075);border-bottom:1px solid rgba(15,30,45,.075);display:grid;grid-template-columns:repeat(auto-fit,minmax(120px,1fr));gap:16px 24px}
.cp .pf-item{min-width:0}
.cp .pf-val{font-size:20px;line-height:1.2;font-weight:var(--weight-bold);letter-spacing:-.02em;color:var(--heading-color);font-variant-numeric:tabular-nums}
.cp .pf-item.is-star .pf-val{color:#b87e14}
.cp .pf-lbl{margin-top:3px;font-size:12.5px;color:var(--text-muted);line-height:1.35}

.cp .hero-actions{margin-top:26px;display:flex;flex-wrap:wrap;align-items:center;gap:14px 20px}
.cp .btn-main{display:inline-flex;align-items:center;justify-content:center;gap:9px;height:48px;padding:0 26px;border-radius:12px;background:var(--btn-bg);border:1px solid var(--btn-bg);color:#ffffff;font-size:14.5px;font-weight:var(--weight-semibold);white-space:nowrap;box-shadow:0 12px 26px -14px rgba(20,46,82,.48);transition:background-color .2s ease,border-color .2s ease,transform .2s ease,box-shadow .2s ease}
.cp .btn-main:hover{background:var(--btn-bg-hover);border-color:var(--btn-bg-hover);color:#ffffff;transform:translateY(-1px);box-shadow:0 16px 30px -14px rgba(20,46,82,.56)}
.cp .btn-main .ar{width:17px;height:17px;transition:transform .2s ease}
.cp .btn-main:hover .ar{transform:translateX(2px)}
.cp .hero-note{font-size:13px;color:var(--text-muted)}

/* Dešinysis stulpelis – subtili, šviesiai tonuota architektūrinė faktų panelė */
.cp .hero-facts{background:linear-gradient(165deg,#f8fbfd 0%,#f2f7fa 100%);border:1px solid rgba(15,30,45,.07);border-radius:18px;padding:28px;display:flex;flex-direction:column;justify-content:center}
.cp .hf-title{font-size:11.5px;font-weight:var(--weight-bold);letter-spacing:.1em;text-transform:uppercase;color:var(--text-muted);margin:0 0 18px}
.cp .hf-list{margin:0;display:grid;gap:0}
.cp .hf-row{display:flex;align-items:flex-start;gap:13px;padding:13px 0;border-top:1px solid rgba(15,30,45,.065)}
.cp .hf-row:first-child{padding-top:0;border-top:0}
.cp .hf-row:last-child{padding-bottom:0}
.cp .hf-ic{width:32px;height:32px;flex-shrink:0;border-radius:9px;background:#ffffff;border:1px solid rgba(15,30,45,.075);color:var(--brand-teal-text);padding:7px;margin-top:1px;box-shadow:0 2px 6px -4px rgba(15,30,45,.12)}
.cp .hf-copy{min-width:0}
.cp .hf-row dt{margin:0;font-size:12px;font-weight:var(--weight-medium);color:var(--text-muted);line-height:1.35}
.cp .hf-row dd{margin:3px 0 0;font-size:14px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.45}

/* 2. Stipriosios pusės – pakeltos kortelės su išskirtiniu #01 akcentu */
.cp .strengths-sec{margin-top:84px;display:grid;grid-template-columns:360px minmax(0,1fr);gap:36px 56px;align-items:start}
.cp .sec-sub{margin:16px 0 0;font-size:15.5px;line-height:1.74;color:var(--text-secondary);max-width:34ch}
.cp .strengths{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px}
.cp .strengths li{position:relative;padding:26px 26px 28px;border-radius:18px;background:#ffffff;border:1px solid rgba(15,30,45,.075);box-shadow:0 6px 20px -14px rgba(15,30,45,.12);transition:transform .2s ease,box-shadow .2s ease,border-color .2s ease}
.cp .strengths li:hover{transform:translateY(-2px);border-color:rgba(56,179,179,.32);box-shadow:0 14px 30px -18px rgba(15,30,45,.18)}
.cp .strengths li.is-hi{background:linear-gradient(155deg,#ffffff 0%,#f0fafa 100%);border-color:rgba(56,179,179,.28)}
.cp .st-top{display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:14px}
.cp .st-num{display:inline-grid;place-items:center;width:30px;height:30px;border-radius:8px;background:#f2f6fa;font-size:12px;font-weight:var(--weight-bold);letter-spacing:.04em;color:var(--heading-color);font-variant-numeric:tabular-nums}
.cp .strengths li.is-hi .st-num{background:var(--brand-teal-soft);color:var(--brand-teal-text)}
.cp .st-badge{font-size:11.5px;font-weight:var(--weight-semibold);color:var(--brand-teal-text);background:rgba(255,255,255,.9);border:1px solid rgba(56,179,179,.25);padding:3px 10px;border-radius:999px}
.cp .strengths li p{margin:0;font-size:15.5px;line-height:1.62;font-weight:var(--weight-semibold);color:var(--text-primary);letter-spacing:-.006em}

/* 3. Darbo tvarka – baltos kortelės švelniame fone + švari rekvizitų juosta */
.cp .work-band{margin-top:88px;padding:48px;border-radius:26px;background:linear-gradient(160deg,rgba(255,255,255,.78) 0%,rgba(239,246,251,.85) 100%);border:1px solid rgba(15,30,45,.07);box-shadow:inset 0 1px 0 rgba(255,255,255,.95)}
.cp .work-head{max-width:58ch;margin-bottom:32px}
.cp .how{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:20px}
.cp .how > div{min-width:0;background:#ffffff;border:1px solid rgba(15,30,45,.065);border-radius:18px;padding:26px;box-shadow:0 6px 18px -14px rgba(15,30,45,.1)}
.cp .how-ic{width:40px;height:40px;border-radius:11px;background:#f1f9f9;border:1px solid rgba(56,179,179,.2);color:var(--brand-teal-text);padding:9px;margin-bottom:18px}
.cp .how h3{font-size:16px;font-weight:var(--weight-bold);margin:0 0 10px;color:var(--heading-color);line-height:1.35}
.cp .how p{margin:0;font-size:14.5px;line-height:1.7;color:var(--text-secondary)}

.cp .cap-row{margin-top:24px;padding:26px 28px;border-radius:18px;background:#ffffff;border:1px solid rgba(15,30,45,.065);display:grid;grid-template-columns:1fr 1fr;gap:24px 48px;align-items:start}
.cp .cap-row h4{font-size:11.5px;text-transform:uppercase;letter-spacing:.1em;margin:0 0 12px;color:var(--text-muted);font-weight:var(--weight-bold)}
.cp .chips{display:flex;flex-wrap:wrap;gap:8px}
.cp .chip{display:inline-flex;align-items:center;padding:6px 13px;border-radius:8px;background:#f4f8fc;border:1px solid rgba(15,30,45,.08);font-size:13.5px;font-weight:var(--weight-semibold);color:var(--heading-color);line-height:1.25}
.cp .cap-note{margin:12px 0 0;font-size:13.5px;color:var(--text-muted);line-height:1.62;max-width:48ch}
.cp .cap-meta{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:14px;line-height:1.55;color:var(--text-secondary)}
.cp .cap-meta strong{color:var(--heading-color);font-weight:var(--weight-semibold)}

/* 4. Bendradarbiavimo eiga – sujungta horizontali linija */
.cp .flow-sec{margin-top:88px}
.cp .flow-head{margin-bottom:44px}
.cp .timeline{position:relative;display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:40px}
.cp .timeline::before{content:"";position:absolute;top:22px;left:22px;right:calc(33.333% - 20px);height:1px;background:linear-gradient(90deg,rgba(56,179,179,.5) 0%,rgba(20,46,82,.14) 100%);pointer-events:none}
.cp .tl-step{position:relative;z-index:1;min-width:0}
.cp .tl-dot{width:44px;height:44px;border-radius:50%;background:#ffffff;border:1px solid rgba(20,46,82,.15);box-shadow:0 6px 16px -8px rgba(20,46,82,.2);display:grid;place-items:center;font-size:13px;font-weight:var(--weight-bold);color:var(--heading-color);font-variant-numeric:tabular-nums;margin-bottom:20px}
.cp .tl-step:first-child .tl-dot{background:#f1fafa;border-color:rgba(56,179,179,.5);color:var(--brand-teal-text)}
.cp .tl-step h3{font-size:16.5px;font-weight:var(--weight-bold);color:var(--heading-color);margin:0 0 10px;line-height:1.35}
.cp .tl-step p{margin:0;font-size:15px;line-height:1.72;color:var(--text-secondary)}

.cp .trust-strip{margin-top:44px;padding-top:26px;border-top:1px solid #e7eef6;display:flex;flex-wrap:wrap;gap:16px 40px}
.cp .trust-strip > div{display:inline-flex;align-items:center;gap:10px;font-size:14px;color:var(--text-secondary)}
.cp .trust-strip .ti{width:17px;height:17px;flex-shrink:0;color:var(--brand-teal-text)}

/* 5. Išraiškingas tamsiai mėlynas 2UNO apatinis CTA blokas */
.cp .cta-banner{position:relative;overflow:hidden;margin-top:88px;padding:48px 52px;border-radius:24px;background:radial-gradient(ellipse 60% 100% at 92% 15%, rgba(56,179,179,.22) 0%, transparent 65%), linear-gradient(135deg,#0f2447 0%,#163561 100%);color:#ffffff;box-shadow:0 24px 52px -28px rgba(11,37,105,.52);display:flex;align-items:center;justify-content:space-between;gap:36px}
.cp .cta-copy{max-width:54ch;position:relative;z-index:1}
.cp .cta-copy .eb{color:#7ee0e0;margin-bottom:10px}
.cp .cta-copy h2{font-size:clamp(1.45rem,2vw,1.875rem);line-height:1.22;letter-spacing:-.022em;font-weight:var(--weight-bold);color:#ffffff;margin:0 0 10px}
.cp .cta-copy p{margin:0;font-size:15px;line-height:1.68;color:rgba(232,240,250,.86)}
.cp .cta-copy .fine{margin-top:10px;font-size:12.5px;color:rgba(210,224,242,.66)}
.cp .cta-actions{position:relative;z-index:1;display:flex;flex-direction:column;align-items:center;gap:12px;flex-shrink:0}
.cp .cta-banner .btn-main{background:#38b3b3;border-color:#38b3b3;color:#0b213f;box-shadow:0 12px 28px -12px rgba(56,179,179,.55)}
.cp .cta-banner .btn-main:hover{background:#49c4c4;border-color:#49c4c4;color:#0b213f}
.cp .cta-secondary{font-size:13.5px;font-weight:var(--weight-medium);color:rgba(232,240,250,.82);padding:4px 8px;border-radius:6px;transition:color .18s ease}
.cp .cta-secondary:hover{color:#ffffff}

@media(max-width:960px){
  .cp .hero-shell{grid-template-columns:1fr;padding:32px 28px;gap:28px}
  .cp .strengths-sec{grid-template-columns:1fr;gap:28px}
  .cp .work-band{padding:32px 24px}
  .cp .how,.cp .timeline{grid-template-columns:1fr;gap:18px}
  .cp .timeline::before{display:none}
  .cp .cta-banner{flex-direction:column;align-items:flex-start;padding:36px 28px}
  .cp .cta-actions{align-items:flex-start;width:100%}
}
@media(max-width:680px){
  .cp{padding:0 18px 64px}
  .cp .back{margin:20px 0 18px -10px}
  .cp .hero-shell{padding:24px 20px;border-radius:18px}
  .cp .brand-logo-img{height:38px}
  .cp h1{font-size:28px;line-height:1.15}
  .cp .lead{font-size:15px}
  .cp .proof-bar{grid-template-columns:repeat(2,minmax(0,1fr));gap:14px 18px}
  .cp .hero-facts{padding:22px 20px}
  .cp .btn-main{width:100%}
  .cp .strengths-sec,.cp .work-band,.cp .flow-sec,.cp .cta-banner{margin-top:52px}
  .cp .strengths,.cp .cap-row{grid-template-columns:1fr;gap:16px}
  .cp .work-band{padding:24px 18px;border-radius:18px}
  .cp .cap-row{padding:22px 20px}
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
<p class="lead">${esc(p.summary || p.desc)}</p>
<div class="proof-bar" aria-label="Patikimumo rodikliai">
${proofMetrics.map((m) => `<div class="pf-item${m.accent ? ' is-star' : ''}"><div class="pf-val">${esc(m.val)}</div><div class="pf-lbl">${esc(m.lbl)}</div></div>`).join('')}
</div>
<div class="hero-actions">
<a class="btn-main" href="/index.html?partneris=${encodeURIComponent(p.slug)}#skaiciuokle">Gauti „${esc(p.name)}“ pasiūlymą <span class="ar" aria-hidden="true">${ICON.arrow}</span></a>
<span class="hero-note">Sutartis pasirašoma kvalifikuotu el. parašu</span>
</div>
</div>

<aside class="hero-facts" aria-label="Pagrindinė informacija apie įmonę">
<h2 class="hf-title">Pagrindinė informacija</h2>
<dl class="hf-list">
${factRows.map(([ic, k, v]) => `<div class="hf-row"><span class="hf-ic" aria-hidden="true">${ic}</span><div class="hf-copy"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div></div>`).join('')}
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
<a class="btn-main" href="/index.html?partneris=${encodeURIComponent(p.slug)}#skaiciuokle">Gauti „${esc(p.name)}“ pasiūlymą <span class="ar" aria-hidden="true">${ICON.arrow}</span></a>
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
<li><a href="tel:+37063056950">+370 630 56950</a></li>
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
  ...(hasRating ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: String(p.rating), reviewCount: String(p.reviews) } } : {}),
})}
</script>
<link rel="stylesheet" href="/assets/cookie-consent.css">
<script src="/assets/scroll-reveal.js?v=75" defer></script>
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

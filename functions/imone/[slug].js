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
<meta name="theme-color" content="#F9FBFF">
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
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap">
<link rel="stylesheet" href="/assets/styles.css">
<link rel="stylesheet" href="/assets/cookie-consent.css">
<link rel="stylesheet" href="/assets/framer-theme.css?v=3">
<link rel="stylesheet" href="/assets/amie-light.css?v=2">
</head>
<body>
<header>
  <a class="logo brand-logo" href="/index.html" aria-label="2UNO pradžia"><img src="/assets/2uno-logo.png" alt="2UNO.lt"></a>
  <nav>
    <a href="/kaip-tai-veikia.html">Kaip veikia</a>
    <a class="current" href="/imones.html">Įmonės</a>
    <a href="/index.html#duk">DUK</a>
    <a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
  </nav>
  <a class="navcta" href="/index.html#skaiciuokle">Rasti buhalterį</a>
  <details class="nav-mobile">
    <summary class="nav-toggle" aria-label="Meniu"><span aria-hidden="true"></span></summary>
    <div class="nav-mobile-panel" aria-label="Navigacija">
      <a href="/kaip-tai-veikia.html">Kaip veikia</a>
      <a class="current" href="/imones.html">Įmonės</a>
      <a href="/index.html#duk">DUK</a>
      <a class="partner-link" href="/buhalteriams.html">Buhalteriams</a>
    </div>
  </details>
</header>

<main class="cp">
  <div class="mk-cp-hero">
  <div class="mk-inner">
  <a class="back" href="/imones.html">← Visos buhalterinės įmonės</a>

  <section class="hero">
    <div class="hero-shell">
      <div class="hero-main">
        <div class="hero-top">
          ${p.logo ? `<img class="brand-logo-img" src="${esc(p.logo)}" alt="${esc(p.name)}">` : `<div class="mono" aria-hidden="true">${esc(p.mark)}</div>`}
        </div>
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
        <div class="hf-title">Pagrindinė informacija</div>
        <dl class="hf-list">
          ${factRows.map(([ic, k, v]) => `<div class="hf-row"><span class="hf-ic" aria-hidden="true">${ic}</span><div class="hf-copy"><dt>${esc(k)}</dt><dd>${esc(v)}</dd></div></div>`).join('')}
        </dl>
      </aside>
    </div>
  </section>
  </div>
  </div>

  <div class="mk-band mk-band-white mk-cp-band">
  <div class="mk-inner">
  <section class="strengths-sec">
    <div>
      <h2>Kuo išsiskiria ši įmonė</h2>
      <p class="sec-sub">Pagrindinės priežastys, kodėl verslai renkasi šią apskaitos komandą kasdieniam darbui ir augimui.</p>
    </div>
    <ul class="strengths">${strengthsHtml}</ul>
  </section>
  </div>
  </div>

  <div class="mk-band mk-band-soft mk-cp-band">
  <div class="mk-inner">
  <section class="work-band">
    <div class="work-head">
      <h2>Kaip vyksta bendradarbiavimas</h2>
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
  </div>
  </div>

  <div class="mk-band mk-band-white mk-cp-band">
  <div class="mk-inner">
  <section class="flow-sec">
    <div class="flow-head">
      <h2>Trys žingsniai iki sutarties</h2>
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
  </div>
  </div>

  <div class="mk-closing-band">
  <section class="closing cta-banner">
    <div class="cta-copy">
      <h2>Sužinokite, ar ${esc(p.name)} tinka jūsų verslui</h2>
      <p>Užpildykite vieną trumpą klausimyną – iškart matysite šios ir kitų jūsų veiklai tinkamų buhalterinių įmonių pasiūlymus.</p>
      <p class="fine">Galutines bendradarbiavimo sąlygas patvirtina pati įmonė sutarties peržiūros etape.</p>
    </div>
    <div class="cta-actions">
      <a class="btn-main" href="/index.html?partneris=${encodeURIComponent(p.slug)}#skaiciuokle">Gauti „${esc(p.name)}“ pasiūlymą <span class="ar" aria-hidden="true">${ICON.arrow}</span></a>
      <a class="cta-secondary" href="/imones.html">Peržiūrėti kitas įmones →</a>
    </div>
  </section>
  </div>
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
      <div class="footer-social" aria-label="Socialiniai tinklai"></div>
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
<script src="/assets/scroll-reveal.js?v=78" defer></script>
<script src="/assets/amie-motion.js?v=1" defer></script>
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

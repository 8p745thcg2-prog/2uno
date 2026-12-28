(async () => {
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  let providers = [];
  try {
    const res = await fetch('data/providers.json');
    providers = await res.json();
  } catch (e) {
    document.getElementById('companies').innerHTML = '<p>Įmonių sąrašo nepavyko įkelti. Pabandykite perkrauti puslapį.</p>';
    return;
  }

  const jump = document.getElementById('jumplist');
  const list = document.getElementById('companies');

  jump.innerHTML = providers.map((p) => `<a href="#imone-${esc(p.slug)}">${esc(p.name)}</a>`).join('');

  const ltPlural = (n, one, few, many) => {
    const abs = Math.abs(Number(n)) % 100;
    const last = abs % 10;
    if (abs >= 11 && abs <= 19) return many;
    if (last === 1) return one;
    if (last >= 2 && last <= 9) return few;
    return many;
  };

  list.innerHTML = providers.map((p) => {
    const hasRating = typeof p.rating === 'number' && Number(p.reviews) > 0;
    const hasClients = Number(p.clients) > 0;
    const strong = p.features.slice(0, 3).map((f, i) => `<li><span class="ic-num">0${i + 1}</span><span>${esc(f)}</span></li>`).join('');
    const softwareStr = Array.isArray(p.software) && p.software.length ? p.software.join(', ') : '—';
    const annual = p.pricing && p.pricing.annual && p.pricing.annual.included
      ? 'Įskaičiuotos'
      : (p.pricing && p.pricing.annual && p.pricing.annual.mode === 'monthly_avg' ? `nuo ${p.pricing.annual.min || 150} €` : 'Atskirai');
    const price = p.pricing ? `nuo ${p.pricing.base} € / mėn.` : '—';
    const ratingParts = [];
    if (hasRating) ratingParts.push(`<span class="ic-star" aria-hidden="true">★</span> <b>${p.rating.toFixed(1).replace('.', ',')}</b> · ${p.reviews}${p.reviewsSource ? ` ${esc(p.reviewsSource)}` : ''} ${ltPlural(p.reviews, 'atsiliepimas', 'atsiliepimai', 'atsiliepimų')}`);
    if (hasClients) ratingParts.push(`Pasirinko ${p.clients} ${ltPlural(p.clients, 'klientas', 'klientai', 'klientų')}`);
    else if (p.totalClients) ratingParts.push(`Aptarnauja ${esc(p.totalClients)} klientų`);
    const ratingHtml = ratingParts.length ? `<div class="ic-rating">${ratingParts.join(' · ')}</div>` : '';
    const markHtml = p.logo
      ? `<div class="ic-mono has-logo"><img src="${esc(p.logo)}" alt="${esc(p.name)}"></div>`
      : `<div class="ic-mono">${esc(p.mark)}</div>`;
    return `<article class="company ic" id="imone-${esc(p.slug)}">
<header class="ic-head">${markHtml}<div class="ic-ht"><h2>${esc(p.name)}</h2><span class="ic-tag">${esc(p.tag)}</span></div></header>
${ratingHtml}
<p class="ic-desc">${esc(p.desc)}</p>
<div class="ic-strong"><div class="ic-ey">Pagrindiniai privalumai</div><ol>${strong}</ol></div>
<dl class="ic-dl"><div><dt>Kaina</dt><dd>${esc(price)}</dd></div><div><dt>Apskaitos programos</dt><dd>${esc(softwareStr)}</dd></div><div><dt>Metinės deklaracijos</dt><dd>${annual}</dd></div></dl>
<div class="company-actions"><a class="btn" href="index.html?partneris=${encodeURIComponent(p.slug)}#skaiciuokle">Gauti orientacinę kainą</a><a class="btn light" href="imone/${esc(p.slug)}">Plačiau apie šią įmonę →</a></div>
</article>`;
  }).join('');

  const ld = document.createElement('script');
  ld.type = 'application/ld+json';
  ld.textContent = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'Buhalterinės įmonės 2uno platformoje',
    itemListElement: providers.map((p, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'AccountingService',
        name: p.name,
        description: p.desc,
        areaServed: 'LT',
        ...(typeof p.rating === 'number' && Number(p.reviews) > 0
          ? { aggregateRating: { '@type': 'AggregateRating', ratingValue: String(p.rating), reviewCount: String(p.reviews) } }
          : {}),
      },
    })),
  });
  document.body.appendChild(ld);
})();

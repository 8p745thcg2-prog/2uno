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
    const softwareStr = Array.isArray(p.software) && p.software.length ? p.software.slice(0, 2).join(' · ') : '—';
    const responseStr = p.responseTime || 'Per 1 d. d.';
    const metaItems = [];
    if (hasRating) metaItems.push(`<span class="ic-star" aria-hidden="true">★</span> <b>${p.rating.toFixed(1).replace('.', ',')}</b> (${p.reviews})`);
    if (hasClients) metaItems.push(`${p.clients} kl.`);
    else if (p.totalClients) metaItems.push(`${esc(p.totalClients)} kl.`);
    metaItems.push(esc(softwareStr));
    metaItems.push(esc(responseStr));
    const shieldSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.3l5.8 2.3v4.5c0 3.7-2.5 6.5-5.8 7.8-3.3-1.3-5.8-4.1-5.8-7.8V4.6L10 2.3z"/><path d="M7.4 10l1.8 1.8 3.6-3.6"/></svg>';
    const sparkSvg = '<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 2.5l1.9 4.6 4.6 1.9-4.6 1.9-1.9 4.6-1.9-4.6-4.6-1.9 4.6-1.9L10 2.5z"/></svg>';
    const badgeHtml = p.legalName
      ? `<span class="p-badge is-verified">${shieldSvg}Patikrintas partneris</span>`
      : `<span class="p-badge">${sparkSvg}Atrinktas partneris</span>`;
    const ratePill = hasRating
      ? `<span class="p-rate-pill"><span class="star" aria-hidden="true">★</span> ${p.rating.toFixed(1).replace('.', ',')}</span>`
      : (Array.isArray(p.offices) && p.offices.length ? `<span class="p-rate-pill">${p.offices.length} miestai</span>` : '<span class="p-rate-pill">2UNO</span>');
    const markHtml = p.logo
      ? `<div class="ic-mono has-logo"><img src="${esc(p.logo)}" alt="${esc(p.name)}"></div>`
      : `<div class="ic-mono">${esc(p.mark)}</div>`;
    const bullets = p.features.slice(0, 3).map((f) => `<li>${esc(f)}</li>`).join('');
    return `<article class="company ic lx-ic" id="imone-${esc(p.slug)}">
<div class="p-topline">${badgeHtml}${ratePill}</div>
<div class="ic-head">${markHtml}<div class="ic-ht"><h2>${esc(p.name)}</h2><span class="ic-tag">${esc(p.tag)}</span></div></div>
<div class="lx-ic-meta">${metaItems.join(' <span>·</span> ')}</div>
<p class="ic-desc">${esc(p.cardSummary || p.desc)}</p>
<ul class="lx-ic-list">${bullets}</ul>
<div class="company-actions"><a class="btn" href="imone/${esc(p.slug)}">Apie įmonę →</a><a class="btn light" href="index.html?partneris=${encodeURIComponent(p.slug)}#skaiciuokle">Skaičiuoti kainą</a></div>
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

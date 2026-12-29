/* 2UNO.lt — Living Daylight Parallax & Card Specular Light Catch (CSP-safe) */
(() => {
  const reduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mount mid-page living daylight aura behind content
  if (!document.querySelector('.glow-aura-mid')) {
    const mid = document.createElement('div');
    mid.className = 'glow-aura-mid';
    mid.setAttribute('aria-hidden', 'true');
    const stage = document.querySelector('.cursor-sky-stage');
    if (stage) {
      stage.appendChild(mid);
    } else {
      document.body.prepend(mid);
    }
  }

  // 2. Smooth scroll parallax for mid-page aura (pure GPU translate3d)
  const midAura = document.querySelector('.glow-aura-mid');
  if (midAura && !reduced) {
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        const y = window.scrollY || 0;
        const shift = Math.sin(y * 0.0014) * 28;
        midAura.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
        ticking = false;
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }

  // 3. Subtle moving specular light reflection on hovered cards (delegated for dynamic #cards)
  if (!reduced) {
    document.addEventListener('pointermove', (e) => {
      const card = e.target && e.target.closest ? e.target.closest('.provider, .company.ic') : null;
      if (!card) return;
      const r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      card.style.setProperty('--glx', `${x.toFixed(1)}%`);
      card.style.setProperty('--gly', `${y.toFixed(1)}%`);
    }, { passive: true });
  }

  // 4. Ensure .steps and .k-tw receive .is-inview cleanly on scroll so progress bar, signature & checks animate alive
  const watchTargets = document.querySelectorAll('.steps, .k-tw');
  if (watchTargets.length && 'IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((en) => {
        if (en.isIntersecting) {
          en.target.classList.add('is-inview');
          io.unobserve(en.target);
        }
      });
    }, { threshold: 0.18 });
    watchTargets.forEach((el) => io.observe(el));
  } else {
    watchTargets.forEach((el) => el.classList.add('is-inview'));
  }
})();

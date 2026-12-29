/* 2UNO Atelier – Bespoke Editorial Motion Engine
 * - Subtle reading-progress hairline along the top header
 * - Staggered curtain reveals for sections and folios (IntersectionObserver)
 * - Precision horizontal hairline draw animations
 * - Whisper-soft warm ambient lamp following pointer on desktop
 * - Respects prefers-reduced-motion and never blocks initial visibility
 */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var root = document.documentElement;

  /* 1. Scroll progress hairline & header scrolled state */
  var header = document.querySelector('header');
  var rafId = 0;

  function updateScroll() {
    rafId = 0;
    var y = window.scrollY || window.pageYOffset || 0;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));
    root.style.setProperty('--at-progress', p.toFixed(4));
    if (header) header.classList.toggle('at-scrolled', y > 18);
  }

  function onScroll() {
    if (!rafId) rafId = window.requestAnimationFrame(updateScroll);
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll, { passive: true });
  updateScroll();

  /* 2. Close mobile nav menu cleanly when clicking a link */
  var mobileNav = document.querySelector('.nav-mobile');
  if (mobileNav) {
    mobileNav.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { mobileNav.removeAttribute('open'); });
    });
    document.addEventListener('click', function (e) {
      if (mobileNav.hasAttribute('open') && !mobileNav.contains(e.target)) {
        mobileNav.removeAttribute('open');
      }
    });
  }

  /* 3. Reveal animations (progressive enhancement) */
  if (prefersReduced || !('IntersectionObserver' in window)) return;

  var targets = document.querySelectorAll(
    '.intro-stage, .workspace, .logo-marquee, #kaip .step, .bento-card, .xcmp .k-tw, .faq-layout, .closing, ' +
    '.cp .hero-shell, .cp .strengths li, .cp .work-band, .cp .tl-step, .cp .trust-strip, .cp .cta-banner, ' +
    '.page-hero, .companies .company, .xuc .c, .pm-row, .pm-col, .authshell, .accountgrid, .card, section.block'
  );

  var seen = new WeakSet();
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var el = entry.target;
      el.classList.add('at-in');
      io.unobserve(el);
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });

  var vh = window.innerHeight || 900;
  targets.forEach(function (el, idx) {
    if (seen.has(el)) return;
    seen.add(el);
    var rect = el.getBoundingClientRect();
    // Above-the-fold elements animate immediately without waiting for scroll
    if (rect.top < vh * 0.92) {
      el.classList.add('at-anim', 'at-in');
    } else {
      el.style.setProperty('--at-delay', Math.min(idx % 4, 3) * 55 + 'ms');
      el.classList.add('at-anim');
      io.observe(el);
    }
  });

  /* 4. Whisper-soft desktop ambient lamp following pointer (cotton-paper warmth) */
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (!canHover) return;

  var lamp = document.createElement('div');
  lamp.className = 'at-lamp';
  lamp.setAttribute('aria-hidden', 'true');
  document.body.prepend(lamp);

  var lx = window.innerWidth * 0.6;
  var ly = window.innerHeight * 0.25;
  var tx = lx;
  var ty = ly;
  var lampRaf = 0;

  function stepLamp() {
    lx += (tx - lx) * 0.09;
    ly += (ty - ly) * 0.09;
    lamp.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
    if (Math.abs(tx - lx) > 0.4 || Math.abs(ty - ly) > 0.4) {
      lampRaf = window.requestAnimationFrame(stepLamp);
    } else {
      lampRaf = 0;
    }
  }

  window.addEventListener('pointermove', function (e) {
    tx = e.clientX;
    ty = e.clientY;
    lamp.classList.add('is-on');
    if (!lampRaf) lampRaf = window.requestAnimationFrame(stepLamp);
  }, { passive: true });
})();

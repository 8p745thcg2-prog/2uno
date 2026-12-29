/* 2UNO Alive — Fluid Living Motion Engine
 * - Living scroll-reactive silk mesh backdrop (.at-mesh)
 * - Smooth 120fps cursor refraction lamp (.at-lamp) & card spotlight glow
 * - Subtle interactive 3D tilt on partner/company folios (desktop hover)
 * - Staggered scroll reveals + live metric count-up animations
 * - Reading progress hairline along opaque top bar
 * - Respects prefers-reduced-motion
 */
(function () {
  'use strict';

  var prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var canHover = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  var root = document.documentElement;
  var header = document.querySelector('header');

  /* 1. Inject living silk mesh stage behind page content */
  if (document.body && !document.querySelector('.at-mesh')) {
    var mesh = document.createElement('div');
    mesh.className = 'at-mesh';
    mesh.setAttribute('aria-hidden', 'true');
    mesh.innerHTML =
      '<div class="at-orb at-orb-1"></div>' +
      '<div class="at-orb at-orb-2"></div>' +
      '<div class="at-orb at-orb-3"></div>';
    document.body.prepend(mesh);
  }

  /* 2. Scroll progress & smooth OpenAI-style scroll-linked atmosphere shift */
  var scrollRaf = 0;
  function updateScroll() {
    scrollRaf = 0;
    var y = window.scrollY || window.pageYOffset || 0;
    var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    var p = Math.min(1, Math.max(0, y / max));
    root.style.setProperty('--at-progress', p.toFixed(4));
    root.style.setProperty('--at-scroll-y', Math.min(y, 2400).toFixed(1) + 'px');
    root.style.setProperty('--at-scroll-p', p.toFixed(4));
    root.style.setProperty('--at-hue', (p * 18).toFixed(1) + 'deg');
    if (header) header.classList.toggle('at-scrolled', y > 14);
  }
  window.addEventListener('scroll', function () {
    if (!scrollRaf) scrollRaf = window.requestAnimationFrame(updateScroll);
  }, { passive: true });
  window.addEventListener('resize', updateScroll, { passive: true });
  updateScroll();

  /* 3. Mobile menu cleanup */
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

  if (prefersReduced) return;

  /* 4. Staggered reveal animations */
  if ('IntersectionObserver' in window) {
    var targets = document.querySelectorAll(
      '.intro-stage, .workspace, .logo-marquee, #kaip .step, .bento-card, .xcmp .k-tw, .faq-layout, .closing, ' +
      '.cp .hero-shell, .cp .strengths li, .cp .work-band, .cp .tl-step, .cp .trust-strip, .cp .cta-banner, ' +
      '.page-hero, .companies .company, .xuc .c, .pm-row, .pm-col, .authshell, .accountgrid, .card, section.block'
    );
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('at-in');
        io.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -4% 0px', threshold: 0.04 });

    var vh = window.innerHeight || 900;
    targets.forEach(function (el, idx) {
      var rect = el.getBoundingClientRect();
      if (rect.top < vh * 0.94) {
        el.classList.add('at-anim', 'at-in');
      } else {
        el.style.setProperty('--at-delay', Math.min(idx % 4, 3) * 65 + 'ms');
        el.classList.add('at-anim');
        io.observe(el);
      }
    });
  }

  /* 5. Live smooth cursor refraction lamp (desktop) */
  if (canHover) {
    var lamp = document.createElement('div');
    lamp.className = 'at-lamp';
    lamp.setAttribute('aria-hidden', 'true');
    document.body.prepend(lamp);

    var lx = window.innerWidth * 0.62;
    var ly = window.innerHeight * 0.28;
    var tx = lx;
    var ty = ly;
    var lampRaf = 0;

    function tickLamp() {
      lx += (tx - lx) * 0.11;
      ly += (ty - ly) * 0.11;
      lamp.style.transform = 'translate3d(' + lx.toFixed(1) + 'px,' + ly.toFixed(1) + 'px,0)';
      if (Math.abs(tx - lx) > 0.35 || Math.abs(ty - ly) > 0.35) {
        lampRaf = window.requestAnimationFrame(tickLamp);
      } else {
        lampRaf = 0;
      }
    }

    window.addEventListener('pointermove', function (e) {
      tx = e.clientX;
      ty = e.clientY;
      lamp.classList.add('is-on');
      if (!lampRaf) lampRaf = window.requestAnimationFrame(tickLamp);
    }, { passive: true });

    /* Subtle tactile spotlight + micro-tilt on cards */
    document.addEventListener('pointermove', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.provider, .company.ic, .cp .strengths li, .cp .tl-step, .bento-card') : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      var x = e.clientX - r.left;
      var y = e.clientY - r.top;
      card.style.setProperty('--mx', x.toFixed(1) + 'px');
      card.style.setProperty('--my', y.toFixed(1) + 'px');
      var rx = ((y / Math.max(1, r.height)) - 0.5) * -3.2;
      var ry = ((x / Math.max(1, r.width)) - 0.5) * 3.2;
      card.style.setProperty('--rx', rx.toFixed(2) + 'deg');
      card.style.setProperty('--ry', ry.toFixed(2) + 'deg');
    }, { passive: true });

    document.addEventListener('pointerout', function (e) {
      var card = e.target && e.target.closest ? e.target.closest('.provider, .company.ic, .cp .strengths li, .cp .tl-step, .bento-card') : null;
      if (card && !card.contains(e.relatedTarget)) {
        card.style.setProperty('--rx', '0deg');
        card.style.setProperty('--ry', '0deg');
      }
    }, { passive: true });
  }
})();

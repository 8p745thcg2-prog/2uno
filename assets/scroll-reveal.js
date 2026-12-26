/* ==========================================================================
   2UNO.lt – Luminous Frosted Crystal interaktyvių efektų modulis
   1. Dviejų sluoksnių melsvas pelės švytėjimas (.cursor-sky-halo + .cursor-sky-core)
      su 3 kvėpuojančiomis fono šviesos sferomis ir švelniu slinkimo paralaksu
   2. Stiklo kapsulės meniu + slenkant levituojanti kapsulė (.nav-glider) + progreso spindulys
   3. Artumo prizminis stiklo briaunos švytėjimas (.glass-reactive, .is-near, .has-spotlight)
      ir švelnus 3D kortelių pasvirimas (±3.8deg)
   4. Subtilus magnetinis pagrindinių mygtukų traukos efektas
   5. Pakopinė (staggered cascade) elementų atsiradimo animacija slenkant žemyn
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Dviejų sluoksnių melsvas švytėjimas + fono šviesos sferos + paralaksas */
  function initCursorSkyHalo() {
    if (!document.body || document.querySelector('.cursor-sky-stage')) return;
    var stage = document.createElement('div');
    stage.className = 'cursor-sky-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML =
      '<div class="ambient-soft-top"></div>' +
      '<div class="sky-pool pool-a"></div>' +
      '<div class="sky-pool pool-b"></div>' +
      '<div class="sky-pool pool-c"></div>' +
      '<div class="cursor-sky-halo" id="cursor-sky-halo"></div>' +
      '<div class="cursor-sky-core" id="cursor-sky-core"></div>';
    document.body.prepend(stage);

    var halo = document.getElementById('cursor-sky-halo');
    var core = document.getElementById('cursor-sky-core');
    if (!halo || !core) return;

    var startX = Math.round(window.innerWidth * 0.64);
    var startY = Math.round(window.innerHeight * 0.34);
    halo.style.transform = 'translate3d(' + startX + 'px, ' + startY + 'px, 0)';
    core.style.transform = 'translate3d(' + startX + 'px, ' + startY + 'px, 0)';

    if (reduceMotion) return;

    var targetX = startX;
    var targetY = startY;
    var haloX = startX;
    var haloY = startY;
    var coreX = startX;
    var coreY = startY;
    var rafId = 0;

    function tickGlow() {
      haloX += (targetX - haloX) * 0.11;
      haloY += (targetY - haloY) * 0.11;
      coreX += (targetX - coreX) * 0.24;
      coreY += (targetY - coreY) * 0.24;

      halo.style.transform = 'translate3d(' + Math.round(haloX) + 'px, ' + Math.round(haloY) + 'px, 0)';
      core.style.transform = 'translate3d(' + Math.round(coreX) + 'px, ' + Math.round(coreY) + 'px, 0)';

      if (
        Math.abs(targetX - haloX) > 0.5 ||
        Math.abs(targetY - haloY) > 0.5 ||
        Math.abs(targetX - coreX) > 0.5 ||
        Math.abs(targetY - coreY) > 0.5
      ) {
        rafId = requestAnimationFrame(tickGlow);
      } else {
        rafId = 0;
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      halo.classList.add('is-active');
      core.classList.add('is-active');
      if (!rafId) {
        rafId = requestAnimationFrame(tickGlow);
      }
    }, { passive: true });

    var parallaxTick = false;
    function updateParallax() {
      parallaxTick = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      stage.style.setProperty('--parallax-y', Math.round(sy * -0.12) + 'px');
    }
    window.addEventListener('scroll', function () {
      if (!parallaxTick) {
        parallaxTick = true;
        requestAnimationFrame(updateParallax);
      }
    }, { passive: true });
    updateParallax();
  }

  /* 2. Plaukiojantis transformuojamas stiklo meniu + slankiojanti kapsulė (.nav-glider) + Scroll-Spy */
  function initGlassHeaderAndScroll() {
    var header = document.querySelector('header');
    if (!header) return;

    var nav = header.querySelector('nav');
    var glider = null;
    var navLinks = [];
    var activeSpyLink = null;
    var hoveredLink = null;

    if (nav) {
      navLinks = Array.prototype.slice.call(nav.querySelectorAll('a'));
      if (navLinks.length) {
        glider = document.createElement('span');
        glider.className = 'nav-glider';
        glider.setAttribute('aria-hidden', 'true');
        nav.prepend(glider);
        activeSpyLink = nav.querySelector('a[aria-current="page"], a.current') || null;
      }
    }

    function positionGlider(targetLink) {
      if (!glider || !nav) return;
      var link = targetLink || hoveredLink || activeSpyLink;
      if (!link || link.classList.contains('partner-link')) {
        glider.classList.remove('is-visible');
        return;
      }
      var navRect = nav.getBoundingClientRect();
      var linkRect = link.getBoundingClientRect();
      if (linkRect.width < 4) {
        glider.classList.remove('is-visible');
        return;
      }
      var left = Math.round(linkRect.left - navRect.left);
      var width = Math.round(linkRect.width);
      glider.style.width = width + 'px';
      glider.style.transform = 'translate3d(' + left + 'px, -50%, 0)';
      glider.classList.add('is-visible');
    }

    navLinks.forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        hoveredLink = link;
        positionGlider(link);
      });
    });

    if (nav) {
      nav.addEventListener('mouseleave', function () {
        hoveredLink = null;
        positionGlider(activeSpyLink);
      });
    }

    var spyPairs = [];
    navLinks.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      var hashIdx = href.indexOf('#');
      if (hashIdx !== -1 && (hashIdx === 0 || href.indexOf('index.html#') === 0)) {
        var id = href.slice(hashIdx + 1);
        var sec = id ? document.getElementById(id) : null;
        if (sec) spyPairs.push({ link: link, section: sec });
      }
    });
    var kaipSec = document.getElementById('kaip');
    if (kaipSec) {
      navLinks.forEach(function (link) {
        if ((link.getAttribute('href') || '').indexOf('kaip-tai-veikia') !== -1) {
          spyPairs.push({ link: link, section: kaipSec });
        }
      });
    }

    var ticking = false;
    function onScrollFrame() {
      ticking = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      var isScrolled = sy > 16;
      header.classList.toggle('is-scrolled', isScrolled);

      var docEl = document.documentElement;
      var maxScroll = Math.max(1, (docEl.scrollHeight || 1) - (window.innerHeight || 1));
      var progress = Math.min(1, Math.max(0, sy / maxScroll));
      header.style.setProperty('--scroll-progress', progress.toFixed(4));

      if (spyPairs.length) {
        var found = null;
        var probeY = (window.innerHeight || 800) * 0.34;
        for (var i = 0; i < spyPairs.length; i++) {
          var r = spyPairs[i].section.getBoundingClientRect();
          if (r.top <= probeY && r.bottom >= 120) {
            found = spyPairs[i].link;
          }
        }
        if (found !== activeSpyLink) {
          navLinks.forEach(function (l) { l.classList.remove('is-spy-active'); });
          activeSpyLink = found || nav.querySelector('a[aria-current="page"], a.current') || null;
          if (activeSpyLink) activeSpyLink.classList.add('is-spy-active');
          if (!hoveredLink) positionGlider(activeSpyLink);
        } else if (!hoveredLink) {
          positionGlider(activeSpyLink);
        }
      } else if (!hoveredLink) {
        positionGlider(activeSpyLink);
      }
    }

    function requestScrollTick() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScrollFrame);
      }
    }

    window.addEventListener('scroll', requestScrollTick, { passive: true });
    window.addEventListener('resize', function () {
      requestScrollTick();
      setTimeout(function () { positionGlider(); }, 180);
    }, { passive: true });

    header.addEventListener('transitionend', function (e) {
      if (e.propertyName === 'width' || e.propertyName === 'padding-left') {
        positionGlider();
      }
    });

    onScrollFrame();
  }

  /* 3. Artumo prizminis stiklo briaunos švytėjimas ir švelnus 3D pasvirimas */
  var REACTIVE_SELECTOR =
    '.provider, #formview, .step, .k-tw, .faq, .faq-contact-card, .closing, .company.ic, .page-hero, .cp .hero-shell, .cp .strengths li, .cp .work-band, .cp .tl-step, .cp .cta-banner, .xuc .c';
  var TILT_SELECTOR = '.provider, .company.ic, .step, .xuc .c';

  function initProximityGlassAndTilt() {
    var reactiveNodes = [];

    function refreshReactiveNodes() {
      var found = document.querySelectorAll(REACTIVE_SELECTOR);
      reactiveNodes = Array.prototype.slice.call(found);
      for (var i = 0; i < reactiveNodes.length; i++) {
        reactiveNodes[i].classList.add('glass-reactive');
      }
    }

    refreshReactiveNodes();

    if ('MutationObserver' in window) {
      ['cards', 'companies'].forEach(function (id) {
        var host = document.getElementById(id);
        if (!host) return;
        new MutationObserver(refreshReactiveNodes).observe(host, { childList: true });
      });
    }

    if (reduceMotion) return;

    var rafId = 0;
    var pointerX = 0;
    var pointerY = 0;
    var activeTiltEl = null;

    function resetTilt(el) {
      if (!el) return;
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
    }

    function updateProximity() {
      rafId = 0;
      var vh = window.innerHeight || 900;
      var nearThreshold = 240;

      for (var i = 0; i < reactiveNodes.length; i++) {
        var el = reactiveNodes[i];
        var rect = el.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0 || rect.bottom < -nearThreshold || rect.top > vh + nearThreshold) {
          el.classList.remove('is-near', 'has-spotlight');
          continue;
        }

        var dx = pointerX < rect.left ? rect.left - pointerX : (pointerX > rect.right ? pointerX - rect.right : 0);
        var dy = pointerY < rect.top ? rect.top - pointerY : (pointerY > rect.bottom ? pointerY - rect.bottom : 0);
        var dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < nearThreshold) {
          var mx = Math.round(pointerX - rect.left);
          var my = Math.round(pointerY - rect.top);
          el.style.setProperty('--mx', mx + 'px');
          el.style.setProperty('--my', my + 'px');
          el.classList.add('is-near');
          if (dx === 0 && dy === 0) {
            el.classList.add('has-spotlight');
          } else {
            el.classList.remove('has-spotlight');
          }
        } else {
          el.classList.remove('is-near', 'has-spotlight');
        }
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;

      var tiltCard = e.target && e.target.closest ? e.target.closest(TILT_SELECTOR) : null;
      if (activeTiltEl && activeTiltEl !== tiltCard) {
        resetTilt(activeTiltEl);
      }
      activeTiltEl = tiltCard;
      if (tiltCard) {
        var r = tiltCard.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) {
          var nx = (pointerX - r.left) / r.width;
          var ny = (pointerY - r.top) / r.height;
          var ry = (nx - 0.5) * 7.6;
          var rx = (0.5 - ny) * 6.4;
          tiltCard.style.setProperty('--rx', rx.toFixed(2) + 'deg');
          tiltCard.style.setProperty('--ry', ry.toFixed(2) + 'deg');
        }
      }

      if (!rafId) {
        rafId = requestAnimationFrame(updateProximity);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      if (activeTiltEl) {
        resetTilt(activeTiltEl);
        activeTiltEl = null;
      }
      for (var i = 0; i < reactiveNodes.length; i++) {
        reactiveNodes[i].classList.remove('is-near', 'has-spotlight');
      }
    });
  }

  /* 4. Subtilus magnetinis mygtukų traukos efektas */
  function initMagneticButtons() {
    if (reduceMotion) return;
    var btns = document.querySelectorAll('header .navcta, .closing .btn, .page-hero .btn, .cp .btn-main');
    Array.prototype.forEach.call(btns, function (btn) {
      btn.addEventListener('mousemove', function (e) {
        var r = btn.getBoundingClientRect();
        var dx = ((e.clientX - r.left) / r.width - 0.5) * 7;
        var dy = ((e.clientY - r.top) / r.height - 0.5) * 6;
        dx = Math.max(-3.5, Math.min(3.5, dx));
        dy = Math.max(-3.5, Math.min(3.5, dy));
        btn.style.transform = 'translate3d(' + dx.toFixed(1) + 'px, ' + dy.toFixed(1) + 'px, 0)';
      });
      btn.addEventListener('mouseleave', function () {
        btn.style.transform = '';
      });
    });
  }

  /* 5. Pakopinė (staggered) įėjimo ir slinkimo choreografija */
  function initChoreography() {
    if (reduceMotion || !document.body) return;

    var heroTargets = document.querySelectorAll(
      '.intro-stage .intro-copy, .intro-stage .intro-trust-inline, .page-hero, #skaiciuokle .workspace-heading, #formview, #cards .provider, .cp .hero-shell, .companies .company.ic, .authshell'
    );
    Array.prototype.forEach.call(heroTargets, function (el, idx) {
      var delay = Math.min(idx, 6) * 55;
      el.style.setProperty('--enter-delay', delay + 'ms');
      el.classList.add('enter-rise');
    });

    if (!('IntersectionObserver' in window)) return;
    var revealSelector =
      '.logo-marquee, #kaip .section-head, #kaip .step, .xcmp .xh, .xcmp .k-tw, #duk .faq-aside, #duk .faq, .closing, .cp .strengths li, .cp .work-band, .cp .tl-step, .cp .cta-banner, .xuc .c, .pm-row, .pm-col, section.block';
    var candidates = Array.prototype.slice.call(document.querySelectorAll(revealSelector));

    var vh = window.innerHeight || document.documentElement.clientHeight;
    var belowFold = [];
    candidates.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.94) return;
      el.classList.add('reveal');
      belowFold.push(el);
    });

    if (!belowFold.length) return;
    var io = new IntersectionObserver(function (entries) {
      var step = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var target = entry.target;
        var delay = Math.min(step++, 4) * 75;
        target.style.transitionDelay = delay ? delay + 'ms' : '';
        target.classList.add('is-visible');
        setTimeout(function () {
          target.style.transitionDelay = '';
        }, 980 + delay);
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 32px 0px' });

    belowFold.forEach(function (el) { io.observe(el); });
  }

  function boot() {
    initCursorSkyHalo();
    initGlassHeaderAndScroll();
    initProximityGlassAndTilt();
    initMagneticButtons();
    initChoreography();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

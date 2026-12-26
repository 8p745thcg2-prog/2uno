/* ==========================================================================
   2UNO.lt – Executive Crystal 120 FPS interaktyvių efektų modulis
   1. Vienas lengvas GPU logotipo turkio švytėjimas aplink pelę (.cursor-sky-halo)
   2. Plaukiojantis stiklo meniu + slankiojanti kapsulė (.nav-glider) su kešuotu Scroll-Spy
   3. Artumo prizminis stiklo briaunos švytėjimas su kešuotomis koordinatėmis (be layout thrashing!)
   4. Subtilus 3D kortelių pasvirimas (±2.2deg)
   5. Sklandi GPU įėjimo, #kaip linijos ir slinkimo kaskada (be filter: blur)
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* 1. Vienas lengvas GPU turkio švytėjimas aplink pelę (nulis filter: blur!) */
  function initCursorSkyHalo() {
    if (!document.body || document.querySelector('.cursor-sky-stage')) return;
    var stage = document.createElement('div');
    stage.className = 'cursor-sky-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML =
      '<div class="ambient-soft-top"></div>' +
      '<div class="cursor-sky-halo" id="cursor-sky-halo"></div>';
    document.body.prepend(stage);

    var halo = document.getElementById('cursor-sky-halo');
    if (!halo) return;

    var startX = Math.round(window.innerWidth * 0.64);
    var startY = Math.round(window.innerHeight * 0.34);
    halo.style.transform = 'translate3d(' + startX + 'px, ' + startY + 'px, 0)';

    if (reduceMotion) return;

    var targetX = startX;
    var targetY = startY;
    var haloX = startX;
    var haloY = startY;
    var rafId = 0;

    function tickHalo() {
      haloX += (targetX - haloX) * 0.16;
      haloY += (targetY - haloY) * 0.16;
      halo.style.transform = 'translate3d(' + Math.round(haloX) + 'px, ' + Math.round(haloY) + 'px, 0)';

      if (Math.abs(targetX - haloX) > 0.5 || Math.abs(targetY - haloY) > 0.5) {
        rafId = requestAnimationFrame(tickHalo);
      } else {
        rafId = 0;
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      targetX = e.clientX;
      targetY = e.clientY;
      halo.classList.add('is-active');
      if (!rafId) {
        rafId = requestAnimationFrame(tickHalo);
      }
    }, { passive: true });
  }

  /* 2. Plaukiojantis stiklo meniu + slankiojanti kapsulė (.nav-glider) + kešuotas Scroll-Spy */
  function initGlassHeaderAndScroll() {
    var header = document.querySelector('header');
    if (!header) return;

    var nav = header.querySelector('nav');
    var glider = null;
    var navLinks = [];
    var activeSpyLink = null;
    var hoveredLink = null;
    var defaultActiveLink = null;

    if (nav) {
      navLinks = Array.prototype.slice.call(nav.querySelectorAll('a'));
      if (navLinks.length) {
        glider = document.createElement('span');
        glider.className = 'nav-glider';
        glider.setAttribute('aria-hidden', 'true');
        nav.prepend(glider);
        defaultActiveLink = nav.querySelector('a[aria-current="page"], a.current') || null;
        activeSpyLink = defaultActiveLink;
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
        if (sec) spyPairs.push({ link: link, section: sec, docTop: 0, docBottom: 0 });
      }
    });
    var kaipSec = document.getElementById('kaip');
    if (kaipSec) {
      navLinks.forEach(function (link) {
        if ((link.getAttribute('href') || '').indexOf('kaip-tai-veikia') !== -1) {
          spyPairs.push({ link: link, section: kaipSec, docTop: 0, docBottom: 0 });
        }
      });
    }

    var maxScroll = 1;
    var vh = window.innerHeight || 800;
    function measureScrollMetrics() {
      var docEl = document.documentElement;
      vh = window.innerHeight || 800;
      maxScroll = Math.max(1, (docEl.scrollHeight || 1) - vh);
      var sy = window.scrollY || window.pageYOffset || 0;
      for (var i = 0; i < spyPairs.length; i++) {
        var r = spyPairs[i].section.getBoundingClientRect();
        spyPairs[i].docTop = r.top + sy;
        spyPairs[i].docBottom = r.bottom + sy;
      }
    }

    var wasScrolled = null;
    var ticking = false;
    function onScrollFrame() {
      ticking = false;
      var sy = window.scrollY || window.pageYOffset || 0;
      var isScrolled = sy > 16;
      if (isScrolled !== wasScrolled) {
        wasScrolled = isScrolled;
        header.classList.toggle('is-scrolled', isScrolled);
      }

      var progress = Math.min(1, Math.max(0, sy / maxScroll));
      header.style.setProperty('--scroll-progress', progress.toFixed(4));

      if (spyPairs.length) {
        var found = null;
        var probeY = sy + vh * 0.34;
        for (var i = 0; i < spyPairs.length; i++) {
          if (spyPairs[i].docTop <= probeY && spyPairs[i].docBottom >= sy + 120) {
            found = spyPairs[i].link;
          }
        }
        var nextActive = found || defaultActiveLink;
        if (nextActive !== activeSpyLink) {
          navLinks.forEach(function (l) { l.classList.remove('is-spy-active'); });
          activeSpyLink = nextActive;
          if (activeSpyLink) activeSpyLink.classList.add('is-spy-active');
          if (!hoveredLink) positionGlider(activeSpyLink);
        }
      }
    }

    function requestScrollTick() {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(onScrollFrame);
      }
    }

    var resizeTimer = 0;
    window.addEventListener('scroll', requestScrollTick, { passive: true });
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        measureScrollMetrics();
        requestScrollTick();
        positionGlider();
      }, 150);
    }, { passive: true });

    window.addEventListener('load', function () {
      measureScrollMetrics();
      onScrollFrame();
      positionGlider(activeSpyLink);
    }, { once: true });

    header.addEventListener('transitionend', function (e) {
      if (e.propertyName === 'width' || e.propertyName === 'padding-left') {
        positionGlider();
      }
    });

    measureScrollMetrics();
    onScrollFrame();
    positionGlider(activeSpyLink);
  }

  /* 3. Kešuotas artumo prizminis stiklo briaunos švytėjimas + subtilus 3D pasvirimas */
  var REACTIVE_SELECTOR = '.provider, .company.ic, .step, .faq-contact-card, .closing, .xuc .c';
  var TILT_SELECTOR = '.provider, .company.ic, .step, .xuc .c';

  function initProximityGlassAndTilt() {
    var items = [];

    function measureCards() {
      var found = document.querySelectorAll(REACTIVE_SELECTOR);
      var sy = window.scrollY || window.pageYOffset || 0;
      var sx = window.scrollX || window.pageXOffset || 0;
      items = [];
      for (var i = 0; i < found.length; i++) {
        var el = found[i];
        el.classList.add('glass-reactive');
        var r = el.getBoundingClientRect();
        items.push({
          el: el,
          isTilt: el.matches ? el.matches(TILT_SELECTOR) : false,
          docLeft: r.left + sx,
          docTop: r.top + sy,
          width: r.width,
          height: r.height,
          near: false,
          spot: false
        });
      }
    }

    measureCards();

    var cardsTrack = document.getElementById('cards');
    var trackScrollTimer = 0;
    if (cardsTrack) {
      cardsTrack.addEventListener('scroll', function () {
        clearTimeout(trackScrollTimer);
        trackScrollTimer = setTimeout(measureCards, 100);
      }, { passive: true });
    }

    if ('MutationObserver' in window) {
      ['cards', 'companies'].forEach(function (id) {
        var host = document.getElementById(id);
        if (!host) return;
        new MutationObserver(measureCards).observe(host, { childList: true });
      });
    }

    var resizeTimer = 0;
    window.addEventListener('resize', function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(measureCards, 150);
    }, { passive: true });
    window.addEventListener('load', measureCards, { once: true });

    if (reduceMotion) return;

    var rafId = 0;
    var pointerX = 0;
    var pointerY = 0;
    var activeTiltItem = null;

    function resetTilt(item) {
      if (!item) return;
      item.el.style.setProperty('--rx', '0deg');
      item.el.style.setProperty('--ry', '0deg');
    }

    function updateProximity() {
      rafId = 0;
      var sx = window.scrollX || window.pageXOffset || 0;
      var sy = window.scrollY || window.pageYOffset || 0;
      var vh = window.innerHeight || 900;
      var threshold = 200;
      var nextTiltItem = null;

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (item.width === 0 || item.height === 0) continue;

        var left = item.docLeft - sx;
        var top = item.docTop - sy;
        var right = left + item.width;
        var bottom = top + item.height;

        if (bottom < -threshold || top > vh + threshold) {
          if (item.near || item.spot) {
            item.near = false;
            item.spot = false;
            item.el.classList.remove('is-near', 'has-spotlight');
          }
          continue;
        }

        var dx = pointerX < left ? left - pointerX : (pointerX > right ? pointerX - right : 0);
        var dy = pointerY < top ? top - pointerY : (pointerY > bottom ? pointerY - bottom : 0);
        var distSq = dx * dx + dy * dy;

        if (distSq < threshold * threshold) {
          var mx = Math.round(pointerX - left);
          var my = Math.round(pointerY - top);
          item.el.style.setProperty('--mx', mx + 'px');
          item.el.style.setProperty('--my', my + 'px');
          if (!item.near) {
            item.near = true;
            item.el.classList.add('is-near');
          }
          var inside = dx === 0 && dy === 0;
          if (inside !== item.spot) {
            item.spot = inside;
            item.el.classList.toggle('has-spotlight', inside);
          }
          if (inside && item.isTilt) {
            nextTiltItem = item;
            var nx = (pointerX - left) / item.width;
            var ny = (pointerY - top) / item.height;
            var ry = (nx - 0.5) * 4.4;
            var rx = (0.5 - ny) * 3.8;
            item.el.style.setProperty('--rx', rx.toFixed(2) + 'deg');
            item.el.style.setProperty('--ry', ry.toFixed(2) + 'deg');
          }
        } else if (item.near || item.spot) {
          item.near = false;
          item.spot = false;
          item.el.classList.remove('is-near', 'has-spotlight');
        }
      }

      if (activeTiltItem && activeTiltItem !== nextTiltItem) {
        resetTilt(activeTiltItem);
      }
      activeTiltItem = nextTiltItem;
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(updateProximity);
      }
    }, { passive: true });

    document.addEventListener('pointerleave', function () {
      if (activeTiltItem) {
        resetTilt(activeTiltItem);
        activeTiltItem = null;
      }
      for (var i = 0; i < items.length; i++) {
        if (items[i].near || items[i].spot) {
          items[i].near = false;
          items[i].spot = false;
          items[i].el.classList.remove('is-near', 'has-spotlight');
        }
      }
    });
  }

  /* 4. Pakopinė GPU įėjimo ir slinkimo choreografija + #kaip .steps šviesos linija */
  function initChoreography() {
    if (reduceMotion || !document.body) return;

    var heroTargets = document.querySelectorAll(
      '.intro-stage .intro-copy, .intro-stage .intro-trust-inline, .page-hero, #skaiciuokle .workspace-heading, #formview, #cards .provider, .cp .hero-shell, .companies .company.ic, .authshell'
    );
    Array.prototype.forEach.call(heroTargets, function (el, idx) {
      var delay = Math.min(idx, 6) * 50;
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

    if (belowFold.length) {
      var io = new IntersectionObserver(function (entries) {
        var step = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          io.unobserve(entry.target);
          var target = entry.target;
          var delay = Math.min(step++, 4) * 70;
          target.style.transitionDelay = delay ? delay + 'ms' : '';
          target.classList.add('is-visible');
          setTimeout(function () {
            target.style.transitionDelay = '';
          }, 920 + delay);
        });
      }, { threshold: 0.05, rootMargin: '0px 0px 32px 0px' });

      belowFold.forEach(function (el) { io.observe(el); });
    }

    var stepsWrap = document.querySelector('#kaip .steps');
    if (stepsWrap) {
      if (stepsWrap.getBoundingClientRect().top < vh * 0.92) {
        stepsWrap.classList.add('is-inview');
      } else {
        var stepsIo = new IntersectionObserver(function (entries) {
          if (!entries[0].isIntersecting) return;
          stepsWrap.classList.add('is-inview');
          stepsIo.disconnect();
        }, { threshold: 0.15 });
        stepsIo.observe(stepsWrap);
      }
    }
  }

  function boot() {
    initCursorSkyHalo();
    initGlassHeaderAndScroll();
    initProximityGlassAndTilt();
    initChoreography();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

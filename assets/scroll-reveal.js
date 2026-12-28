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
  var updateMobileHaloFromScroll = null;
  var updateMobileScrollSpotlight = null;
  var lastTouchHaloTs = 0;

  function isMobileEffectsMode() {
    return (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) || window.innerWidth <= 900;
  }

  /* 1. Vienas lengvas GPU turkio švytėjimas aplink pelę ir lietimą (nulis filter: blur!) */
  function initCursorSkyHalo() {
    if (!document.body || document.querySelector('.cursor-sky-stage')) return;
    var stage = document.createElement('div');
    stage.className = 'cursor-sky-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML =
      '<div class="ambient-soft-top"></div>' +
      '<div class="hero-arch-grid"></div>' +
      '<div class="cursor-sky-halo" id="cursor-sky-halo"></div>';
    document.body.prepend(stage);

    var halo = document.getElementById('cursor-sky-halo');
    if (!halo) return;

    var mobileStart = isMobileEffectsMode();
    var startX = Math.round(window.innerWidth * (mobileStart ? 0.72 : 0.64));
    var startY = Math.round(window.innerHeight * (mobileStart ? 0.24 : 0.34));
    halo.style.transform = 'translate3d(' + startX + 'px, ' + startY + 'px, 0)';
    if (mobileStart) halo.classList.add('is-active');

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

    function nudgeHalo(x, y) {
      targetX = x;
      targetY = y;
      halo.classList.add('is-active');
      if (!rafId) {
        rafId = requestAnimationFrame(tickHalo);
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      nudgeHalo(e.clientX, e.clientY);
    }, { passive: true });

    function onTouchHalo(e) {
      if (!e.touches || !e.touches[0]) return;
      lastTouchHaloTs = Date.now();
      nudgeHalo(e.touches[0].clientX, e.touches[0].clientY);
    }

    document.addEventListener('touchstart', onTouchHalo, { passive: true });
    document.addEventListener('touchmove', onTouchHalo, { passive: true });

    updateMobileHaloFromScroll = function (progress) {
      if (!isMobileEffectsMode()) return;
      if (Date.now() - lastTouchHaloTs <= 650) return;
      var x = Math.round(window.innerWidth * (0.5 + 0.34 * Math.sin(progress * Math.PI * 2.6)));
      var y = Math.round(window.innerHeight * (0.26 + 0.30 * Math.cos(progress * Math.PI * 1.6)));
      nudgeHalo(x, y);
    };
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
      if (updateMobileHaloFromScroll) updateMobileHaloFromScroll(progress);
      if (updateMobileScrollSpotlight) updateMobileScrollSpotlight(sy, vh);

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
  var REACTIVE_SELECTOR = '#formview, .bento-card, .provider, .company.ic, .step, .faq-contact-card, .closing, .xuc .c';
  var TILT_SELECTOR = '.provider, .company.ic, .step, .xuc .c';

  function initProximityGlassAndTilt() {
    var items = [];
    var cardSlots = [];
    var dotButtons = [];
    var cardsTrack = document.getElementById('cards');
    var carouselRafId = 0;
    var activeMobileCardIndex = -1;
    var activeScrollSpotItem = null;

    function syncCardsDots() {
      if (!cardsTrack || !cardsTrack.parentNode) return;
      var existing = document.getElementById('cards-dots');
      if (cardSlots.length <= 1) {
        if (existing) existing.remove();
        dotButtons = [];
        return;
      }
      var dotsHost = existing;
      if (!dotsHost) {
        dotsHost = document.createElement('div');
        dotsHost.className = 'cards-dots';
        dotsHost.id = 'cards-dots';
        dotsHost.setAttribute('role', 'tablist');
        dotsHost.setAttribute('aria-label', 'Įmonių kortelės');
        cardsTrack.insertAdjacentElement('afterend', dotsHost);
      }
      if (dotButtons.length !== cardSlots.length || dotsHost.children.length !== cardSlots.length) {
        dotsHost.innerHTML = '';
        dotButtons = [];
        cardSlots.forEach(function (slot, idx) {
          var btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'cards-dot';
          btn.setAttribute('role', 'tab');
          btn.setAttribute('aria-label', 'Įmonė ' + (idx + 1));
          btn.setAttribute('aria-selected', idx === 0 ? 'true' : 'false');
          btn.addEventListener('click', function () {
            if (!cardsTrack || !cardSlots[idx]) return;
            var targetLeft = Math.max(0, cardSlots[idx].center - cardsTrack.clientWidth / 2);
            cardsTrack.scrollTo({ left: targetLeft, behavior: 'smooth' });
          });
          dotsHost.appendChild(btn);
          dotButtons.push(btn);
        });
      }
    }

    function clearMobileCarouselState() {
      for (var i = 0; i < cardSlots.length; i++) {
        cardSlots[i].el.classList.remove('is-mobile-active');
      }
      activeMobileCardIndex = -1;
    }

    function updateMobileCarouselFocus() {
      carouselRafId = 0;
      if (!cardsTrack || !cardSlots.length) return;
      var isMobileMode = isMobileEffectsMode();
      var trackWidth = Math.max(1, cardsTrack.clientWidth);
      var viewCenter = cardsTrack.scrollLeft + trackWidth / 2;
      var bestIdx = 0;
      var bestDist = Infinity;

      for (var i = 0; i < cardSlots.length; i++) {
        var dist = Math.abs(cardSlots[i].center - viewCenter);
        if (dist < bestDist) {
          bestDist = dist;
          bestIdx = i;
        }
      }

      if (!isMobileMode) {
        clearMobileCarouselState();
        var atStart = cardsTrack.scrollLeft <= 12;
        var atEnd = cardsTrack.scrollLeft + trackWidth >= cardsTrack.scrollWidth - 12;
        var desktopActive = atStart ? 0 : (atEnd ? cardSlots.length - 1 : bestIdx);
        for (var d = 0; d < dotButtons.length; d++) {
          var dActive = d === desktopActive;
          dotButtons[d].classList.toggle('is-active', dActive);
          dotButtons[d].setAttribute('aria-selected', dActive ? 'true' : 'false');
        }
        return;
      }

      for (var j = 0; j < cardSlots.length; j++) {
        var isActive = j === bestIdx;
        var el = cardSlots[j].el;
        el.classList.toggle('is-mobile-active', isActive);
        if (!reduceMotion) {
          el.classList.toggle('is-near', isActive);
          el.classList.toggle('has-spotlight', isActive);
          if (isActive) {
            var offsetRatio = (viewCenter - cardSlots[j].center) / trackWidth;
            var mxPct = Math.max(18, Math.min(82, 50 + offsetRatio * 56));
            el.style.setProperty('--mx', mxPct.toFixed(1) + '%');
            el.style.setProperty('--my', '24%');
          }
        }
        if (dotButtons[j]) {
          dotButtons[j].classList.toggle('is-active', isActive);
          dotButtons[j].setAttribute('aria-selected', isActive ? 'true' : 'false');
        }
      }

      activeMobileCardIndex = bestIdx;
    }

    updateMobileScrollSpotlight = function (sy, vh) {
      if (reduceMotion) return;
      if (!isMobileEffectsMode()) {
        if (activeScrollSpotItem) {
          activeScrollSpotItem.near = false;
          activeScrollSpotItem.spot = false;
          activeScrollSpotItem.el.classList.remove('is-near', 'has-spotlight');
          activeScrollSpotItem = null;
        }
        return;
      }

      var focusY = sy + vh * 0.46;
      var maxDist = vh * 0.52;
      var bestItem = null;
      var bestDist = maxDist;

      for (var i = 0; i < items.length; i++) {
        var item = items[i];
        if (item.width === 0 || item.height === 0 || item.isProvider) continue;
        var centerY = item.docTop + item.height * 0.5;
        var dist = Math.abs(centerY - focusY);
        if (dist < bestDist) {
          bestDist = dist;
          bestItem = item;
        }
      }

      if (activeScrollSpotItem && activeScrollSpotItem !== bestItem) {
        activeScrollSpotItem.near = false;
        activeScrollSpotItem.spot = false;
        activeScrollSpotItem.el.classList.remove('is-near', 'has-spotlight');
      }

      if (bestItem) {
        var relTop = bestItem.docTop - sy;
        var travel = Math.max(0, Math.min(1, (vh - relTop) / Math.max(1, vh + bestItem.height)));
        var mxPct = 20 + travel * 60;
        var myPct = 18 + travel * 60;
        bestItem.el.style.setProperty('--mx', mxPct.toFixed(1) + '%');
        bestItem.el.style.setProperty('--my', myPct.toFixed(1) + '%');
        if (!bestItem.near) {
          bestItem.near = true;
          bestItem.el.classList.add('is-near');
        }
        if (!bestItem.spot) {
          bestItem.spot = true;
          bestItem.el.classList.add('has-spotlight');
        }
      }

      activeScrollSpotItem = bestItem;
    };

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
          isProvider: el.classList.contains('provider'),
          isTilt: el.matches ? el.matches(TILT_SELECTOR) : false,
          docLeft: r.left + sx,
          docTop: r.top + sy,
          width: r.width,
          height: r.height,
          near: el.classList.contains('is-near'),
          spot: el.classList.contains('has-spotlight')
        });
      }

      cardSlots = [];
      if (cardsTrack) {
        var providers = cardsTrack.querySelectorAll('.provider');
        var trackOffset = cardsTrack.offsetLeft;
        for (var j = 0; j < providers.length; j++) {
          var pEl = providers[j];
          var relLeft = pEl.offsetParent === cardsTrack ? pEl.offsetLeft : (pEl.offsetLeft - trackOffset);
          cardSlots.push({
            el: pEl,
            center: relLeft + pEl.offsetWidth / 2
          });
        }
      }

      if (isMobileEffectsMode() && activeScrollSpotItem && activeScrollSpotItem.el) {
        activeScrollSpotItem.el.classList.remove('is-near', 'has-spotlight');
      }
      activeScrollSpotItem = null;
      syncCardsDots();
      updateMobileCarouselFocus();
      if (updateMobileScrollSpotlight) {
        updateMobileScrollSpotlight(sy, window.innerHeight || 800);
      }
    }

    measureCards();

    var trackScrollTimer = 0;
    if (cardsTrack) {
      cardsTrack.addEventListener('scroll', function () {
        if (!carouselRafId) {
          carouselRafId = requestAnimationFrame(updateMobileCarouselFocus);
        }
        clearTimeout(trackScrollTimer);
        trackScrollTimer = setTimeout(measureCards, 120);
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

    document.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'touch' || !e.target || !e.target.closest) return;
      var hit = e.target.closest(REACTIVE_SELECTOR);
      if (!hit) return;
      var r = hit.getBoundingClientRect();
      var mx = Math.round(e.clientX - r.left);
      var my = Math.round(e.clientY - r.top);
      hit.style.setProperty('--mx', mx + 'px');
      hit.style.setProperty('--my', my + 'px');
      hit.classList.add('is-near', 'has-spotlight');
      for (var i = 0; i < items.length; i++) {
        if (items[i].el === hit) {
          items[i].near = true;
          items[i].spot = true;
          break;
        }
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
      '.intro-stage .eyebrow, .intro-stage h1, .intro-stage .lead, .intro-stage .intro-trust-inline, .page-hero, #formview, #skaiciuokle .heading-offers, #cards .provider, .cp .hero-shell, .companies .company.ic, .authshell'
    );
    Array.prototype.forEach.call(heroTargets, function (el, idx) {
      var delay = Math.min(idx, 7) * 55;
      el.style.setProperty('--enter-delay', delay + 'ms');
      el.classList.add('enter-rise');
    });

    if (!('IntersectionObserver' in window)) return;
    var revealSelector =
      '.logo-marquee, #kaip .section-head, #kaip .step, .bento-card, .xcmp .xh, .xcmp .k-tw, #duk .faq-aside, #duk .faq, .closing, .cp .strengths li, .cp .work-band, .cp .tl-step, .cp .cta-banner, .xuc .c, .pm-row, .pm-col, section.block';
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

    var cmpWrap = document.querySelector('.xcmp .k-tw');
    if (cmpWrap) {
      if (cmpWrap.getBoundingClientRect().top < vh * 0.92) {
        cmpWrap.classList.add('is-inview');
      } else {
        var cmpIo = new IntersectionObserver(function (entries) {
          if (!entries[0].isIntersecting) return;
          cmpWrap.classList.add('is-inview');
          cmpIo.disconnect();
        }, { threshold: 0.18 });
        cmpIo.observe(cmpWrap);
      }
    }
  }

  /* 5. Taktiliniai fintech segmentiniai valdikliai ir 1 paspaudimo profiliai (be app.js pakeitimų) */
  function initFintechFormControls() {
    var formViewEl = document.getElementById('formview');
    if (formViewEl && !formViewEl.querySelector('.deck-beam-layer')) {
      var beamLayer = document.createElement('div');
      beamLayer.className = 'deck-beam-layer';
      beamLayer.setAttribute('aria-hidden', 'true');
      formViewEl.prepend(beamLayer);
    }

    var form = document.getElementById('business');
    if (!form) return;

    function fireField(el, val) {
      if (!el) return;
      el.value = val;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
    }

    function nextMonthFirstISO() {
      var d = new Date();
      var y = d.getFullYear();
      var m = d.getMonth() + 2;
      if (m > 12) {
        m = 1;
        y += 1;
      }
      return y + '-' + (m < 10 ? '0' + m : '' + m) + '-01';
    }

    var gliderSyncers = [];

    function enhanceSelectWithPills(selectId, optionsMap, gridClass) {
      var select = document.getElementById(selectId);
      if (!select) return;
      var field = select.closest('.field');
      if (!field || field.classList.contains('field-has-pills')) return;

      field.classList.add('field-has-pills');
      select.classList.add('sr-select-hidden');
      select.setAttribute('tabindex', '-1');

      var group = document.createElement('div');
      group.className = 'seg-group ' + (gridClass || '');
      group.setAttribute('role', 'radiogroup');
      var labelEl = field.querySelector('label[for="' + selectId + '"]');
      if (labelEl) {
        group.setAttribute('aria-label', labelEl.textContent.trim());
      }

      var hasGlider = gridClass && gridClass.indexOf('seg-track') !== -1;
      var glider = null;
      if (hasGlider) {
        glider = document.createElement('span');
        glider.className = 'seg-glider';
        glider.setAttribute('aria-hidden', 'true');
        group.appendChild(glider);
      }

      var pills = [];
      optionsMap.forEach(function (opt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'seg-pill';
        btn.setAttribute('data-val', opt.value);
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = opt.label;
        btn.addEventListener('click', function () {
          fireField(select, opt.value);
          syncPills();
        });
        group.appendChild(btn);
        pills.push(btn);
      });

      function syncGlider(activeBtn) {
        if (!glider) return;
        if (!activeBtn || activeBtn.offsetWidth < 2) {
          glider.classList.remove('is-ready');
          return;
        }
        glider.style.width = activeBtn.offsetWidth + 'px';
        glider.style.transform = 'translate3d(' + activeBtn.offsetLeft + 'px, 0, 0)';
        glider.classList.add('is-ready');
      }

      function syncPills() {
        var cur = select.value;
        var activeBtn = null;
        for (var i = 0; i < pills.length; i++) {
          var active = pills[i].getAttribute('data-val') === cur;
          pills[i].classList.toggle('is-active', active);
          pills[i].setAttribute('aria-pressed', active ? 'true' : 'false');
          if (active) activeBtn = pills[i];
        }
        syncGlider(activeBtn);
      }

      if (hasGlider) {
        gliderSyncers.push(syncPills);
      }

      select.addEventListener('change', syncPills);
      select.insertAdjacentElement('afterend', group);
      syncPills();
    }

    enhanceSelectWithPills('type', [
      { value: 'UAB', label: 'UAB' },
      { value: 'MB', label: 'MB' },
      { value: 'IĮ', label: 'IĮ' },
      { value: 'Individuali veikla', label: 'Ind. v.' },
      { value: 'VšĮ', label: 'VšĮ' }
    ], 'seg-track seg-track-5');

    enhanceSelectWithPills('vat', [
      { value: 'Taip', label: 'PVM' },
      { value: 'SVS', label: 'SVS' },
      { value: 'Ne', label: 'Ne PVM' }
    ], 'seg-track seg-track-3');

    enhanceSelectWithPills('bank-format', [
      { value: 'import', label: 'XML importas' },
      { value: 'pdf', label: 'PDF išrašas' }
    ], 'seg-track seg-track-2');

    if (gliderSyncers.length) {
      var gliderResizeTimer = 0;
      window.addEventListener('resize', function () {
        if (gliderResizeTimer) clearTimeout(gliderResizeTimer);
        gliderResizeTimer = setTimeout(function () {
          gliderSyncers.forEach(function (fn) { fn(); });
        }, 120);
      }, { passive: true });
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(function () {
          gliderSyncers.forEach(function (fn) { fn(); });
        });
      }
    }

    var customSelectClosers = [];

    function closeAllCustomSelects(except) {
      for (var i = 0; i < customSelectClosers.length; i++) {
        customSelectClosers[i](except);
      }
    }

    function enhanceCustomSelect(selectId) {
      var select = document.getElementById(selectId);
      if (!select || select.classList.contains('sr-select-hidden')) return;
      var parent = select.parentNode;
      if (!parent || parent.querySelector('.fx-select')) return;

      select.classList.add('sr-select-hidden');
      select.setAttribute('tabindex', '-1');

      var wrap = document.createElement('div');
      wrap.className = 'fx-select';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'fx-select-btn';
      btn.setAttribute('aria-haspopup', 'listbox');
      btn.setAttribute('aria-expanded', 'false');
      var labelEl = document.querySelector('label[for="' + selectId + '"]');
      if (labelEl) {
        btn.setAttribute('aria-label', labelEl.textContent.trim());
        labelEl.addEventListener('click', function (ev) {
          ev.preventDefault();
          btn.focus();
          toggleMenu();
        });
      }

      var valSpan = document.createElement('span');
      valSpan.className = 'fx-select-val';
      var chev = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      chev.setAttribute('class', 'fx-chevron');
      chev.setAttribute('viewBox', '0 0 16 16');
      chev.setAttribute('fill', 'none');
      chev.setAttribute('aria-hidden', 'true');
      chev.innerHTML = '<path d="M4 6l4 4 4-4" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>';
      btn.appendChild(valSpan);
      btn.appendChild(chev);

      var menu = document.createElement('div');
      menu.className = 'fx-select-menu';
      menu.setAttribute('role', 'listbox');

      var optBtns = [];
      for (var i = 0; i < select.options.length; i++) {
        var opt = select.options[i];
        if (opt.value === '' && selectId !== 'sort') continue;
        (function (o) {
          var ob = document.createElement('button');
          ob.type = 'button';
          ob.className = 'fx-select-opt';
          ob.setAttribute('role', 'option');
          ob.setAttribute('data-val', o.value);
          ob.textContent = o.textContent;
          ob.addEventListener('click', function () {
            fireField(select, o.value);
            syncCustom();
            setOpen(false);
            btn.focus();
          });
          menu.appendChild(ob);
          optBtns.push(ob);
        })(opt);
      }

      function syncCustom() {
        var cur = select.value;
        var labelText = 'Pasirinkti';
        var selectedOpt = select.options[select.selectedIndex];
        if (selectedOpt) {
          labelText = selectedOpt.textContent;
        }
        valSpan.textContent = labelText;
        valSpan.classList.toggle('is-placeholder', cur === '');
        for (var j = 0; j < optBtns.length; j++) {
          var match = optBtns[j].getAttribute('data-val') === cur;
          optBtns[j].classList.toggle('is-selected', match);
          optBtns[j].setAttribute('aria-selected', match ? 'true' : 'false');
        }
      }

      function setOpen(open) {
        if (open) closeAllCustomSelects(wrap);
        wrap.classList.toggle('is-open', open);
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      }

      function toggleMenu() {
        setOpen(!wrap.classList.contains('is-open'));
      }

      btn.addEventListener('click', function (ev) {
        ev.stopPropagation();
        toggleMenu();
      });

      customSelectClosers.push(function (except) {
        if (except !== wrap) setOpen(false);
      });

      wrap.appendChild(btn);
      wrap.appendChild(menu);
      select.insertAdjacentElement('afterend', wrap);
      select.addEventListener('change', syncCustom);
      syncCustom();
    }

    enhanceCustomSelect('situation');
    enhanceCustomSelect('industry');
    enhanceCustomSelect('sort');

    document.addEventListener('click', function (ev) {
      if (!ev.target || !ev.target.closest || !ev.target.closest('.fx-select')) {
        closeAllCustomSelects(null);
      }
    });
    document.addEventListener('keydown', function (ev) {
      if (ev.key === 'Escape') closeAllCustomSelects(null);
    });

    function enhanceNumberStepper(inputId, stepSize, maxSlider) {
      var input = document.getElementById(inputId);
      if (!input || !input.parentNode || input.parentNode.classList.contains('num-stepper')) return;
      var wrap = document.createElement('div');
      wrap.className = 'num-stepper';

      var dec = document.createElement('button');
      dec.type = 'button';
      dec.className = 'num-btn num-dec';
      dec.setAttribute('aria-label', 'Sumažinti');
      dec.textContent = '−';

      var inc = document.createElement('button');
      inc.type = 'button';
      inc.className = 'num-btn num-inc';
      inc.setAttribute('aria-label', 'Padidinti');
      inc.textContent = '+';

      input.parentNode.insertBefore(wrap, input);
      wrap.appendChild(dec);
      wrap.appendChild(input);
      wrap.appendChild(inc);

      var slider = null;
      if (typeof maxSlider === 'number' && maxSlider > 0) {
        var sWrap = document.createElement('div');
        sWrap.className = 'num-slider-wrap';
        slider = document.createElement('input');
        slider.type = 'range';
        slider.className = 'num-slider';
        slider.min = '0';
        slider.max = String(maxSlider);
        slider.step = String(stepSize);
        slider.value = '0';
        slider.setAttribute('aria-label', 'Greitas slankiklis');
        sWrap.appendChild(slider);
        wrap.insertAdjacentElement('afterend', sWrap);
      }

      function syncSliderFromInput() {
        if (!slider) return;
        var v = parseInt(input.value, 10);
        if (isNaN(v) || v < 0) v = 0;
        var clamped = Math.min(maxSlider, v);
        slider.value = String(clamped);
        var pct = (clamped / maxSlider) * 100;
        slider.style.setProperty('--slider-pct', pct.toFixed(1) + '%');
      }

      if (slider) {
        slider.addEventListener('input', function () {
          var v = parseInt(slider.value, 10) || 0;
          var pct = (v / maxSlider) * 100;
          slider.style.setProperty('--slider-pct', pct.toFixed(1) + '%');
          fireField(input, String(v));
        });
        input.addEventListener('input', syncSliderFromInput);
        input.addEventListener('change', syncSliderFromInput);
        syncSliderFromInput();
      }

      function bumpInput() {
        if (reduceMotion) return;
        input.classList.remove('is-bumped');
        void input.offsetWidth;
        input.classList.add('is-bumped');
      }

      dec.addEventListener('click', function () {
        var cur = parseInt(input.value, 10);
        if (isNaN(cur)) cur = 0;
        var next = Math.max(0, cur - stepSize);
        fireField(input, String(next));
        bumpInput();
      });

      inc.addEventListener('click', function () {
        var cur = parseInt(input.value, 10);
        if (isNaN(cur)) cur = 0;
        var next = cur + stepSize;
        fireField(input, String(next));
        bumpInput();
      });
    }

    enhanceNumberStepper('purchases', 5, 150);
    enhanceNumberStepper('sales', 5, 150);
    enhanceNumberStepper('bank', 10, 300);
    enhanceNumberStepper('employees', 1, 30);

    var progress = document.querySelector('#formview .calc-progress');
    if (!progress || document.querySelector('#formview .quick-presets')) return;

    var presetKeys = [
      'situation', 'type', 'vat', 'industry', 'members', 'member-payments',
      'purchases', 'sales', 'bank', 'employees', 'bank-format', 'service-start'
    ];

    var presets = [
      {
        label: 'Startuolis',
        values: {
          situation: 'new',
          type: 'MB',
          vat: 'Ne',
          industry: 'Paslaugos',
          members: '1',
          'member-payments': 'no',
          purchases: '10',
          sales: '5',
          bank: '20',
          employees: '0',
          'bank-format': 'import',
          'service-start': nextMonthFirstISO()
        }
      },
      {
        label: 'Auganti UAB',
        values: {
          situation: 'transfer',
          type: 'UAB',
          vat: 'Taip',
          industry: 'Paslaugos',
          purchases: '35',
          sales: '20',
          bank: '60',
          employees: '4',
          'bank-format': 'import',
          'service-start': nextMonthFirstISO()
        }
      },
      {
        label: 'E. prekyba',
        values: {
          situation: 'transfer',
          type: 'UAB',
          vat: 'Taip',
          industry: 'Elektroninė prekyba',
          purchases: '60',
          sales: '120',
          bank: '180',
          employees: '3',
          'bank-format': 'import',
          'service-start': nextMonthFirstISO()
        }
      }
    ];

    var bar = document.createElement('div');
    bar.className = 'quick-presets';
    bar.setAttribute('aria-label', 'Greitas verslo profilio užpildymas');

    var lbl = document.createElement('span');
    lbl.className = 'quick-presets-label';
    lbl.textContent = 'Greitas užpildymas:';
    bar.appendChild(lbl);

    var presetBtns = [];
    var resetBtn = document.createElement('button');
    resetBtn.type = 'button';
    resetBtn.className = 'preset-reset hidden';
    resetBtn.textContent = 'Išvalyti';

    var presetIcons = {
      'Startuolis': '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M9.5 1.8L4 8.8h3.7L6.5 14.2 12 7.2H8.3l1.2-5.4z" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/></svg>',
      'Auganti UAB': '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.2 12.2l4-4 2.6 2.4 5-5.8M10.8 4.8h3v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',
      'E. prekyba': '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 3.5h1.8l1.2 6h6.4l1.2-4.5H5.2" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/><circle cx="6.2" cy="12.5" r="1" fill="currentColor"/><circle cx="11.2" cy="12.5" r="1" fill="currentColor"/></svg>'
    };

    presets.forEach(function (preset) {
      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'preset-chip';
      btn.innerHTML = (presetIcons[preset.label] || '') + '<span></span>';
      btn.querySelector('span').textContent = preset.label;
      btn.addEventListener('click', function () {
        presetBtns.forEach(function (b) { b.classList.remove('is-active'); });
        btn.classList.add('is-active');
        resetBtn.classList.remove('hidden');
        presetKeys.forEach(function (key) {
          if (Object.prototype.hasOwnProperty.call(preset.values, key)) {
            fireField(document.getElementById(key), preset.values[key]);
          }
        });
      });
      bar.appendChild(btn);
      presetBtns.push(btn);
    });

    resetBtn.addEventListener('click', function () {
      window.location.reload();
    });

    bar.appendChild(resetBtn);
    if (progress.parentNode && !document.querySelector('#formview .deck-topbar')) {
      var topbar = document.createElement('div');
      topbar.className = 'deck-topbar';
      progress.parentNode.insertBefore(topbar, progress);
      topbar.appendChild(progress);
      topbar.appendChild(bar);
    } else {
      progress.insertAdjacentElement('afterend', bar);
    }

    var drawerCount = document.getElementById('extra-drawer-count');
    var extraIds = ['has-cash', 'has-assets', 'has-vehicles', 'has-trips', 'has-foreign', 'has-stock', 'has-extra'];
    if (drawerCount) {
      function syncExtraCount() {
        var n = 0;
        for (var i = 0; i < extraIds.length; i++) {
          var cb = document.getElementById(extraIds[i]);
          if (cb && cb.checked) n++;
        }
        drawerCount.textContent = n > 0 ? (n + ' pažymėta') : 'Pasirenkama';
        drawerCount.classList.toggle('has-active', n > 0);
      }
      extraIds.forEach(function (id) {
        var cb = document.getElementById(id);
        if (cb) cb.addEventListener('change', syncExtraCount);
      });
      syncExtraCount();
    }

    var formBody = document.querySelector('#formview .formbody');
    if (formBody && !document.getElementById('deck-live-bar')) {
      var liveBar = document.createElement('div');
      liveBar.className = 'deck-live-bar hidden';
      liveBar.id = 'deck-live-bar';
      liveBar.setAttribute('aria-live', 'polite');
      liveBar.innerHTML =
        '<span class="deck-live-dot" aria-hidden="true"></span>' +
        '<span class="deck-live-head" id="deck-live-head"></span>' +
        '<div class="deck-live-top3" id="deck-live-top3"></div>' +
        '<a class="deck-live-jump" href="#resultview">Visi pasiūlymai ↓</a>';
      formBody.appendChild(liveBar);
    }
  }

  /* 6. Gyvas įmonių skaičiukas, geriausios kainos akcentas ir sklandus sumos skaitiklis */
  function initLiveOffersPolish() {
    var cardsHost = document.getElementById('cards');
    if (!cardsHost) return;

    var countEl = document.getElementById('offers-count');
    var fmt = null;
    try {
      fmt = new Intl.NumberFormat('lt-LT', { style: 'currency', currency: 'EUR' });
    } catch (e) {
      fmt = null;
    }

    var prevEurMap = Object.create(null);
    var animTokenMap = Object.create(null);

    function formatLtCount(n) {
      if (n <= 0) return '';
      if (n % 10 === 1 && n % 100 !== 11) return n + ' įmonė';
      if (n % 10 >= 2 && n % 10 <= 9 && (n % 100 < 10 || n % 100 >= 20)) return n + ' įmonės';
      return n + ' įmonių';
    }

    function animateValue(el, key, from, to) {
      var token = (animTokenMap[key] || 0) + 1;
      animTokenMap[key] = token;
      var duration = 320;
      var start = performance.now ? performance.now() : Date.now();
      var diff = to - from;

      function tick(now) {
        if (animTokenMap[key] !== token || !el.isConnected) return;
        var t = Math.min(1, Math.max(0, (now - start) / duration));
        var eased = 1 - Math.pow(1 - t, 3);
        var val = t >= 1 ? to : from + diff * eased;
        el.textContent = fmt ? fmt.format(val) : val.toFixed(2).replace('.', ',') + ' €';
        if (t < 1) {
          requestAnimationFrame(tick);
        }
      }

      requestAnimationFrame(tick);
    }

    var lastPulseKey = '';
    var pulseTimer = 0;

    function triggerOffersPulse() {
      if (!countEl || reduceMotion) return;
      countEl.classList.remove('is-pulsed');
      void countEl.offsetWidth;
      countEl.classList.add('is-pulsed');
      if (pulseTimer) clearTimeout(pulseTimer);
      pulseTimer = setTimeout(function () {
        countEl.classList.remove('is-pulsed');
      }, 420);
    }

    function syncOffersPolish() {
      var articles = cardsHost.querySelectorAll('.provider');
      if (countEl) {
        countEl.textContent = formatLtCount(articles.length);
      }

      var bestEl = null;
      var bestVal = Infinity;
      var maxVal = -Infinity;
      var quotedCount = 0;
      var eurChanged = false;
      var quotedPairs = [];

      for (var i = 0; i < articles.length; i++) {
        var art = articles[i];
        art.classList.remove('is-best-value');
        if (!art.classList.contains('has-quote')) continue;
        var strong = art.querySelector('.price-main strong[data-eur]');
        if (!strong) continue;
        var eurVal = Number(strong.getAttribute('data-eur'));
        if (!isFinite(eurVal) || eurVal <= 0) continue;
        quotedCount++;
        quotedPairs.push({ art: art, eur: eurVal });

        if (eurVal < bestVal) {
          bestVal = eurVal;
          bestEl = art;
        }
        if (eurVal > maxVal) {
          maxVal = eurVal;
        }

        var key = art.getAttribute('data-provider') || String(i);
        var prev = prevEurMap[key];
        if (prev !== eurVal) {
          eurChanged = true;
          prevEurMap[key] = eurVal;
          if (!reduceMotion && fmt) {
            var startVal = (typeof prev === 'number' && isFinite(prev) && prev > 0) ? prev : eurVal * 0.72;
            animateValue(strong, key, startVal, eurVal);
          }
        }
      }

      if (bestEl) {
        bestEl.classList.add('is-best-value');
      }

      for (var j = 0; j < quotedPairs.length; j++) {
        var qp = quotedPairs[j];
        var priceBox = qp.art.querySelector('.price');
        if (!priceBox) continue;
        var meter = priceBox.querySelector('.price-meter');
        if (!meter) {
          meter = document.createElement('div');
          meter.className = 'price-meter';
          meter.setAttribute('aria-hidden', 'true');
          meter.innerHTML = '<span class="price-meter-fill"></span>';
          var rowQ = priceBox.querySelector('.price-row-quoted');
          if (rowQ) {
            rowQ.insertAdjacentElement('afterend', meter);
          } else {
            priceBox.appendChild(meter);
          }
        }
        var mFill = meter.querySelector('.price-meter-fill');
        if (mFill) {
          var ratio = maxVal > bestVal ? Math.max(28, Math.round(100 - ((qp.eur - bestVal) / (maxVal - bestVal)) * 66)) : 100;
          mFill.style.transform = 'scaleX(' + (ratio / 100).toFixed(3) + ')';
        }
      }

      var liveBarEl = document.getElementById('deck-live-bar');
      var liveHeadEl = document.getElementById('deck-live-head');
      var liveTop3El = document.getElementById('deck-live-top3');
      if (liveBarEl && liveHeadEl && liveTop3El) {
        if (quotedCount > 0 && isFinite(bestVal)) {
          liveHeadEl.textContent = formatLtCount(quotedCount) + ' gyvai:';
          var sorted = quotedPairs.slice().sort(function (a, b) { return a.eur - b.eur; }).slice(0, 3);
          liveTop3El.innerHTML = '';
          sorted.forEach(function (item, idx) {
            var h3 = item.art.querySelector('h3');
            var name = h3 ? h3.textContent.trim() : ('#' + (idx + 1));
            if (name.length > 18) name = name.slice(0, 17).trim() + '…';
            var pill = document.createElement('button');
            pill.type = 'button';
            pill.className = 'deck-live-pill' + (idx === 0 ? ' is-best' : '');
            var priceShort = Math.round(item.eur) + ' €';
            pill.textContent = '#' + (idx + 1) + ' ' + name + ' · ' + priceShort;
            pill.addEventListener('click', function () {
              var res = document.getElementById('resultview');
              if (res && res.scrollIntoView) {
                res.scrollIntoView({ behavior: 'smooth', block: 'center' });
              }
              if (item.art.scrollIntoView) {
                item.art.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
              }
              item.art.classList.remove('is-highlighted');
              void item.art.offsetWidth;
              item.art.classList.add('is-highlighted');
              setTimeout(function () { item.art.classList.remove('is-highlighted'); }, 900);
            });
            liveTop3El.appendChild(pill);
          });
          liveBarEl.classList.remove('hidden');
        } else {
          liveBarEl.classList.add('hidden');
        }
      }

      var nextPulseKey = articles.length + ':' + quotedCount;
      if (lastPulseKey && (nextPulseKey !== lastPulseKey || eurChanged)) {
        triggerOffersPulse();
      }
      lastPulseKey = nextPulseKey;
    }

    syncOffersPolish();
    if ('MutationObserver' in window) {
      var polishRaf = 0;
      new MutationObserver(function () {
        if (polishRaf) return;
        polishRaf = requestAnimationFrame(function () {
          polishRaf = 0;
          syncOffersPolish();
        });
      }).observe(cardsHost, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ['data-eur']
      });
    }
  }

  /* 7. Subtilus magnetinis CTA traukos efektas (±3.5px) tik pelei */
  function initMagneticButtons() {
    if (reduceMotion) return;
    if (!window.matchMedia || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    var btns = document.querySelectorAll('header .navcta, .closing .btn, .k-t .btn');
    for (var i = 0; i < btns.length; i++) {
      (function (btn) {
        var rect = null;
        btn.addEventListener('pointerenter', function () {
          rect = btn.getBoundingClientRect();
        });
        btn.addEventListener('pointermove', function (e) {
          if (e.pointerType === 'touch') return;
          if (!rect) rect = btn.getBoundingClientRect();
          if (rect.width < 4 || rect.height < 4) return;
          var nx = (e.clientX - (rect.left + rect.width / 2)) / (rect.width / 2);
          var ny = (e.clientY - (rect.top + rect.height / 2)) / (rect.height / 2);
          var mx = Math.max(-3.5, Math.min(3.5, nx * 3.5));
          var my = Math.max(-3.5, Math.min(3.5, ny * 3.5));
          btn.style.setProperty('--mag-x', mx.toFixed(2) + 'px');
          btn.style.setProperty('--mag-y', my.toFixed(2) + 'px');
        }, { passive: true });
        btn.addEventListener('pointerleave', function () {
          rect = null;
          btn.style.setProperty('--mag-x', '0px');
          btn.style.setProperty('--mag-y', '0px');
        });
      })(btns[i]);
    }
  }

  /* 8. Sklandus garantijų skaičių skaitiklis (.bento-metric) */
  function initMetricCountUps() {
    var nodes = document.querySelectorAll('[data-countup]');
    if (!nodes.length) return;

    function runCount(el) {
      var target = Number(el.getAttribute('data-countup'));
      var suffix = el.getAttribute('data-suffix') || '';
      if (!isFinite(target) || reduceMotion) {
        el.textContent = String(target) + suffix;
        return;
      }
      if (target === 0) {
        el.textContent = '0' + suffix;
        el.classList.add('is-popped');
        return;
      }
      var dur = 720;
      var t0 = performance.now ? performance.now() : Date.now();
      function frame(now) {
        var p = Math.min(1, Math.max(0, (now - t0) / dur));
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased) + suffix;
        if (p < 1) {
          requestAnimationFrame(frame);
        } else {
          el.textContent = String(target) + suffix;
        }
      }
      requestAnimationFrame(frame);
    }

    if (!('IntersectionObserver' in window)) {
      Array.prototype.forEach.call(nodes, runCount);
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        runCount(entry.target);
      });
    }, { threshold: 0.35 });

    Array.prototype.forEach.call(nodes, function (el) { io.observe(el); });
  }

  /* 9. 120 FPS slinkimu valdomos (scroll-scrubbed) transformacijos */
  function initScrollScrub() {
    if (reduceMotion) return;
    var hero = document.querySelector('.intro-stage');
    var stepsEl = document.querySelector('#kaip .steps');
    var bentoEl = document.querySelector('.bento-band');
    if (!hero && !stepsEl && !bentoEl) return;

    var maxKaip = 0;
    var raf = 0;

    function updateScrub() {
      raf = 0;
      var sy = window.scrollY || window.pageYOffset || 0;
      var vh = window.innerHeight || document.documentElement.clientHeight || 800;

      if (hero) {
        var hp = Math.min(1, Math.max(0, sy / 340));
        hero.style.setProperty('--hero-scrub', hp.toFixed(3));
      }

      if (stepsEl) {
        var sr = stepsEl.getBoundingClientRect();
        var startY = vh * 0.88;
        var endY = vh * 0.34;
        var kp = (startY - sr.top) / (startY - endY);
        kp = Math.min(1, Math.max(0, kp));
        if (kp > maxKaip) maxKaip = kp;
        stepsEl.style.setProperty('--kaip-p', maxKaip.toFixed(3));
      }

      if (bentoEl) {
        var br = bentoEl.getBoundingClientRect();
        var norm = ((br.top + br.height * 0.5) - vh * 0.5) / vh;
        norm = Math.max(-1, Math.min(1, norm));
        bentoEl.style.setProperty('--bento-scrub', norm.toFixed(3));
      }
    }

    function requestScrub() {
      if (!raf) raf = requestAnimationFrame(updateScrub);
    }

    window.addEventListener('scroll', requestScrub, { passive: true });
    window.addEventListener('resize', requestScrub, { passive: true });
    updateScrub();
  }

  function boot() {
    initCursorSkyHalo();
    initGlassHeaderAndScroll();
    initProximityGlassAndTilt();
    initFintechFormControls();
    initLiveOffersPolish();
    initMagneticButtons();
    initChoreography();
    initMetricCountUps();
    initScrollScrub();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   2UNO.lt – Švarus 120 FPS pelytės švytėjimas, stiklo efektas ir scroll-reveal
   Išorinis failas (ne įterptinis <script>), atitinka CSP script-src 'self'.
   Neliečia dev išdėstymo, spalvų, tipografijos, skaičiuoklės ar app.js logikos.
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function isMobileTouch() {
    return (window.matchMedia && window.matchMedia('(hover: none), (pointer: coarse)').matches) || window.innerWidth <= 900;
  }

  /* 1. Minkštas mėlynos ir turkio švytėjimas aplink pelę ir lietimą */
  function initCursorHalo() {
    if (!document.body || document.querySelector('.cursor-sky-stage')) return;
    var stage = document.createElement('div');
    stage.className = 'cursor-sky-stage';
    stage.setAttribute('aria-hidden', 'true');
    stage.innerHTML = '<div class="cursor-sky-halo" id="cursor-sky-halo"></div>';
    document.body.prepend(stage);

    var halo = document.getElementById('cursor-sky-halo');
    if (!halo) return;

    var startX = Math.round(window.innerWidth * 0.68);
    var startY = Math.round(window.innerHeight * 0.28);
    halo.style.transform = 'translate3d(' + startX + 'px, ' + startY + 'px, 0)';
    if (isMobileTouch()) halo.classList.add('is-active');
    if (reduceMotion) return;

    var tx = startX, ty = startY, cx = startX, cy = startY, raf = 0;
    var lastTouchTs = 0;

    function tick() {
      cx += (tx - cx) * 0.14;
      cy += (ty - cy) * 0.14;
      halo.style.transform = 'translate3d(' + Math.round(cx) + 'px, ' + Math.round(cy) + 'px, 0)';
      if (Math.abs(tx - cx) > 0.5 || Math.abs(ty - cy) > 0.5) {
        raf = requestAnimationFrame(tick);
      } else {
        raf = 0;
      }
    }

    function nudge(x, y) {
      tx = x;
      ty = y;
      halo.classList.add('is-active');
      if (!raf) raf = requestAnimationFrame(tick);
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      nudge(e.clientX, e.clientY);
    }, { passive: true });

    function onTouch(e) {
      if (!e.touches || !e.touches[0]) return;
      lastTouchTs = Date.now();
      nudge(e.touches[0].clientX, e.touches[0].clientY);
    }
    document.addEventListener('touchstart', onTouch, { passive: true });
    document.addEventListener('touchmove', onTouch, { passive: true });

    window.addEventListener('scroll', function () {
      if (!isMobileTouch() || Date.now() - lastTouchTs <= 700) return;
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, window.scrollY / max));
      nudge(
        Math.round(window.innerWidth * (0.5 + 0.3 * Math.sin(p * Math.PI * 2.4))),
        Math.round(window.innerHeight * (0.28 + 0.28 * Math.cos(p * Math.PI * 1.6)))
      );
    }, { passive: true });
  }

  /* 2. Stiklinio meniu būsena slenkant + progreso linija + slankiojanti kapsulė */
  function initGlassHeader() {
    var header = document.querySelector('header');
    if (!header) return;

    var nav = header.querySelector('nav');
    var glider = null;
    var activeLink = null;
    if (nav) {
      var links = nav.querySelectorAll('a');
      if (links.length) {
        glider = document.createElement('span');
        glider.className = 'nav-glider';
        glider.setAttribute('aria-hidden', 'true');
        nav.prepend(glider);
        activeLink = nav.querySelector('a.current, a[aria-current="page"]') || null;

        function placeGlider(target) {
          if (!glider) return;
          if (!target || window.innerWidth <= 900) {
            glider.classList.remove('is-ready');
            return;
          }
          var nr = nav.getBoundingClientRect();
          var lr = target.getBoundingClientRect();
          glider.style.width = Math.round(lr.width) + 'px';
          glider.style.transform = 'translate3d(' + Math.round(lr.left - nr.left) + 'px, -50%, 0)';
          glider.classList.add('is-ready');
        }

        Array.prototype.forEach.call(links, function (a) {
          a.addEventListener('mouseenter', function () { placeGlider(a); });
          a.addEventListener('focus', function () { placeGlider(a); });
        });
        nav.addEventListener('mouseleave', function () { placeGlider(activeLink); });
        window.addEventListener('resize', function () { placeGlider(activeLink); }, { passive: true });
        if (activeLink) setTimeout(function () { placeGlider(activeLink); }, 60);
      }
    }

    var raf = 0;
    function updateHeader() {
      raf = 0;
      var sy = window.scrollY || window.pageYOffset || 0;
      header.classList.toggle('is-scrolled', sy > 18);
      var max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var p = Math.min(1, Math.max(0, sy / max));
      header.style.setProperty('--scroll-progress', p.toFixed(4));
    }

    window.addEventListener('scroll', function () {
      if (!raf) raf = requestAnimationFrame(updateHeader);
    }, { passive: true });
    updateHeader();
  }

  /* 3. Švelnus šviesos atspindys ant stiklinių kortelių sekant pelytę */
  function initGlassSheen() {
    if (reduceMotion || isMobileTouch()) return;
    var selector = '#formview, .provider, .companies .company, .xuc .c, .hero-art, .cp .hero-shell';
    var tracked = [];

    function scan() {
      var nodes = document.querySelectorAll(selector);
      tracked = [];
      Array.prototype.forEach.call(nodes, function (el) {
        el.classList.add('glass-sheen');
        tracked.push(el);
      });
    }

    scan();
    var cardsEl = document.getElementById('cards');
    if (cardsEl && 'MutationObserver' in window) {
      new MutationObserver(scan).observe(cardsEl, { childList: true });
    }

    var raf = 0, px = -999, py = -999;
    function paint() {
      raf = 0;
      for (var i = 0; i < tracked.length; i++) {
        var el = tracked[i];
        var r = el.getBoundingClientRect();
        var inside = px >= r.left - 24 && px <= r.right + 24 && py >= r.top - 24 && py <= r.bottom + 24;
        if (inside) {
          el.style.setProperty('--mx', Math.round(px - r.left) + 'px');
          el.style.setProperty('--my', Math.round(py - r.top) + 'px');
          el.classList.add('has-sheen');
        } else {
          el.classList.remove('has-sheen');
        }
      }
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      px = e.clientX;
      py = e.clientY;
      if (!raf) raf = requestAnimationFrame(paint);
    }, { passive: true });
  }

  /* 4. Švelnus turinio įplaukimas slenkant žemyn (iš dev) */
  function initScrollReveal() {
    if (reduceMotion || !('IntersectionObserver' in window) || !document.body) return;
    var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, TITLE: 1, NOSCRIPT: 1, HEADER: 1, FOOTER: 1, DIALOG: 1 };
    var items = [];
    Array.prototype.forEach.call(document.body.children, function (el) {
      if (SKIP_TAGS[el.tagName] || el.classList.contains('cursor-sky-stage')) return;
      if ((el.tagName === 'MAIN' || el.tagName === 'DIV') && el.children.length) {
        Array.prototype.forEach.call(el.children, function (child) {
          if (!SKIP_TAGS[child.tagName]) items.push(child);
        });
      } else {
        items.push(el);
      }
    });
    if (!items.length) return;

    var vh = window.innerHeight || document.documentElement.clientHeight;
    var hidden = [];
    items.forEach(function (el) {
      if (el.getBoundingClientRect().top < vh * 0.94) return;
      el.classList.add('reveal');
      hidden.push(el);
    });
    if (!hidden.length) return;

    var io = new IntersectionObserver(function (entries) {
      var step = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        var el = entry.target;
        var delay = Math.min(step++, 3) * 65;
        el.style.transitionDelay = delay ? delay + 'ms' : '';
        el.style.willChange = 'opacity, transform';
        el.classList.add('is-visible');
        setTimeout(function () {
          el.style.willChange = '';
          el.style.transitionDelay = '';
        }, 900 + delay);
      });
    }, { threshold: 0, rootMargin: '0px 0px -4% 0px' });

    hidden.forEach(function (el) { io.observe(el); });
  }

  /* 5. Kompaktiškas suskleidžiamas „3. Papildomi poreikiai“ stalčius (neliečiant app.js) */
  function initCompactExtrasDrawer() {
    var form = document.getElementById('business');
    if (!form || form.querySelector('.extras-collapse')) return;
    var sections = form.querySelectorAll('fieldset.question-section');
    var extrasFieldset = null;
    for (var i = 0; i < sections.length; i++) {
      var leg = sections[i].querySelector('legend');
      if (leg && leg.textContent.indexOf('3.') === 0) {
        extrasFieldset = sections[i];
        break;
      }
    }
    if (!extrasFieldset) return;
    var branches = Array.prototype.slice.call(extrasFieldset.querySelectorAll(':scope > .branch'));
    if (!branches.length) return;

    var legend = extrasFieldset.querySelector('legend');
    var details = document.createElement('details');
    details.className = 'extras-collapse';

    var summary = document.createElement('summary');
    var title = document.createElement('span');
    title.textContent = '3. Papildomi poreikiai';

    var meta = document.createElement('span');
    meta.className = 'extras-meta';
    var countText = document.createElement('span');
    countText.textContent = 'Neprivaloma';
    var chev = document.createElement('span');
    chev.className = 'extras-chevron';
    chev.setAttribute('aria-hidden', 'true');
    meta.appendChild(countText);
    meta.appendChild(chev);

    summary.appendChild(title);
    summary.appendChild(meta);

    var body = document.createElement('div');
    body.className = 'extras-body';
    branches.forEach(function (b) { body.appendChild(b); });

    details.appendChild(summary);
    details.appendChild(body);
    if (legend) legend.style.display = 'none';
    extrasFieldset.appendChild(details);

    function syncCount() {
      var active = body.querySelectorAll('input[type="checkbox"]:checked').length;
      if (active > 0) {
        countText.textContent = active + ' pažymėti';
        meta.classList.add('has-active');
      } else {
        countText.textContent = 'Neprivaloma';
        meta.classList.remove('has-active');
      }
    }
    body.addEventListener('change', syncCount);
    syncCount();
  }

  function boot() {
    initCursorHalo();
    initGlassHeader();
    initCompactExtrasDrawer();
    initGlassSheen();
    initScrollReveal();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

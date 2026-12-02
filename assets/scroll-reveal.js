/* 2UNO scroll-reveal: palaipsniui atsirandantis turinys slenkant puslapį.
   Išorinis failas (ne įterptinis <script>), CSP script-src 'self' jį jau leidžia,
   functions/_middleware.js INLINE_SCRIPT_HASHES masyvo atnaujinti nereikia. */
(function () {
  'use strict';

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, TITLE: 1, NOSCRIPT: 1, HEADER: 1, FOOTER: 1, DIALOG: 1 };
  var MAX_STAGGER_STEPS = 5;
  var STAGGER_MS = 70;

  /* Surenka turinio blokus. Dauguma puslapių visą turinį laiko viename <main>,
     bet kai kurie (pvz. index.html) dalį turinio turi ir šalia <main>, tiesiogiai
     <body> viduje – todėl einama per <body> tiesioginius vaikus, o <main> ar
     bendrą <div> apgaubtą turinį "išskleidžiant" vienu lygiu, kad kiekviena
     reali sekcija taptų atskiru atsirandančiu elementu. */
  function collectItems() {
    var body = document.body;
    if (!body) return [];
    var items = [];
    Array.prototype.forEach.call(body.children, function (el) {
      if (SKIP_TAGS[el.tagName]) return;
      if ((el.tagName === 'MAIN' || el.tagName === 'DIV') && el.children.length) {
        Array.prototype.forEach.call(el.children, function (child) {
          if (!SKIP_TAGS[child.tagName]) items.push(child);
        });
      } else {
        items.push(el);
      }
    });
    return items;
  }

  function init() {
    var items = collectItems();
    if (!items.length) return;

    items.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (Math.min(i, MAX_STAGGER_STEPS) * STAGGER_MS) + 'ms';
    });

    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -8% 0px' });

    items.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

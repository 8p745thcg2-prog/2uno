/* 2UNO scroll-reveal: palaipsniui atsirandantis turinys slenkant puslapį.
   Išorinis failas (ne įterptinis <script>), CSP script-src 'self' jį jau leidžia,
   functions/_middleware.js INLINE_SCRIPT_HASHES masyvo atnaujinti nereikia.
   Sklandumui: blokas pradeda ryškėti vos tik jo viršus pasirodo ekrane (ilgos
   sekcijos nebelieka tuščios), vėlinimas taikomas tik kartu atsirandantiems
   blokams, o will-change laikomas tik animacijos metu. */
(function () {
  'use strict';

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  var SKIP_TAGS = { SCRIPT: 1, STYLE: 1, LINK: 1, META: 1, TITLE: 1, NOSCRIPT: 1, HEADER: 1, FOOTER: 1, DIALOG: 1 };
  var STAGGER_MS = 60;
  var MAX_STAGGER_STEPS = 3;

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

  function show(el, delay) {
    el.style.transitionDelay = delay ? delay + 'ms' : '';
    el.style.willChange = 'opacity, transform';
    el.classList.add('is-visible');
    var done = function (e) {
      if (e && e.target !== el) return;
      el.style.willChange = '';
      el.style.transitionDelay = '';
      el.removeEventListener('transitionend', done);
    };
    el.addEventListener('transitionend', done);
    setTimeout(done, 1200 + (delay || 0));
  }

  function init() {
    var items = collectItems();
    if (!items.length) return;

    if (!('IntersectionObserver' in window)) return;

    var vh = window.innerHeight || document.documentElement.clientHeight;
    var hidden = [];
    items.forEach(function (el) {
      // Jau matomi blokai lieka matomi iškart, be animacijos ir be "mirgėjimo".
      if (el.getBoundingClientRect().top < vh * 0.92) return;
      el.classList.add('reveal');
      hidden.push(el);
    });
    if (!hidden.length) return;

    var io = new IntersectionObserver(function (entries) {
      var step = 0;
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        io.unobserve(entry.target);
        show(entry.target, Math.min(step++, MAX_STAGGER_STEPS) * STAGGER_MS);
      });
    }, { threshold: 0, rootMargin: '0px 0px -6% 0px' });

    hidden.forEach(function (el) { io.observe(el); });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();

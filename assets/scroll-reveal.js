/* ==========================================================================
   2UNO.lt — Trust Choreography & Micro-Interaction Engine (dev-trust)
   Built from scratch: calm, institutional 60/120fps motion without gimmicks.
   1. Sticky header elevation + precision nav underline indicator + Scroll-Spy
   2. Mobile menu auto-close on outside tap or anchor navigation
   3. Staggered GPU scroll-reveal (IntersectionObserver + dynamic MutationObserver)
   4. Tabular metric count-up ([data-countup])
   5. Live calculator UX counters (active extra toggles & visible offers count)
   6. Smooth FAQ accordion expansion
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* 1. Header Elevation, Nav Underline Indicator & Mobile Menu Hygiene */
  function initNavigation() {
    var header = document.querySelector('header');
    if (!header) return;

    function syncScrolled() {
      header.classList.toggle('is-scrolled', window.scrollY > 10);
    }
    syncScrolled();
    window.addEventListener('scroll', syncScrolled, { passive: true });

    var mobileMenu = header.querySelector('details.nav-mobile');
    if (mobileMenu) {
      document.addEventListener('click', function (e) {
        if (mobileMenu.open && !mobileMenu.contains(e.target)) {
          mobileMenu.open = false;
        }
      });
      mobileMenu.querySelectorAll('a').forEach(function (a) {
        a.addEventListener('click', function () {
          mobileMenu.open = false;
        });
      });
    }

    var nav = header.querySelector('nav');
    if (!nav) return;

    var links = Array.prototype.slice.call(nav.querySelectorAll('a:not(.partner-link)'));
    if (!links.length) return;

    var indicator = document.createElement('span');
    indicator.className = 'nav-indicator';
    indicator.setAttribute('aria-hidden', 'true');
    nav.appendChild(indicator);

    var defaultLink = nav.querySelector('a.current, a[aria-current="page"]');
    if (defaultLink && defaultLink.classList.contains('partner-link')) {
      defaultLink = null;
    }
    var activeLink = defaultLink;
    var hoveredLink = null;

    function moveIndicator(target) {
      var el = target || hoveredLink || activeLink;
      if (!el) {
        indicator.classList.remove('is-visible');
        return;
      }
      var navBox = nav.getBoundingClientRect();
      var linkBox = el.getBoundingClientRect();
      if (linkBox.width < 4) {
        indicator.classList.remove('is-visible');
        return;
      }
      var pad = 12;
      var width = Math.max(16, Math.round(linkBox.width - pad * 2));
      var left = Math.round(linkBox.left - navBox.left + pad);
      indicator.style.width = width + 'px';
      indicator.style.transform = 'translate3d(' + left + 'px, 0, 0)';
      indicator.classList.add('is-visible');
    }

    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        hoveredLink = link;
        moveIndicator(link);
      });
      link.addEventListener('focus', function () {
        hoveredLink = link;
        moveIndicator(link);
      });
    });

    nav.addEventListener('mouseleave', function () {
      hoveredLink = null;
      moveIndicator(activeLink);
    });
    nav.addEventListener('focusout', function (e) {
      if (!nav.contains(e.relatedTarget)) {
        hoveredLink = null;
        moveIndicator(activeLink);
      }
    });

    /* Scroll-spy for same-page hash anchors (e.g., #duk on index.html) */
    var spyTargets = [];
    links.forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href.charAt(0) === '#' && href.length > 1) {
        var sec = document.getElementById(href.slice(1));
        if (sec) spyTargets.push({ link: link, section: sec });
      }
    });

    if (spyTargets.length) {
      var spyTicking = false;
      window.addEventListener('scroll', function () {
        if (spyTicking) return;
        spyTicking = true;
        requestAnimationFrame(function () {
          spyTicking = false;
          var threshold = window.innerHeight * 0.36;
          var found = defaultLink;
          for (var i = 0; i < spyTargets.length; i++) {
            var rect = spyTargets[i].section.getBoundingClientRect();
            if (rect.top <= threshold && rect.bottom >= 120) {
              found = spyTargets[i].link;
            }
          }
          if (found !== activeLink) {
            activeLink = found;
            if (!hoveredLink) moveIndicator(activeLink);
          }
        });
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      moveIndicator();
    }, { passive: true });

    requestAnimationFrame(function () {
      moveIndicator();
    });
  }

  /* 2. Staggered Scroll Choreography */
  function initScrollReveal() {
    var selector = [
      '.step',
      '.bento-card',
      '.xcmp .k-tw',
      '.faq-aside',
      '.faq details',
      '.closing',
      '.cta-banner',
      '.xuc .c',
      '.pm-row',
      '.pm-col',
      '.company.ic',
      '.strengths li',
      '.how > div',
      '.tl-step',
      '.trust-strip',
      '.block',
      '.toc'
    ].join(', ');

    if (reduceMotion || !('IntersectionObserver' in window)) {
      document.querySelectorAll(selector).forEach(function (el) {
        el.classList.add('is-inview');
      });
      return;
    }

    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-inview');
          observer.unobserve(entry.target);
        }
      });
    }, {
      rootMargin: '0px 0px -48px 0px',
      threshold: 0.08
    });

    function registerTargets(root) {
      var nodes = (root || document).querySelectorAll(selector);
      var viewportH = window.innerHeight || document.documentElement.clientHeight;
      var parentCounts = new WeakMap();

      nodes.forEach(function (el) {
        if (el.hasAttribute('data-trust-reveal') || el.closest('.authstory')) return;
        el.setAttribute('data-trust-reveal', '');

        var rect = el.getBoundingClientRect();
        if (rect.top < viewportH * 0.92 && rect.bottom > 0) {
          el.classList.add('is-inview');
          return;
        }

        var parent = el.parentElement;
        var idx = parent ? (parentCounts.get(parent) || 0) : 0;
        if (parent) parentCounts.set(parent, idx + 1);
        var delay = Math.min(idx % 4, 3) * 55;
        if (delay > 0) {
          el.style.setProperty('--reveal-delay', delay + 'ms');
        }
        observer.observe(el);
      });
    }

    registerTargets(document);

    var companiesHost = document.getElementById('companies');
    if (companiesHost && 'MutationObserver' in window) {
      new MutationObserver(function () {
        registerTargets(companiesHost);
      }).observe(companiesHost, { childList: true });
    }
  }

  /* 3. Tabular Metric Count-Up */
  function initCountUp() {
    var metrics = document.querySelectorAll('[data-countup]');
    if (!metrics.length || reduceMotion || !('IntersectionObserver' in window)) return;

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        io.unobserve(el);

        var target = Number(el.getAttribute('data-countup'));
        var suffix = el.getAttribute('data-suffix') || '';
        if (!Number.isFinite(target) || target === 0) {
          el.textContent = target + suffix;
          return;
        }

        var duration = 680;
        var start = performance.now();
        function frame(now) {
          var t = Math.min(1, (now - start) / duration);
          var eased = 1 - Math.pow(1 - t, 3);
          el.textContent = Math.round(target * eased) + suffix;
          if (t < 1) requestAnimationFrame(frame);
        }
        requestAnimationFrame(frame);
      });
    }, { threshold: 0.35 });

    metrics.forEach(function (m) {
      io.observe(m);
    });
  }

  /* 4. Live Calculator UX Counters (Extra Drawer & Visible Partner Count) */
  function initWorkspaceEnhancements() {
    var drawer = document.getElementById('extra-drawer');
    var countBadge = document.getElementById('extra-drawer-count');
    if (drawer && countBadge) {
      var checkboxes = Array.prototype.slice.call(
        drawer.querySelectorAll('.toggle-switch input[type="checkbox"]')
      );
      function syncExtraCount() {
        var active = checkboxes.filter(function (cb) { return cb.checked; }).length;
        if (active === 0) {
          countBadge.textContent = 'Pasirenkama';
          countBadge.classList.remove('has-active');
        } else {
          countBadge.textContent = active + (active === 1 ? ' pasirinktas' : ' pasirinkti');
          countBadge.classList.add('has-active');
        }
      }
      checkboxes.forEach(function (cb) {
        cb.addEventListener('change', syncExtraCount);
      });
      syncExtraCount();
    }

    var cardsTrack = document.getElementById('cards');
    var offersCount = document.getElementById('offers-count');
    if (cardsTrack && offersCount) {
      function syncOffersCount() {
        var count = cardsTrack.querySelectorAll('.provider').length;
        if (!count) {
          offersCount.textContent = '';
          return;
        }
        var word = count === 1 ? 'įmonė' : (count >= 2 && count <= 9 ? 'įmonės' : 'įmonių');
        offersCount.textContent = '· ' + count + ' ' + word;
      }
      syncOffersCount();
      if ('MutationObserver' in window) {
        new MutationObserver(syncOffersCount).observe(cardsTrack, { childList: true });
      }
    }
  }

  /* 5. Smooth FAQ Accordion Motion */
  function initSmoothAccordions() {
    if (reduceMotion) return;
    document.querySelectorAll('.faq details').forEach(function (det) {
      var content = det.querySelector('p');
      if (!content || typeof content.animate !== 'function') return;
      det.addEventListener('toggle', function () {
        if (det.open) {
          content.animate(
            [
              { opacity: 0, transform: 'translateY(-4px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 220, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
          );
        }
      });
    });
  }

  function boot() {
    initNavigation();
    initScrollReveal();
    initCountUp();
    initWorkspaceEnhancements();
    initSmoothAccordions();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();

/* ==========================================================================
   2UNO.lt — Kinetic Choreography & Interactive Surface Engine (dev-trust v2)
   1. Live top viewport scroll-progress laser beam (.trust-scroll-beam)
   2. Floating capsule nav pill glider (.nav-pill-glider) + Scroll-Spy
   3. Pointer-tracked radial spotlight refraction ([data-spotlight]) on cards
   4. Scroll-driven vertical emerald timeline spine (#kaip .steps-spine-fill)
   5. Staggered GPU scroll-reveal + dynamic card MutationObserver
   6. Tabular count-up, live extra-drawer & partner counters, smooth FAQ motion
   ========================================================================== */
(function () {
  'use strict';

  var reduceMotion = Boolean(
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );

  /* 1. Top Scroll Progress Laser Beam + Scroll-Driven Timeline Spine */
  function initScrollProgressAndSpine() {
    var beam = document.createElement('div');
    beam.className = 'trust-scroll-beam';
    beam.setAttribute('aria-hidden', 'true');
    document.body.prepend(beam);

    var kaipSteps = document.querySelector('#kaip .steps');
    var spineFill = null;
    if (kaipSteps) {
      spineFill = document.createElement('span');
      spineFill.className = 'steps-spine-fill';
      spineFill.setAttribute('aria-hidden', 'true');
      kaipSteps.prepend(spineFill);
    }

    var ticking = false;
    function update() {
      ticking = false;
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var docHeight = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      var ratio = Math.max(0, Math.min(1, scrollTop / docHeight));
      beam.style.transform = 'scaleX(' + ratio.toFixed(4) + ')';

      if (kaipSteps && spineFill) {
        var rect = kaipSteps.getBoundingClientRect();
        var triggerY = window.innerHeight * 0.68;
        var p = (triggerY - rect.top) / Math.max(1, rect.height);
        var clamped = Math.max(0.12, Math.min(1, p));
        kaipSteps.style.setProperty('--spine-progress', clamped.toFixed(3));
      }
    }

    update();
    window.addEventListener('scroll', function () {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(update);
      }
    }, { passive: true });
    window.addEventListener('resize', update, { passive: true });
  }

  /* 2. Floating Capsule Header & Sliding Pill Glider */
  function initNavigation() {
    var header = document.querySelector('header');
    if (!header) return;

    function syncScrolled() {
      header.classList.toggle('is-scrolled', window.scrollY > 14);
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

    var glider = document.createElement('span');
    glider.className = 'nav-pill-glider';
    glider.setAttribute('aria-hidden', 'true');
    nav.prepend(glider);

    var defaultLink = nav.querySelector('a.current, a[aria-current="page"]');
    if (defaultLink && defaultLink.classList.contains('partner-link')) {
      defaultLink = null;
    }
    var activeLink = defaultLink;
    var hoveredLink = null;

    function moveGlider(target) {
      var el = target || hoveredLink || activeLink;
      if (!el) {
        glider.classList.remove('is-visible');
        return;
      }
      var navBox = nav.getBoundingClientRect();
      var linkBox = el.getBoundingClientRect();
      if (linkBox.width < 4) {
        glider.classList.remove('is-visible');
        return;
      }
      var left = Math.round(linkBox.left - navBox.left);
      var width = Math.round(linkBox.width);
      glider.style.width = width + 'px';
      glider.style.transform = 'translate3d(' + left + 'px, 0, 0)';
      glider.classList.add('is-visible');
    }

    links.forEach(function (link) {
      link.addEventListener('mouseenter', function () {
        hoveredLink = link;
        moveGlider(link);
      });
      link.addEventListener('focus', function () {
        hoveredLink = link;
        moveGlider(link);
      });
    });

    nav.addEventListener('mouseleave', function () {
      hoveredLink = null;
      moveGlider(activeLink);
    });
    nav.addEventListener('focusout', function (e) {
      if (!nav.contains(e.relatedTarget)) {
        hoveredLink = null;
        moveGlider(activeLink);
      }
    });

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
          var threshold = window.innerHeight * 0.38;
          var found = defaultLink;
          for (var i = 0; i < spyTargets.length; i++) {
            var rect = spyTargets[i].section.getBoundingClientRect();
            if (rect.top <= threshold && rect.bottom >= 120) {
              found = spyTargets[i].link;
            }
          }
          if (found !== activeLink) {
            activeLink = found;
            if (!hoveredLink) moveGlider(activeLink);
          }
        });
      }, { passive: true });
    }

    window.addEventListener('resize', function () {
      moveGlider();
    }, { passive: true });

    requestAnimationFrame(function () {
      moveGlider();
    });
  }

  /* 3. Pointer-Tracked Radial Spotlight Refraction on Interactive Surfaces */
  function initPointerSpotlight() {
    if (reduceMotion) return;

    var spotlightSelector = [
      '.trust-kpi',
      '.provider',
      '.step',
      '.bento-card',
      '.company.ic',
      '.xuc .c',
      '.pm-col',
      '.strengths li',
      '.tl-step'
    ].join(', ');

    function tagSpotlights(root) {
      (root || document).querySelectorAll(spotlightSelector).forEach(function (el) {
        if (!el.hasAttribute('data-spotlight')) {
          el.setAttribute('data-spotlight', '');
        }
      });
    }

    tagSpotlights(document);

    ['cards', 'companies'].forEach(function (id) {
      var host = document.getElementById(id);
      if (host && 'MutationObserver' in window) {
        new MutationObserver(function () {
          tagSpotlights(host);
        }).observe(host, { childList: true });
      }
    });

    var activeCard = null;
    var pendingX = 0;
    var pendingY = 0;
    var rafId = 0;

    function applySpotlight() {
      rafId = 0;
      if (!activeCard) return;
      var rect = activeCard.getBoundingClientRect();
      var x = Math.round(pendingX - rect.left);
      var y = Math.round(pendingY - rect.top);
      activeCard.style.setProperty('--mx', x + 'px');
      activeCard.style.setProperty('--my', y + 'px');
    }

    document.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var card = e.target && e.target.closest ? e.target.closest('[data-spotlight]') : null;
      if (!card) {
        activeCard = null;
        return;
      }
      activeCard = card;
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(applySpotlight);
      }
    }, { passive: true });
  }

  /* 4. Staggered Scroll Choreography */
  function initScrollReveal() {
    var selector = [
      '.provider',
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
      rootMargin: '0px 0px -42px 0px',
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
        var delay = Math.min(idx % 3, 2) * 65;
        if (delay > 0) {
          el.style.setProperty('--reveal-delay', delay + 'ms');
        }
        observer.observe(el);
      });
    }

    registerTargets(document);

    ['cards', 'companies'].forEach(function (id) {
      var host = document.getElementById(id);
      if (host && 'MutationObserver' in window) {
        new MutationObserver(function () {
          registerTargets(host);
        }).observe(host, { childList: true });
      }
    });
  }

  /* 5. Tabular Metric Count-Up */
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

        var duration = 760;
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

  /* 6. Live Calculator UX Counters */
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
        offersCount.textContent = count + ' ' + word;
      }
      syncOffersCount();
      if ('MutationObserver' in window) {
        new MutationObserver(syncOffersCount).observe(cardsTrack, { childList: true });
      }
    }
  }

  /* 7. Smooth FAQ Accordion Motion */
  function initSmoothAccordions() {
    if (reduceMotion) return;
    document.querySelectorAll('.faq details').forEach(function (det) {
      var content = det.querySelector('p');
      if (!content || typeof content.animate !== 'function') return;
      det.addEventListener('toggle', function () {
        if (det.open) {
          content.animate(
            [
              { opacity: 0, transform: 'translateY(-6px)' },
              { opacity: 1, transform: 'translateY(0)' }
            ],
            { duration: 250, easing: 'cubic-bezier(0.16, 1, 0.3, 1)' }
          );
        }
      });
    });
  }

  function boot() {
    initScrollProgressAndSpine();
    initNavigation();
    initPointerSpotlight();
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

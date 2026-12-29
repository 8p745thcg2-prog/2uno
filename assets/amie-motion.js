/* 2UNO.lt — Luminous Studio Motion & Interactive Hero Stage (CSP-safe external JS) */
(() => {
  const prefersReduced = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 1. Mount luminous daylight atmosphere once on every page
  if (!document.querySelector('.am-atmosphere')) {
    const atmo = document.createElement('div');
    atmo.className = 'am-atmosphere';
    atmo.setAttribute('aria-hidden', 'true');
    atmo.innerHTML =
      '<div class="am-orb am-orb-sky"></div>' +
      '<div class="am-orb am-orb-aqua"></div>' +
      '<div class="am-orb am-orb-mist"></div>' +
      '<div class="am-orb am-orb-bottom"></div>';
    document.body.prepend(atmo);

    const grain = document.createElement('div');
    grain.className = 'am-grain';
    grain.setAttribute('aria-hidden', 'true');
    atmo.after(grain);
  }

  // 2. Scroll-linked 3D perspective straightening + satellite parallax on hero stage
  const shell = document.getElementById('am-stage-shell');
  const sat1 = document.getElementById('am-sat-1');
  const sat2 = document.getElementById('am-sat-2');
  const sat3 = document.getElementById('am-sat-3');

  if (shell && !prefersReduced) {
    let ticking = false;
    const applyScroll = () => {
      const y = window.scrollY || 0;
      const p = Math.min(1, Math.max(0, y / 420));
      const rx = (1 - p) * 6.5;
      const sc = 0.972 + p * 0.028;
      const ty = (1 - p) * 8;
      shell.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      if (sat1) sat1.style.transform = `translate3d(0, ${(p * -20).toFixed(1)}px, 0)`;
      if (sat2) sat2.style.transform = `translate3d(0, ${(p * -32).toFixed(1)}px, 0)`;
      if (sat3) sat3.style.transform = `translate3d(0, ${(p * -12).toFixed(1)}px, 0)`;
      ticking = false;
    };
    window.addEventListener('scroll', () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(applyScroll);
      }
    }, { passive: true });
    applyScroll();
  }

  // 3. Sliding 3-tab control inside hero stage
  const segTabs = document.getElementById('am-seg-tabs');
  const segPill = document.getElementById('am-seg-pill');
  if (segTabs && segPill) {
    const btns = Array.from(segTabs.querySelectorAll('button[data-tab]'));
    const panels = Array.from(document.querySelectorAll('.am-panel[data-panel]'));
    const movePill = (btn) => {
      if (!btn) return;
      segPill.style.width = `${btn.offsetWidth}px`;
      segPill.style.transform = `translate3d(${btn.offsetLeft - 3}px, 0, 0)`;
    };
    btns.forEach((btn) => {
      btn.addEventListener('click', () => {
        btns.forEach((b) => b.setAttribute('aria-selected', b === btn ? 'true' : 'false'));
        panels.forEach((pl) => pl.classList.toggle('is-active', pl.dataset.panel === btn.dataset.tab));
        movePill(btn);
      });
    });
    const syncActive = () => movePill(btns.find((b) => b.getAttribute('aria-selected') === 'true') || btns[0]);
    window.addEventListener('resize', syncActive, { passive: true });
    window.addEventListener('load', syncActive, { once: true });
    requestAnimationFrame(syncActive);
    setTimeout(syncActive, 180);
  }

  // 4. Interactive demo calculator inside hero stage (neutral service profiles)
  const sDocs = document.getElementById('am-s-docs');
  const sEmp = document.getElementById('am-s-emp');
  const sBank = document.getElementById('am-s-bank');
  if (sDocs && sEmp && sBank) {
    let legalMult = 1;
    let vatMult = 1.18;
    const recalc = () => {
      [sDocs, sEmp, sBank].forEach((el) => {
        const pct = ((Number(el.value) - Number(el.min)) / (Number(el.max) - Number(el.min))) * 100;
        el.style.setProperty('--pct', `${pct}%`);
      });
      const docs = Number(sDocs.value);
      const emp = Number(sEmp.value);
      const bank = Number(sBank.value);
      const vDocs = document.getElementById('am-v-docs');
      const vEmp = document.getElementById('am-v-emp');
      const vBank = document.getElementById('am-v-bank');
      if (vDocs) vDocs.textContent = String(docs);
      if (vEmp) vEmp.textContent = String(emp);
      if (vBank) vBank.textContent = String(bank);

      const base = (85 + docs * 1.45 + emp * 18 + bank * 0.25) * legalMult * vatMult;
      const p1 = document.getElementById('am-p-1');
      const p2 = document.getElementById('am-p-2');
      const p3 = document.getElementById('am-p-3');
      if (p1) p1.textContent = `${Math.round(base * 1.07)} €`;
      if (p2) p2.textContent = `${Math.round(base * 0.97)} €`;
      if (p3) p3.textContent = `${Math.round(base * 0.91)} €`;
    };
    [sDocs, sEmp, sBank].forEach((el) => el.addEventListener('input', recalc));
    document.querySelectorAll('#am-legal-pills button').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#am-legal-pills button').forEach((x) => x.classList.remove('is-on'));
        b.classList.add('is-on');
        legalMult = Number(b.dataset.mult || 1);
        recalc();
      });
    });
    document.querySelectorAll('#am-vat-pills button').forEach((b) => {
      b.addEventListener('click', () => {
        document.querySelectorAll('#am-vat-pills button').forEach((x) => x.classList.remove('is-on'));
        b.classList.add('is-on');
        vatMult = Number(b.dataset.vat || 1);
        recalc();
      });
    });
    recalc();
  }

  // 5. E-Signature selector in tab 3
  const signStatus = document.getElementById('am-sign-status');
  document.querySelectorAll('.am-sign-method').forEach((b) => {
    b.addEventListener('click', () => {
      document.querySelectorAll('.am-sign-method').forEach((x) => x.classList.remove('is-selected'));
      b.classList.add('is-selected');
      if (signStatus) signStatus.textContent = `Pasirinktas būdas: ${b.dataset.method} →`;
    });
  });
})();

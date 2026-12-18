/* ==========================================================================
   VIVEK, BEYOND THE CODE: script.js (Vanilla JS, no libraries)
   1. Config & helpers   2. Project cards   3. Loader   4. Scroll (progress, nav)
   5. Mobile menu        6. Reveals         7. Cursor glow   8. Parallax
   9. Tilt & magnetic    10. Timeline       11. Placeholder links   12. Init
   ========================================================================== */
(() => {
  'use strict';

  /* ---------- 1. Config & helpers ---------- */
  document.documentElement.classList.add('js'); // enables hidden "reveal" states in CSS

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const clamp = (n, min, max) => Math.min(max, Math.max(min, n));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- 2. Project cards ----------
     Add real projects here. When this array has items, they replace the
     "Projects in progress" placeholder cards automatically.
     Example:
       { title: 'My Project', description: 'What it does.', tags: ['HTML', 'CSS', 'JavaScript'],
         image: 'assets/images/my-project.jpg', live: 'https://...', repo: 'https://github.com/...' }
  */
  const PROJECTS = [];

  function createProjectCard(p) {
    const card = document.createElement('article');
    card.className = 'project-card';
    card.setAttribute('data-reveal', '');
    card.setAttribute('data-tilt', '');

    const media = document.createElement('div');
    media.className = 'project-card__media';
    if (p.image) {
      const img = document.createElement('img');
      img.src = p.image; img.alt = p.title + ' preview'; img.loading = 'lazy';
      media.append(img);
    } else {
      media.setAttribute('aria-hidden', 'true');
      media.innerHTML = '<span class="project-card__shape"></span>';
    }

    const body = document.createElement('div');
    body.className = 'project-card__body';
    const h3 = Object.assign(document.createElement('h3'), { className: 'project-card__title', textContent: p.title });
    const desc = Object.assign(document.createElement('p'), { className: 'project-card__desc', textContent: p.description });
    const tags = document.createElement('ul');
    tags.className = 'project-card__tags';
    (p.tags || []).forEach(t => tags.append(Object.assign(document.createElement('li'), { textContent: t })));

    const links = document.createElement('div');
    links.className = 'project-card__links';
    [['Live demo', p.live], ['Source code', p.repo]].forEach(([label, href]) => {
      if (!href) return;
      links.append(Object.assign(document.createElement('a'), { href, textContent: label, target: '_blank', rel: 'noopener noreferrer' }));
    });

    body.append(h3, desc, tags, links);
    card.append(media, body);
    return card;
  }

  function renderProjects() {
    const grid = $('#projectGrid');
    if (!grid || !PROJECTS.length) return;
    grid.replaceChildren(...PROJECTS.map(createProjectCard));
    const heading = $('#projectsTitle');
    if (heading) heading.textContent = 'Selected projects';
  }

  /* ---------- 3. Loader ---------- */
  function runLoader() {
    const loader = $('#loader'), bar = $('#loaderBar'), count = $('#loaderCount');
    let value = 0, pageLoaded = document.readyState === 'complete';
    window.addEventListener('load', () => { pageLoaded = true; });

    const finish = () => {
      document.body.classList.remove('is-loading');
      loader.classList.add('is-done');
      // Hero headline lines slide up one after another
      $$('[data-split]').forEach((el, i) => setTimeout(() => el.classList.add('is-in'), 350 + i * 150));
    };

    if (reduceMotion) { finish(); return; }

    (function tick() {
      // Eases toward 90% on its own, then completes once the page has loaded
      value += (pageLoaded ? 100 - value : 90 - value) * 0.06 + 0.4;
      value = Math.min(value, 100);
      bar.style.width = value + '%';
      count.textContent = Math.round(value);
      if (value >= 99.5) { bar.style.width = '100%'; count.textContent = '100'; setTimeout(finish, 250); }
      else requestAnimationFrame(tick);
    })();
  }

  /* ---------- 4. Scroll: progress bar, nav state, active link ---------- */
  const nav = $('#nav'), progressBar = $('#progressBar');
  const navLinks = $$('[data-nav]'), indicator = $('#navIndicator'), navList = $('#navList');
  let ticking = false;

  function moveIndicator(link) {
    if (!indicator || !link || !navList) return;
    const l = link.getBoundingClientRect(), m = navList.getBoundingClientRect();
    indicator.style.width = l.width + 'px';
    indicator.style.transform = `translateX(${l.left - m.left}px)`;
  }

  function setActive(id) {
    let active = null;
    navLinks.forEach(a => {
      const on = a.getAttribute('href') === '#' + id;
      a.classList.toggle('is-active', on);
      if (on) { a.setAttribute('aria-current', 'true'); active = a; } else a.removeAttribute('aria-current');
    });
    moveIndicator(active);
  }

  function onScroll() {
    const max = document.documentElement.scrollHeight - innerHeight;
    progressBar.style.transform = `scaleX(${max > 0 ? clamp(scrollY / max, 0, 1) : 0})`;
    nav.classList.toggle('is-scrolled', scrollY > 40);
    updateParallax();
    updateTimeline();
    ticking = false;
  }
  const requestScrollFrame = () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } };

  function observeSections() {
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section[id]').forEach(s => io.observe(s));
  }

  /* ---------- 5. Mobile menu ---------- */
  function initMenu() {
    const toggle = $('#navToggle');
    const setOpen = open => {
      document.body.classList.toggle('nav-open', open);
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    toggle.addEventListener('click', () => setOpen(!document.body.classList.contains('nav-open')));
    navLinks.forEach(a => a.addEventListener('click', () => setOpen(false)));
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) { setOpen(false); toggle.focus(); }
    });
    matchMedia('(min-width: 62.01rem)').addEventListener('change', e => { if (e.matches) setOpen(false); });
  }

  /* ---------- 6. Scroll-triggered reveals ---------- */
  function initReveals() {
    const items = $$('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion) { items.forEach(el => el.classList.add('is-in')); return; }

    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach(e => {
        if (!e.isIntersecting) return;
        const el = e.target;
        // Stagger siblings that enter together (headline lines, cards)
        const siblings = [...el.parentElement.children].filter(c => c.hasAttribute('data-reveal'));
        el.style.transitionDelay = Math.max(0, siblings.indexOf(el)) * 110 + 'ms';
        el.classList.add('is-in');
        obs.unobserve(el);
        // Tilt cards must hand their transform back to the tilt effect after revealing
        if (el.hasAttribute('data-tilt')) setTimeout(() => { el.style.transitionDelay = ''; el.removeAttribute('data-reveal'); }, 1300);
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -8% 0px' });

    items.forEach(el => io.observe(el));
  }

  /* ---------- 7. Cursor glow (desktop only) ---------- */
  function initCursor() {
    const glow = $('#cursorGlow');
    if (!glow || !finePointer || reduceMotion) return;
    let x = innerWidth / 2, y = innerHeight / 2, gx = x, gy = y;
    addEventListener('pointermove', e => { x = e.clientX; y = e.clientY; glow.classList.add('is-active'); }, { passive: true });
    document.addEventListener('pointerleave', () => glow.classList.remove('is-active'));
    (function loop() {
      gx += (x - gx) * 0.12; gy += (y - gy) * 0.12;
      glow.style.transform = `translate3d(${gx}px, ${gy}px, 0)`;
      requestAnimationFrame(loop);
    })();
  }

  /* ---------- 8. Subtle parallax ---------- */
  const parallaxEls = $$('[data-parallax]');
  function updateParallax() {
    if (reduceMotion) return;
    parallaxEls.forEach(el => {
      const rect = el.parentElement.getBoundingClientRect();
      if (rect.bottom < -200 || rect.top > innerHeight + 200) return; // skip off-screen
      el.style.transform = `translate3d(0, ${rect.top * parseFloat(el.dataset.parallax) * -1}px, 0)`;
    });
  }

  /* ---------- 9. Tilt cards & magnetic buttons ---------- */
  function initTilt() {
    if (!finePointer || reduceMotion) return;
    $$('[data-tilt]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width - 0.5, py = (e.clientY - r.top) / r.height - 0.5;
        el.style.setProperty('--ry', (px * 8).toFixed(2) + 'deg');
        el.style.setProperty('--rx', (py * -8).toFixed(2) + 'deg');
      });
      el.addEventListener('pointerleave', () => { el.style.setProperty('--rx', '0deg'); el.style.setProperty('--ry', '0deg'); });
    });
  }

  function initMagnetic() {
    if (!finePointer || reduceMotion) return;
    $$('[data-magnetic]').forEach(el => {
      el.addEventListener('pointermove', e => {
        const r = el.getBoundingClientRect();
        const dx = (e.clientX - (r.left + r.width / 2)) * 0.18, dy = (e.clientY - (r.top + r.height / 2)) * 0.25;
        el.style.transform = `translate(${dx}px, ${dy}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 10. Timeline line fills as you scroll ---------- */
  const timeline = $('#timeline'), timelineFill = $('#timelineFill');
  function updateTimeline() {
    if (!timeline || !timelineFill) return;
    const r = timeline.getBoundingClientRect();
    const progress = clamp((innerHeight * 0.6 - r.top) / r.height, 0, 1);
    timelineFill.style.height = progress * 100 + '%';
  }

  /* ---------- 11. Placeholder links ----------
     Any link with data-placeholder shows a friendly note instead of opening
     the wrong page. Delete the data-placeholder attribute once you set the real URL. */
  function initPlaceholders() {
    const toast = $('#toast');
    let timer;
    $$('a[data-placeholder]').forEach(a => a.addEventListener('click', e => {
      e.preventDefault();
      toast.textContent = a.dataset.placeholder;
      toast.classList.add('is-show');
      clearTimeout(timer);
      timer = setTimeout(() => toast.classList.remove('is-show'), 4200);
    }));
  }

  /* ---------- 12. Init ---------- */
  function init() {
    renderProjects();
    const year = $('#year'); if (year) year.textContent = new Date().getFullYear();
    initMenu(); initReveals(); initCursor(); initTilt(); initMagnetic(); initPlaceholders(); observeSections();
    addEventListener('scroll', requestScrollFrame, { passive: true });
    addEventListener('resize', () => { moveIndicator($('[data-nav].is-active')); requestScrollFrame(); });
    onScroll();
    setActive('home');
    runLoader();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();

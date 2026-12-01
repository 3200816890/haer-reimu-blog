(() => {
  'use strict';
  const root = document.documentElement;
  const base = new URL(document.querySelector('meta[name="blog-root"]').content, location.origin);
  const hero = document.querySelector('meta[property="og:image"]')?.content;
  if (hero) root.style.setProperty('--blog-hero', 'url(' + JSON.stringify(hero) + ')');

  const artBase = 'https://hhhuanyan.me/images/oshinoko-transition/';
  const pictures = [
    ['akane-halloween-2025', '42% center'], ['akane-valentine-2026', '63% center'],
    ['project47-kanto', '43% center'], ['project47-kanto-2', '52% center'],
    ['project47-chubu'], ['project47-kinki'], ['project47-hokkaido-okinawa'],
    ['project47-hokkaido-okinawa-2'], ['project47-tohoku'], ['project47-tohoku-2'],
    ['project47-chugoku'], ['project47-shikoku'], ['project47-kyushu'],
    ['akane-kana-work-2026', '50% 34%'], ['akane-whiteday-2026'], ['season3-ogp']
  ];
  const backups = ['desk', 'night', 'library'].map(id => new URL('images/' + id + '.webp', base).href);
  const paths = ['', 'archives/', 'about/', 'friend/'].map(path => new URL(path, base).pathname);
  const key = 'haer:nav-curtain';
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let busy = false;
  const cleanPath = path => path.replace(/(?:index\.html)?\/?$/, '/');
  const artFor = id => artBase + pictures[id][0] + '.jpg';
  const imageCss = url => 'url(' + JSON.stringify(url) + ')';
  const sample = () => {
    const pool = pictures.map((_, index) => index);
    return backups.map(() => pool.splice(Math.floor(Math.random() * pool.length), 1)[0]);
  };
  let next = sample();

  function paint(state, phase) {
    const stage = document.createElement('div');
    stage.className = 'nav-curtain ' + phase;
    stage.setAttribute('aria-hidden', 'true');
    stage.style.setProperty('--entry', state.forward ? '53%' : '-100%');
    stage.style.setProperty('--exit', state.forward ? '-100%' : '53%');
    state.ids.forEach((id, index) => {
      const panel = document.createElement('i');
      panel.style.setProperty('--n', index);
      panel.style.setProperty('--focus', pictures[id][1] || 'center');
      panel.style.backgroundImage = imageCss(artFor(id)) + ',' + imageCss(backups[index]);
      stage.append(panel);
    });
    root.classList.add('nav-wiping');
    document.body.append(stage);
    return stage;
  }
  let arrival;
  try {
    const saved = JSON.parse(sessionStorage.getItem(key) || 'null');
    sessionStorage.removeItem(key);
    if (!reduced.matches && saved && cleanPath(location.pathname) === saved.to &&
        Date.now() - saved.at < 15000 && Array.isArray(saved.ids) && saved.ids.length === 3 &&
        saved.ids.every(id => Number.isInteger(id) && id >= 0 && id < pictures.length)) {
      arrival = saved;
      root.classList.add('nav-wiping');
    }
  } catch { /* Plain navigation still works with browser storage disabled. */ }

  function clearStage() {
    document.querySelectorAll('.nav-curtain').forEach(stage => stage.remove());
    root.classList.remove('nav-wiping');
    busy = false;
  }
  document.addEventListener('DOMContentLoaded', () => {
    const current = cleanPath(location.pathname);
    for (const link of document.querySelectorAll('.sidebar-menu-link-dummy, .main-nav-link-wrap')) {
      const active = cleanPath(link.pathname) === current;
      link.parentElement.classList.toggle('link-active', active && link.matches('.sidebar-menu-link-dummy'));
      if (active) link.setAttribute('aria-current', 'page');
    }
    if (arrival) {
      paint(arrival, 'leave');
      setTimeout(clearStage, 1100);
    }
    const toggle = document.querySelector('#main-nav-toggle');
    if (toggle) {
      toggle.tabIndex = 0;
      toggle.setAttribute('aria-label', '展开导航');
      toggle.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); toggle.click(); }
      });
    }
    const prepare = () => {
      if (reduced.matches || navigator.connection?.saveData) return;
      for (const id of next) { const img = new Image(); img.fetchPriority = 'low'; img.src = artFor(id); }
    };
    if ('requestIdleCallback' in window) requestIdleCallback(prepare, { timeout: 2200 });
    else setTimeout(prepare, 900);
  });
  document.addEventListener('error', event => {
    const img = event.target;
    if (!(img instanceof HTMLImageElement) || !img.closest('#header, .post-cover, .post-nav-img')) return;
    if (img.src === backups[0]) return;
    img.removeAttribute('data-src');
    img.src = backups[0];
  }, true);
  document.addEventListener('click', event => {
    const link = event.target.closest?.('.main-nav-link-wrap, .sidebar-menu-link-dummy');
    if (!link || reduced.matches || event.defaultPrevented || event.button !== 0 ||
        event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || link.target === '_blank') return;
    const target = new URL(link.href);
    const from = paths.indexOf(cleanPath(location.pathname));
    const to = paths.indexOf(cleanPath(target.pathname));
    if (target.origin !== location.origin || to < 0 || from === to) return;
    if (busy) { event.preventDefault(); return; }
    const state = { ids: next, to: paths[to], at: Date.now(), forward: from < 0 || to > from };
    try { sessionStorage.setItem(key, JSON.stringify(state)); } catch { return; }
    event.preventDefault();
    busy = true;
    paint(state, 'enter');
    setTimeout(() => location.assign(target.href), 875);
  }, true);
  window.addEventListener('pageshow', event => {
    if (event.persisted) { clearStage(); next = sample(); }
  });
})();

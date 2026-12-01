(() => {
  const current = document.querySelector('meta[name="site-version"]')?.content;
  const root = document.querySelector('meta[name="blog-root"]')?.content;
  if (!root || !current) return;
  const key = 'haer:last-auto-reload';
  let checking = false;
  async function check() {
    if (document.hidden || checking) return;
    checking = true;
    try {
      const response = await fetch(root + 'site-version.json', { cache: 'no-store' });
      if (!response.ok) return;
      const { version } = await response.json();
      if (!version || version === current || sessionStorage.getItem(key) === version) return;
      sessionStorage.setItem(key, version);
      const notice = document.createElement('div');
      notice.className = 'site-update-notice';
      notice.setAttribute('role', 'status');
      notice.textContent = '站点已更新，正在刷新…';
      document.body.append(notice);
      setTimeout(() => location.reload(), 900);
    } catch { /* Reading the current page also works offline. */ }
    finally { checking = false; }
  }
  document.addEventListener('visibilitychange', check);
  setInterval(check, 45000);
})();

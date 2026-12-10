(function initBackground3D() {
  const canvas = document.getElementById('h3d-bg');
  if (!canvas) return;
  if (navigator.deviceMemory && navigator.deviceMemory <= 2) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const docEl = document.documentElement;
  const isMobile = window.matchMedia('(max-width: 960px)').matches;
  const hero = document.querySelector('.h3d');

  let bgScene = null;
  let darkZones = [];
  let lastTone = -1;
  let heroCovers = false;
  let ticking = false;

  const getScrollProgress = () => {
    const maxScroll = Math.max(1, docEl.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, (window.pageYOffset || 0) / maxScroll));
  };

  function syncTone() {
    if (!bgScene) return;
    const midY = window.innerHeight * 0.5;
    let isDark = 0;
    for (const el of darkZones) {
      const r = el.getBoundingClientRect();
      if (r.top <= midY && r.bottom >= midY) {
        isDark = 1;
        break;
      }
    }
    if (isDark !== lastTone) {
      lastTone = isDark;
      bgScene.setTone(isDark);
    }
  }

  function syncHeroPause() {
    if (!hero || !bgScene) return;
    const r = hero.getBoundingClientRect();
    const covers = r.top <= 160 && r.bottom >= window.innerHeight - 4;
    if (covers !== heroCovers) {
      heroCovers = covers;
      if (covers) bgScene.pause();
      else bgScene.resume();
    }
  }

  function onScrollOrResize() {
    if (!bgScene || ticking) return;
    ticking = true;
    requestAnimationFrame(() => {
      ticking = false;
      bgScene.setScroll(getScrollProgress(), 1);
      syncTone();
      syncHeroPause();
    });
  }

  async function mount() {
    try {
      const sceneUrl = new URL(canvas.getAttribute('data-scene'), window.location.href).href;
      const mod = await import(sceneUrl);
      bgScene = await mod.initScene({
        canvas,
        container: canvas,
        reduceMotion: false,
        isMobile,
        showFocal: false,
        density: 0.45,
      });
      if (!bgScene) return;
      window.__h3dBg = bgScene;
      darkZones = Array.from(document.querySelectorAll('[data-h3d-tone="dark"]'));
      bgScene.setScroll(getScrollProgress(), 1);
      syncTone();
      syncHeroPause();
      docEl.classList.add('h3d-bg-on');

      if (hero && 'IntersectionObserver' in window) {
        new IntersectionObserver(
          (entries) => {
            docEl.classList.toggle('h3d-soft', entries[0].intersectionRatio < 0.5);
          },
          { threshold: [0, 0.25, 0.5, 0.75, 1] }
        ).observe(hero);
      }

      window.addEventListener('scroll', onScrollOrResize, { passive: true });
      window.addEventListener('resize', onScrollOrResize, { passive: true });
    } catch (err) {
      console.warn('Ambient background 3D skipped:', err);
    }
  }

  let started = false;
  function schedule() {
    if (started) return;
    started = true;
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(mount, { timeout: 2000 });
      else mount();
    }, 450);
  }

  try {
    new PerformanceObserver((list, obs) => {
      if (list.getEntriesByName('first-contentful-paint').length) {
        obs.disconnect();
        schedule();
      }
    }).observe({ type: 'paint', buffered: true });
  } catch {}
  setTimeout(schedule, 3200);
})();

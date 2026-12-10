(function initHero3D() {
  const hero = document.querySelector('.h3d');
  if (!hero) return;

  const q = (sel, root = hero) => root.querySelector(sel);
  const qa = (sel, root = hero) => Array.from(root.querySelectorAll(sel));

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile =
    window.matchMedia('(max-width: 960px)').matches ||
    (navigator.deviceMemory && navigator.deviceMemory <= 2);

  let globalScroll = 0;
  let heroScroll = 0;
  let sceneHandle = null;

  function syncScroll() {
    if (sceneHandle) sceneHandle.setScroll(globalScroll, heroScroll);
  }

  function mountSpline(url) {
    const slot = q('.h3d__spline');
    if (!slot || !url) return;
    if (!customElements.get('spline-viewer')) {
      const s = document.createElement('script');
      s.type = 'module';
      s.src = 'https://unpkg.com/@splinetool/viewer@1.9.59/build/spline-viewer.js';
      document.head.appendChild(s);
    }
    if (!slot.querySelector('spline-viewer')) {
      slot.innerHTML = `<spline-viewer url="${url}" loading-anim-type="spinner-small-dark"></spline-viewer>`;
    }
    hero.classList.add('h3d-spline-on');
  }

  // Bind HUD buttons immediately so they never depend on animation init
  qa('.hud-pill').forEach((btn) => {
    btn.addEventListener('click', () => {
      qa('.hud-pill').forEach((b) => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      const mode = btn.getAttribute('data-3d-mode');
      if (mode === 'spline') {
        const splineUrl = hero.getAttribute('data-spline-url');
        if (splineUrl) mountSpline(splineUrl);
      } else {
        hero.classList.remove('h3d-spline-on');
        if (sceneHandle) sceneHandle.setMode(mode);
      }
    });
  });

  // Deferred Three.js scene mount after FCP (exact REA hero3d.js pattern)
  async function loadScene() {
    try {
      const sceneUrl = new URL(hero.getAttribute('data-scene'), window.location.href).href;
      const mod = await import(sceneUrl);
      sceneHandle = await mod.initScene({
        canvas: q('.h3d__scene'),
        container: hero,
        reduceMotion,
        isMobile,
        showFocal: true,
        density: 1,
      });

      if (!sceneHandle) {
        hero.classList.add('h3d-no-webgl');
        return;
      }

      window.__h3dScene = sceneHandle;
      syncScroll();
      hero.classList.add('h3d-scene-on');

      if ('IntersectionObserver' in window) {
        new IntersectionObserver(
          (entries) => {
            if (entries[0].isIntersecting) sceneHandle.resume();
            else sceneHandle.pause();
          },
          { threshold: 0 }
        ).observe(hero);
      }
    } catch (err) {
      console.warn('Hero 3D scene skipped:', err);
      hero.classList.add('h3d-no-webgl');
    }
  }

  let sceneStarted = false;
  function scheduleScene() {
    if (sceneStarted) return;
    sceneStarted = true;
    setTimeout(() => {
      if ('requestIdleCallback' in window) requestIdleCallback(loadScene, { timeout: 1500 });
      else loadScene();
    }, 220);
  }

  try {
    new PerformanceObserver((list, obs) => {
      if (list.getEntriesByName('first-contentful-paint').length) {
        obs.disconnect();
        scheduleScene();
      }
    }).observe({ type: 'paint', buffered: true });
  } catch {}
  setTimeout(scheduleScene, 2600);

  const Motion = window.Motion;
  if (!Motion) return;

  const { animate, scroll, stagger, spring } = Motion;

  scroll((progress) => {
    globalScroll = progress;
    syncScroll();
  });

  scroll(
    (progress) => {
      heroScroll = progress;
      syncScroll();
    },
    { target: hero, offset: ['start start', 'end start'] }
  );

  // Split-character helper (exact REA hero3d.js pattern)
  function splitText(el, charClass) {
    const text = el.textContent.trim();
    el.setAttribute('aria-label', text);
    el.textContent = '';
    const frag = document.createDocumentFragment();
    const words = text.split(' ');

    words.forEach((word, wi) => {
      const wSpan = document.createElement('span');
      wSpan.className = 'word';
      wSpan.setAttribute('aria-hidden', 'true');
      Array.from(word).forEach((ch) => {
        const cSpan = document.createElement('span');
        cSpan.className = charClass;
        cSpan.textContent = ch;
        if (!reduceMotion) cSpan.style.opacity = '0';
        wSpan.appendChild(cSpan);
      });
      frag.appendChild(wSpan);
      if (wi < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });

    el.appendChild(frag);
  }

  const nameEl = q('[data-split]');
  if (nameEl) splitText(nameEl, 'ch');

  const welcomeEl = q('.h3d__welcome');
  if (welcomeEl) splitText(welcomeEl, 'wch');

  if (reduceMotion) return;

  const easeOutSmooth = [0.2, 0.7, 0.2, 1];
  const rScale = Math.max(1, parseFloat(getComputedStyle(q('.h3d__name')).fontSize) / 66);
  const wScale = Math.max(1, parseFloat(getComputedStyle(q('.h3d__welcome')).fontSize) / 24);
  const chars = qa('.h3d__name .ch');
  const tagline = q('.h3d__tagline');
  const badge = q('.h3d__badge');
  const lead = q('.h3d__lead');
  const actions = q('.h3d__actions');
  const facts = q('.h3d__facts');
  const cue = q('.h3d__cue');

  animate(
    '.h3d__welcome .wch',
    { opacity: [0, 1], y: [20 * wScale, 0] },
    { delay: stagger(0.03, { startDelay: 0.12 }), duration: 0.55, ease: easeOutSmooth }
  );

  const nameDelay = stagger(0.026, { startDelay: 0.45 });
  animate(
    chars,
    { y: [56 * rScale, 0], scale: [0.82, 1], rotate: [6, 0] },
    { type: spring, stiffness: 150, damping: 15, delay: nameDelay }
  );
  animate(
    chars,
    isMobile ? { opacity: [0, 1] } : { opacity: [0, 1], filter: ['blur(12px)', 'blur(0px)'] },
    { duration: 0.7, ease: 'easeOut', delay: nameDelay }
  );

  const afterTitle = 0.48 + chars.length * 0.025;
  if (tagline) {
    tagline.style.clipPath = 'inset(-12px 100% -12px -12px)';
    animate(
      tagline,
      {
        clipPath: ['inset(-12px 100% -12px -12px)', 'inset(-12px -12px -12px -12px)'],
        x: [-10 * rScale, 0],
      },
      { duration: 1.05, delay: afterTitle, ease: [0.6, 0.05, 0.2, 1] }
    );
  }

  if (badge) {
    animate(
      badge,
      { opacity: [0, 1], scale: [0.7, 1], y: [14 * rScale, 0] },
      { delay: afterTitle + 0.45, duration: 0.45, ease: easeOutSmooth }
    );
  }

  [lead, actions, facts].forEach((el, idx) => {
    if (!el) return;
    animate(el, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: afterTitle + 0.55 + idx * 0.08, ease: easeOutSmooth });
  });

  if (cue) {
    scroll(animate(cue, { opacity: [1, 0] }, { ease: 'linear' }), {
      target: hero,
      offset: ['start start', '140px start'],
    });
  }

  const idleStart = (afterTitle + 1.6) * 1000;
  let heroVisible = true;
  const idleAnims = [];
  const toggleIdle = (play) => idleAnims.forEach((a) => (play ? a.play() : a.pause()));

  setTimeout(() => {
    idleAnims.push(
      animate(chars, { y: [0, -4 * rScale, 0] }, { duration: 3.4, ease: 'easeInOut', repeat: Infinity, delay: stagger(0.08) })
    );
    idleAnims.push(
      animate('.h3d__welcome .wch', { y: [0, -4 * wScale, 0] }, { duration: 3.4, ease: 'easeInOut', repeat: Infinity, delay: stagger(0.1) })
    );

    const pulseOrange = () => {
      if (!heroVisible || document.hidden) {
        setTimeout(pulseOrange, 1000);
        return;
      }
      animate(
        chars,
        { color: ['#f37021', '#ffd9bd', '#f37021'] },
        { delay: stagger(0.03), duration: 0.9, ease: 'easeInOut' }
      ).finished.then(() => setTimeout(pulseOrange, 4200));
    };
    pulseOrange();

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
          toggleIdle(heroVisible && !document.hidden);
        },
        { threshold: 0.05 }
      ).observe(hero);
    }

    document.addEventListener('visibilitychange', () => toggleIdle(heroVisible && !document.hidden));
  }, idleStart);

  if (!isMobile && chars.length) {
    const offsets = chars.map(() => ({ x: 0, y: 0 }));
    let px = -9999;
    let py = -9999;
    let queued = false;

    const updateRepel = () => {
      queued = false;
      chars.forEach((ch, idx) => {
        const rect = ch.getBoundingClientRect();
        const cx = rect.left + rect.width / 2 - offsets[idx].x;
        const cy = rect.top + rect.height / 2 - offsets[idx].y;
        const dx = cx - px;
        const dy = cy - py;
        const dist = Math.hypot(dx, dy) || 1;
        const force = Math.max(0, 1 - dist / (165 * rScale));
        offsets[idx].x = (dx / dist) * force * 15 * rScale;
        offsets[idx].y = (dy / dist) * force * 11 * rScale;
        ch.style.translate = force ? `${offsets[idx].x.toFixed(1)}px ${offsets[idx].y.toFixed(1)}px` : '';
      });
    };

    const queueRepel = () => {
      if (!queued) {
        queued = true;
        requestAnimationFrame(updateRepel);
      }
    };

    setTimeout(() => {
      window.addEventListener(
        'pointermove',
        (e) => {
          if (e.pointerType === 'touch') return;
          const r = hero.getBoundingClientRect();
          if (e.clientY < r.top || e.clientY > r.bottom) {
            px = -9999;
            py = -9999;
          } else {
            px = e.clientX;
            py = e.clientY;
          }
          queueRepel();
        },
        { passive: true }
      );
      hero.addEventListener('pointerleave', () => {
        px = -9999;
        py = -9999;
        queueRepel();
      });
    }, idleStart);
  }
})();

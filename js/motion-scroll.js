import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';
import { initHeroUniverse, initAmbientUniverse, initClosingObject } from './universe-scene.js?v=cdu17';

(function initMotionAndScroll() {
  const reduceMotion = Boolean(window.__reduceMotion);
  gsap.registerPlugin(ScrollTrigger);

  // 1. Floating Nav Scroll State + Edify Dynamic 3D Fog Tone
  const nav = document.querySelector('.nav');
  const darkZones = Array.from(document.querySelectorAll('[data-h3d-tone="dark"]'));
  let ambientApi = null;
  let lastTone = -1;
  const onScrollUI = () => {
    const y = window.scrollY || 0;
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    const norm = Math.min(1, y / max);
    if (nav) nav.classList.toggle('is-scrolled', y > 36);
    if (ambientApi) {
      ambientApi.setScroll(norm);
      const mid = window.innerHeight * 0.5;
      let tone = 0;
      for (const el of darkZones) {
        const r = el.getBoundingClientRect();
        if (r.top <= mid && r.bottom >= mid) {
          tone = 1;
          break;
        }
      }
      if (tone !== lastTone) {
        lastTone = tone;
        ambientApi.setTone(tone);
      }
    }
  };
  window.addEventListener('scroll', onScrollUI, { passive: true });
  onScrollUI();

  // 2. Lenis Smooth Scrolling
  let lenis = null;
  if (!reduceMotion) {
    lenis = new Lenis({
      duration: 1.08,
      easing: (t) => 1 - Math.pow(1 - t, 4),
      smoothWheel: true,
    });
    lenis.on('scroll', () => {
      ScrollTrigger.update();
      onScrollUI();
    });
    gsap.ticker.add((time) => lenis.raf(time * 1000));
    gsap.ticker.lagSmoothing(0);
  }

  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash.length <= 1) return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    if (lenis) lenis.scrollTo(target, { offset: -86 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // 3. Lazy-mounted Three.js Scenes (Hero Core + Ambient Scroll Field + Closing Object)
  const heroEl = document.querySelector('.hero');
  const heroCanvas = document.querySelector('.hero__canvas');
  let heroApi = null;

  const mount3D = () => {
    if (heroEl && heroCanvas) {
      heroApi = initHeroUniverse(heroCanvas, heroEl);
      document.querySelectorAll('.node-tag').forEach((tag) => {
        tag.addEventListener('mouseenter', () => {
          const key = tag.getAttribute('data-node');
          document.querySelectorAll('.node-tag').forEach((t) => t.classList.remove('is-active'));
          tag.classList.add('is-active');
          if (heroApi) heroApi.highlightNode(key);
        });
        tag.addEventListener('mouseleave', () => {
          tag.classList.remove('is-active');
          if (heroApi) heroApi.highlightNode(null);
        });
      });
    }
    const bgCanvas = document.getElementById('h3d-bg');
    if (bgCanvas) {
      ambientApi = initAmbientUniverse(bgCanvas);
      if (ambientApi && heroEl && 'IntersectionObserver' in window) {
        new IntersectionObserver(
          (entries) => {
            if (entries[0].intersectionRatio > 0.75) ambientApi.pause();
            else ambientApi.resume();
          },
          { threshold: [0, 0.75, 1] }
        ).observe(heroEl);
      }
    }
    const closingEl = document.querySelector('.final-cta');
    const closingCanvas = document.querySelector('.final-cta__canvas');
    if (closingEl && closingCanvas) initClosingObject(closingCanvas, closingEl);
  };

  if ('requestIdleCallback' in window) requestIdleCallback(mount3D, { timeout: 900 });
  else setTimeout(mount3D, 120);

  // 4. Edify-Style Split-Character Hero Reveal + Motion One Wave + Pointer Repel + Card 3D Tilt
  if (!reduceMotion) {
    const M = window.Motion;
    const heroChars = [];
    const accentChars = [];
    document.querySelectorAll('.hero__line > span').forEach((lineSpan) => {
      const isAccent = Boolean(lineSpan.closest('.hero__line--accent'));
      const txt = lineSpan.textContent.trim();
      lineSpan.setAttribute('aria-label', txt);
      lineSpan.textContent = '';
      txt.split(' ').forEach((word, wi, arr) => {
        const wEl = document.createElement('span');
        wEl.className = 'hero-word';
        wEl.setAttribute('aria-hidden', 'true');
        Array.from(word).forEach((ch) => {
          const cEl = document.createElement('span');
          cEl.className = 'hero-ch';
          cEl.textContent = ch;
          wEl.appendChild(cEl);
          heroChars.push(cEl);
          if (isAccent) accentChars.push(cEl);
        });
        lineSpan.appendChild(wEl);
        if (wi < arr.length - 1) lineSpan.appendChild(document.createTextNode(' '));
      });
    });

    const pillEl = document.querySelector('.hero__pill');
    const scriptEl = document.querySelector('.hero__script');
    if (M && M.animate) {
      const isMob = window.matchMedia('(max-width: 960px)').matches;

      // Set initial elevated position before drop so letters cleanly fall into place on open
      heroChars.forEach((ch, idx) => {
        ch.style.opacity = '0';
        const rot = idx % 2 === 0 ? -14 : 12;
        const dropY = -88 - (idx % 3) * 14;
        ch.style.transform = `translateY(${dropY}px) rotate(${rot}deg) scale(1.14)`;
      });
      if (pillEl) {
        M.animate(pillEl, { opacity: [0, 1], y: [-24, 0], scale: [0.92, 1] }, { duration: 0.55, ease: [0.2, 0.7, 0.2, 1] });
      }

      // Gravity falling letters with individual varied tilt + crisp spring settle
      heroChars.forEach((ch, idx) => {
        const rot = idx % 2 === 0 ? -14 : 12;
        const dropY = -88 - (idx % 3) * 14;
        const charDelay = 0.08 + idx * 0.032;
        M.animate(
          ch,
          { y: [dropY, 0], rotate: [rot, 0], scale: [1.14, 1] },
          { type: M.spring, stiffness: 195, damping: 12, mass: 0.88, delay: charDelay }
        );
        M.animate(
          ch,
          isMob ? { opacity: [0, 1] } : { opacity: [0, 1], filter: ['blur(10px)', 'blur(0px)'] },
          { duration: 0.48, ease: 'easeOut', delay: charDelay }
        );
      });

      if (scriptEl) {
        M.animate(
          scriptEl,
          { clipPath: ['inset(-8px 100% -8px -8px)', 'inset(-8px -8px -8px -8px)'], x: [-12, 0] },
          { duration: 1.05, delay: 0.78, ease: [0.6, 0.05, 0.2, 1] }
        );
      }

      // Edify periodic shimmer wave on "We Automate." + occasional character pop spark
      let heroActive = true;
      if (heroEl && 'IntersectionObserver' in window) {
        new IntersectionObserver((entries) => { heroActive = entries[0].isIntersecting; }, { threshold: 0.05 }).observe(heroEl);
      }
      const runWave = () => {
        if (!heroActive || document.hidden || !accentChars.length) {
          setTimeout(runWave, 1400);
          return;
        }
        M.animate(
          accentChars,
          { color: ['#f37021', '#ffd9bf', '#f37021'] },
          { delay: M.stagger(0.038), duration: 0.9, ease: 'easeInOut' }
        ).finished.then(() => setTimeout(runWave, 3800));
      };
      setTimeout(runWave, 1700);
      setInterval(() => {
        if (!heroActive || document.hidden || !heroChars.length) return;
        const ch = heroChars[(Math.random() * heroChars.length) | 0];
        M.animate(
          ch,
          { scale: [1, 1.32, 1], y: [0, -5, 0] },
          { duration: 0.75, ease: 'easeOut' }
        );
      }, 2400);
    } else {
      gsap.from(heroChars, {
        y: -86,
        scale: 1.12,
        rotate: (i) => (i % 2 === 0 ? -12 : 11),
        opacity: 0,
        duration: 0.9,
        stagger: 0.032,
        ease: 'bounce.out',
        clearProps: 'transform,opacity',
      });
    }

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      // Subtle magnetic CTA buttons
      document.querySelectorAll('[data-magnetic]').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.22;
          const y = (e.clientY - r.top - r.height / 2) * 0.22;
          btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
        });
      });

      // Edify acc.js + JakartaRun 3D Perspective Tilt & Cursor Spotlight on Cards
      document.querySelectorAll('.bento-card, .project-card, .service-pill-card').forEach((card) => {
        card.addEventListener('pointermove', (e) => {
          const r = card.getBoundingClientRect();
          const px = ((e.clientX - r.left) / r.width) * 100;
          const py = ((e.clientY - r.top) / r.height) * 100;
          card.style.setProperty('--mx', `${px.toFixed(1)}%`);
          card.style.setProperty('--my', `${py.toFixed(1)}%`);
          const dx = px / 100 - 0.5;
          const dy = py / 100 - 0.5;
          card.style.transition = 'border-color 0.22s, box-shadow 0.28s';
          card.style.transform = `perspective(950px) rotateY(${(dx * 6).toFixed(2)}deg) rotateX(${(-dy * 6).toFixed(2)}deg) translateY(-4px)`;
        });
        card.addEventListener('pointerleave', () => {
          card.style.transition = 'transform 0.35s ease, border-color 0.22s, box-shadow 0.28s';
          card.style.transform = '';
        });
      });

      // Edify hero3d.js cursor-repel micro-physics on hero characters
      if (heroEl && heroChars.length) {
        const offsets = heroChars.map(() => ({ x: 0, y: 0 }));
        let mx = -9999;
        let my = -9999;
        let queued = false;
        const applyRepel = () => {
          queued = false;
          heroChars.forEach((ch, idx) => {
            const rect = ch.getBoundingClientRect();
            const cx = rect.left + rect.width / 2 - offsets[idx].x;
            const cy = rect.top + rect.height / 2 - offsets[idx].y;
            const dx = cx - mx;
            const dy = cy - my;
            const dist = Math.hypot(dx, dy) || 1;
            const force = Math.max(0, 1 - dist / 150);
            offsets[idx].x = (dx / dist) * force * 11;
            offsets[idx].y = (dy / dist) * force * 8;
            ch.style.translate = force ? `${offsets[idx].x.toFixed(1)}px ${offsets[idx].y.toFixed(1)}px` : '';
          });
        };
        setTimeout(() => {
          window.addEventListener(
            'pointermove',
            (e) => {
              const r = heroEl.getBoundingClientRect();
              if (e.clientY < r.top || e.clientY > r.bottom) {
                mx = -9999;
                my = -9999;
              } else {
                mx = e.clientX;
                my = e.clientY;
              }
              if (!queued) {
                queued = true;
                requestAnimationFrame(applyRepel);
              }
            },
            { passive: true }
          );
          heroEl.addEventListener('pointerleave', () => {
            mx = -9999;
            my = -9999;
            if (!queued) {
              queued = true;
              requestAnimationFrame(applyRepel);
            }
          });
        }, 1100);
      }
    }
  }

  // 5. ScrollTrigger Hero -> Ecosystem Camera Transition
  if (heroEl && !reduceMotion) {
    ScrollTrigger.create({
      trigger: heroEl,
      start: 'top top',
      end: 'bottom top',
      scrub: true,
      onUpdate: (self) => {
        if (heroApi) heroApi.setScroll(self.progress);
      },
    });
  }

  // 6. 5-Stage Business Progression Cards
  const storySteps = Array.from(document.querySelectorAll('.story-step'));
  function activateStoryStage(stageNum) {
    storySteps.forEach((s) => s.classList.toggle('is-active', Number(s.dataset.stage) === stageNum));
  }
  storySteps.forEach((step) => {
    const n = Number(step.dataset.stage);
    step.addEventListener('click', () => activateStoryStage(n));
  });

  // 7. Process Timeline Connecting Rail Animation
  const timelineEl = document.querySelector('.timeline');
  const timelineFill = document.querySelector('.timeline__fill');
  if (timelineEl && timelineFill && !reduceMotion) {
    gsap.fromTo(
      timelineFill,
      { scaleY: 0.12 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: timelineEl,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: true,
        },
      }
    );
  }

  // 8. Project Card Image Parallax (Desktop)
  if (!reduceMotion && window.innerWidth > 960) {
    document.querySelectorAll('.project-card__media img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -6 },
        {
          yPercent: 6,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.project-card'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }
  // 9. JakartaRun Multi-Beat Staggered Card Choreography on 9-Card Service Grid
  const catalogEl = document.getElementById('services-catalog');
  const replayCatalogBtn = document.getElementById('replay-catalog-btn');
  if (catalogEl && !reduceMotion) {
    let settleTimer = null;
    const playCatalogReveal = () => {
      if (settleTimer) clearTimeout(settleTimer);
      catalogEl.classList.remove('is-jk-animate');
      catalogEl.classList.add('is-jk-armed');
      void catalogEl.offsetWidth;
      catalogEl.classList.add('is-jk-animate');
      // Release fill-mode after choreography completes so 3D tilt hover works cleanly
      settleTimer = setTimeout(() => {
        catalogEl.classList.remove('is-jk-armed', 'is-jk-animate');
      }, 1850);
    };

    let playedOnScroll = false;
    const rect = catalogEl.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.9 && rect.bottom > 0) {
      playedOnScroll = true;
      playCatalogReveal();
    } else if ('IntersectionObserver' in window) {
      catalogEl.classList.add('is-jk-armed');
      const obs = new IntersectionObserver(
        (entries) => {
          if (entries[0].isIntersecting && !playedOnScroll) {
            playedOnScroll = true;
            playCatalogReveal();
            obs.disconnect();
          }
        },
        { threshold: 0.14 }
      );
      obs.observe(catalogEl);
    }

    if (replayCatalogBtn) {
      replayCatalogBtn.addEventListener('click', () => {
        playedOnScroll = true;
        playCatalogReveal();
      });
    }
  }
})();

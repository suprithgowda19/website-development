import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';
import { initHeroSculpture, initContactCopperSurface } from './universe-scene.js?v=lux8';

(function initMotionAndScroll() {
  const reduceMotion = Boolean(window.__reduceMotion || document.documentElement.dataset.motion === 'reduced');
  gsap.registerPlugin(ScrollTrigger);

  // 1. Minimal Navigation Scroll State & Active Section Link Tracking
  const nav = document.getElementById('site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const sections = ['services', 'work', 'ecosystem', 'process', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const onScrollUI = () => {
    const y = window.scrollY || 0;
    if (nav) nav.classList.toggle('is-scrolled', y > 28);

    const mid = window.innerHeight * 0.4;
    let activeId = '';
    for (const sec of sections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        activeId = sec.id;
        break;
      }
    }
    navLinks.forEach((a) => {
      const target = (a.getAttribute('href') || '').replace('#', '');
      a.classList.toggle('is-active', target === activeId);
    });
  };
  window.addEventListener('scroll', onScrollUI, { passive: true });
  onScrollUI();

  // 2. Lenis Smooth Scrolling
  let lenis = null;
  if (!reduceMotion) {
    lenis = new Lenis({
      duration: 1.05,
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
    if (lenis) lenis.scrollTo(target, { offset: -64 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // 3. Subtle Desktop Atelier Cursor Ring
  const cursorRing = document.getElementById('cursor-ring');
  const canHoverFine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (cursorRing && canHoverFine && !reduceMotion) {
    let cx = -100, cy = -100, tx = -100, ty = -100;
    let activeLoop = false;

    const tickCursor = () => {
      cx += (tx - cx) * 0.18;
      cy += (ty - cy) * 0.18;
      const offset = cursorRing.classList.contains('is-view') ? 34 : cursorRing.classList.contains('is-active') ? 20 : 9;
      cursorRing.style.transform = `translate3d(${(cx - offset).toFixed(1)}px, ${(cy - offset).toFixed(1)}px, 0)`;
      if (Math.abs(tx - cx) > 0.2 || Math.abs(ty - cy) > 0.2) requestAnimationFrame(tickCursor);
      else activeLoop = false;
    };

    window.addEventListener('pointermove', (e) => {
      tx = e.clientX;
      ty = e.clientY;
      if (!cursorRing.classList.contains('is-visible')) {
        cx = tx;
        cy = ty;
        cursorRing.classList.add('is-visible');
      }
      if (!activeLoop) {
        activeLoop = true;
        requestAnimationFrame(tickCursor);
      }

      const viewTarget = e.target.closest('[data-cursor="view"]');
      const interactiveTarget = e.target.closest('a, button, [data-magnetic]');
      if (viewTarget) {
        cursorRing.classList.add('is-view');
        cursorRing.classList.remove('is-active');
        cursorRing.textContent = 'VIEW';
      } else if (interactiveTarget) {
        cursorRing.classList.add('is-active');
        cursorRing.classList.remove('is-view');
        cursorRing.textContent = '';
      } else {
        cursorRing.classList.remove('is-active', 'is-view');
        cursorRing.textContent = '';
      }
    }, { passive: true });
  }

  // 4. Lazy-Mount Three.js Obsidian Chrome & Contact Copper Surfaces
  const heroEl = document.getElementById('top');
  const heroCanvas = document.getElementById('hero-canvas');
  let heroApi = null;

  const mount3D = () => {
    if (heroEl && heroCanvas) heroApi = initHeroSculpture(heroCanvas, heroEl);
    const contactEl = document.getElementById('contact');
    const contactCanvas = document.getElementById('contact-canvas');
    if (contactEl && contactCanvas) initContactCopperSurface(contactCanvas, contactEl);
  };
  if ('requestIdleCallback' in window) requestIdleCallback(mount3D, { timeout: 550 });
  else setTimeout(mount3D, 90);

  // 5. Staggered Architectural Hero Entrance + Magnetic Buttons
  if (!reduceMotion) {
    const M = window.Motion;
    const reveals = Array.from(document.querySelectorAll('.hero__reveal'));
    const eyebrowEl = document.querySelector('.hero__eyebrow');
    const subEl = document.querySelector('.hero__sub');
    const actionsEl = document.querySelector('.hero__actions');
    const metaBarEl = document.querySelector('.hero__meta-bar');

    if (M && M.animate && reveals.length) {
      if (eyebrowEl) M.animate(eyebrowEl, { opacity: [0, 1], y: [-10, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
      reveals.forEach((el, idx) => {
        el.style.transform = 'translateY(112%)';
        M.animate(
          el,
          { transform: ['translateY(112%)', 'translateY(0%)'] },
          { duration: 0.78, delay: 0.06 + idx * 0.1, ease: [0.16, 1, 0.3, 1] }
        );
      });
      if (subEl) M.animate(subEl, { opacity: [0, 1], y: [14, 0] }, { duration: 0.55, delay: 0.36, ease: [0.22, 1, 0.36, 1] });
      if (actionsEl) M.animate(actionsEl, { opacity: [0, 1], y: [12, 0] }, { duration: 0.5, delay: 0.46, ease: [0.22, 1, 0.36, 1] });
      if (metaBarEl) M.animate(metaBarEl, { opacity: [0, 1] }, { duration: 0.6, delay: 0.54, ease: 'easeOut' });
    }

    if (canHoverFine) {
      document.querySelectorAll('[data-magnetic]').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.18;
          const y = (e.clientY - r.top - r.height / 2) * 0.18;
          btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
        });
      });
    }
  }

  // 6. Coordinated Scroll Choreography (Hero depth + Gallery reveal & parallax + Statement + Process)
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

  const statementEl = document.querySelector('[data-reveal-text]');
  if (statementEl && !reduceMotion) {
    gsap.fromTo(
      statementEl,
      { y: 24, opacity: 0.25 },
      {
        y: 0,
        opacity: 1,
        duration: 0.85,
        ease: 'power3.out',
        scrollTrigger: {
          trigger: statementEl,
          start: 'top 86%',
          once: true,
        },
      }
    );
  }

  if (!reduceMotion && window.innerWidth > 960) {
    document.querySelectorAll('[data-parallax-media]').forEach((frame) => {
      gsap.fromTo(
        frame,
        { clipPath: 'inset(6% 0% 0% 0%)' },
        {
          clipPath: 'inset(0% 0% 0% 0%)',
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: frame,
            start: 'top 84%',
            once: true,
          },
        }
      );
      const img = frame.querySelector('img');
      if (img) {
        gsap.fromTo(
          img,
          { yPercent: -3.5 },
          {
            yPercent: 3.5,
            ease: 'none',
            scrollTrigger: {
              trigger: frame.closest('.gallery-item'),
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          }
        );
      }
    });

    const overlapHead = document.querySelector('.gallery-item__overlap-head');
    if (overlapHead) {
      gsap.fromTo(
        overlapHead,
        { y: 18 },
        {
          y: -14,
          ease: 'none',
          scrollTrigger: {
            trigger: overlapHead.closest('.gallery-item'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    const procGiant = document.querySelector('.proc-giant');
    if (procGiant) {
      gsap.fromTo(
        procGiant,
        { y: 24 },
        {
          y: -16,
          ease: 'none',
          scrollTrigger: {
            trigger: procGiant.closest('#process'),
            start: 'top bottom',
            end: 'center center',
            scrub: true,
          },
        }
      );
    }
  }

  const procRail = document.getElementById('process-rail');
  const procFill = document.getElementById('process-rail-fill');
  if (procRail && procFill && !reduceMotion) {
    gsap.fromTo(
      procFill,
      { scaleX: 0.2 },
      {
        scaleX: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: procRail,
          start: 'top 76%',
          end: 'bottom 58%',
          scrub: true,
        },
      }
    );
  }
})();

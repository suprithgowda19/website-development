import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';
import { initHeroSculpture, initContactCopperSurface } from './universe-scene.js?v=lux2';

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
    if (lenis) lenis.scrollTo(target, { offset: -70 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // 3. Lazy-Mount Three.js Liquid Chrome & Contact Copper Surfaces
  const heroEl = document.getElementById('top');
  const heroCanvas = document.getElementById('hero-canvas');
  let heroApi = null;

  const mount3D = () => {
    if (heroEl && heroCanvas) {
      heroApi = initHeroSculpture(heroCanvas, heroEl);
    }
    const contactEl = document.getElementById('contact');
    const contactCanvas = document.getElementById('contact-canvas');
    if (contactEl && contactCanvas) {
      initContactCopperSurface(contactCanvas, contactEl);
    }
  };
  if ('requestIdleCallback' in window) requestIdleCallback(mount3D, { timeout: 600 });
  else setTimeout(mount3D, 90);

  // 4. Staggered Architectural Hero Entrance + Magnetic Buttons
  if (!reduceMotion) {
    const M = window.Motion;
    const reveals = Array.from(document.querySelectorAll('.hero__reveal'));
    const eyebrowEl = document.querySelector('.hero__eyebrow');
    const subEl = document.querySelector('.hero__sub');
    const actionsEl = document.querySelector('.hero__actions');
    const stampEl = document.querySelector('.scroll-stamp');

    if (M && M.animate && reveals.length) {
      if (eyebrowEl) M.animate(eyebrowEl, { opacity: [0, 1], y: [-12, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
      reveals.forEach((el, idx) => {
        el.style.transform = 'translateY(112%)';
        M.animate(
          el,
          { transform: ['translateY(112%)', 'translateY(0%)'] },
          { duration: 0.72, delay: 0.08 + idx * 0.11, ease: [0.16, 1, 0.3, 1] }
        );
      });
      if (subEl) M.animate(subEl, { opacity: [0, 1], y: [16, 0] }, { duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] });
      if (actionsEl) M.animate(actionsEl, { opacity: [0, 1], y: [14, 0] }, { duration: 0.5, delay: 0.48, ease: [0.22, 1, 0.36, 1] });
      if (stampEl) M.animate(stampEl, { opacity: [0, 1] }, { duration: 0.6, delay: 0.56, ease: 'easeOut' });
    }

    if (window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
      document.querySelectorAll('[data-magnetic]').forEach((btn) => {
        btn.addEventListener('pointermove', (e) => {
          const r = btn.getBoundingClientRect();
          const x = (e.clientX - r.left - r.width / 2) * 0.2;
          const y = (e.clientY - r.top - r.height / 2) * 0.2;
          btn.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
        });
        btn.addEventListener('pointerleave', () => {
          btn.style.transform = '';
        });
      });
    }
  }

  // 5. Hero Scroll-Driven Depth Transition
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

  // 6. Portfolio Image Subtle Vertical Parallax (Desktop)
  if (!reduceMotion && window.innerWidth > 960) {
    document.querySelectorAll('[data-parallax-media] img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -3.5 },
        {
          yPercent: 3.5,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.gallery-item'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }

  // 7. Process Horizontal Progress Bar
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

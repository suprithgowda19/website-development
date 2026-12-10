/* ==========================================================================
   Parallax Scroll Engine
   Reverse-engineered via REA from paralx-website (Lenis + GSAP ScrollTrigger)
   and templatemo_612_parallax_starter (viewport-centered translate3d layers)
   ========================================================================== */
import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';

(function initParallaxEngine() {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion) return;

  // 1. Native Viewport-Center Parallax Layers (always runs immediately, 0 dependencies)
  const parallaxBgs = Array.from(document.querySelectorAll('.parallax-bg'));
  let isDesktop = window.innerWidth > 768;
  let ticking = false;

  function updateParallaxBgs() {
    ticking = false;
    if (!isDesktop || !parallaxBgs.length) return;
    const vh = window.innerHeight;
    for (const bg of parallaxBgs) {
      const section = bg.parentElement;
      if (!section) continue;
      const rect = section.getBoundingClientRect();
      if (rect.bottom < -350 || rect.top > vh + 350) continue;

      const speed = parseFloat(bg.getAttribute('data-speed')) || 0.45;
      const sectionCenterY = rect.top + rect.height / 2;
      const offset = sectionCenterY - vh / 2;
      const totalTravel = vh + rect.height;
      const normalized = Math.max(-1, Math.min(1, offset / (totalTravel / 2)));
      const shift = normalized * (vh * speed);
      bg.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0)`;
    }
  }

  function queueParallax() {
    if (!ticking) {
      ticking = true;
      requestAnimationFrame(updateParallaxBgs);
    }
  }

  window.addEventListener('scroll', queueParallax, { passive: true });
  window.addEventListener('resize', () => {
    isDesktop = window.innerWidth > 768;
    if (isDesktop) updateParallaxBgs();
    else {
      parallaxBgs.forEach((bg) => {
        bg.style.transform = 'translate3d(0, 0, 0)';
      });
    }
  });
  updateParallaxBgs();

  // 2. Lenis Smooth Inertia Scrolling + GSAP ScrollTrigger (shared gsap-core instance)
  gsap.registerPlugin(ScrollTrigger);

  const lenis = new Lenis({
    duration: 1.1,
    easing: (t) => 1 - Math.pow(1 - t, 4),
    smoothWheel: true,
  });

  lenis.on('scroll', () => {
    ScrollTrigger.update();
    queueParallax();
  });

  const onTick = (time) => lenis.raf(time * 1000);
  gsap.ticker.add(onTick);
  gsap.ticker.lagSmoothing(0);
  window.__lenis = lenis;

  // Smooth anchor scrolling with fixed header offset (-72px)
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a[href^="#"]');
    if (!a) return;
    const hash = a.getAttribute('href');
    if (!hash || hash.length <= 1) return;
    const target = document.querySelector(hash);
    if (!target) return;
    e.preventDefault();
    lenis.scrollTo(target, { offset: -72 });
  });

  // 3. GSAP ScrollTrigger Scrubbed Depth & Clip-Path Reveals
  const mm = gsap.matchMedia();

  mm.add('(min-width: 769px)', () => {
    const heroImg = document.querySelector('.h3d__bg img');
    if (heroImg) {
      gsap.fromTo(
        heroImg,
        { yPercent: -6, scale: 1.08 },
        {
          yPercent: 18,
          scale: 1.16,
          ease: 'none',
          scrollTrigger: {
            trigger: '.h3d',
            start: 'top top',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    }

    document.querySelectorAll('[data-parallax-y]').forEach((el) => {
      const amt = Number(el.getAttribute('data-parallax-y')) || 16;
      gsap.fromTo(
        el,
        { yPercent: -amt },
        {
          yPercent: amt,
          ease: 'none',
          scrollTrigger: {
            trigger: el.closest('section') || el,
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  });

  document.querySelectorAll('[data-reveal]').forEach((el) => {
    const type = el.getAttribute('data-reveal');
    const delay = Number(el.getAttribute('data-delay') || 0);
    const triggerConfig = { trigger: el, start: 'top 92%', once: true };

    if (type === 'image') {
      gsap.fromTo(
        el,
        { clipPath: 'inset(18% 0% 0% 0%)' },
        { clipPath: 'inset(0% 0% 0% 0%)', duration: 1.05, ease: 'expo.out', delay, scrollTrigger: triggerConfig }
      );
      const img = el.querySelector('img');
      if (img) {
        gsap.from(img, { scale: 1.14, duration: 1.35, ease: 'expo.out', delay, scrollTrigger: triggerConfig });
      }
    } else if (type === 'up') {
      gsap.from(el, { y: 26, duration: 0.9, ease: 'expo.out', delay, scrollTrigger: triggerConfig });
    }
  });
})();

import Lenis from 'https://cdn.jsdelivr.net/npm/lenis@1.1.18/+esm';
import { gsap } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/index.js';
import { ScrollTrigger } from 'https://cdn.jsdelivr.net/npm/gsap@3.12.5/ScrollTrigger.js';
import { initHeroEcosystem, initContactCopperSurface } from './universe-scene.js?v=twf3';

(function initMotionAndScroll() {
  const reduceMotion = Boolean(window.__reduceMotion || document.documentElement.dataset.motion === 'reduced');
  gsap.registerPlugin(ScrollTrigger);

  // 1. Navigation Scroll Blur & Active Link Tracking
  const nav = document.getElementById('site-nav');
  const navLinks = Array.from(document.querySelectorAll('.nav__link'));
  const observedSections = ['services', 'work', 'process', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const onScrollUI = () => {
    const y = window.scrollY || 0;
    if (nav) nav.classList.toggle('is-scrolled', y > 32);

    const mid = window.innerHeight * 0.4;
    let activeId = '';
    for (const sec of observedSections) {
      const r = sec.getBoundingClientRect();
      if (r.top <= mid && r.bottom >= mid) {
        activeId = sec.id;
        break;
      }
    }
    navLinks.forEach((a) => {
      const href = (a.getAttribute('href') || '').replace('#', '');
      a.classList.toggle('is-active', href === activeId);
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
    if (lenis) lenis.scrollTo(target, { offset: -74 });
    else target.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
  });

  // 3. Lazy-Mount Three.js Ecosystem & Contact Copper Surface
  const heroEl = document.getElementById('top');
  const heroCanvas = document.getElementById('hero-canvas');
  let heroApi = null;

  const mountScenes = () => {
    if (heroEl && heroCanvas) {
      heroApi = initHeroEcosystem(heroCanvas, heroEl);
      document.querySelectorAll('[data-hero-node]').forEach((btn) => {
        const activate = () => {
          const key = btn.getAttribute('data-hero-node');
          document.querySelectorAll('[data-hero-node]').forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          if (heroApi) heroApi.highlightNode(key);
        };
        btn.addEventListener('mouseenter', activate);
        btn.addEventListener('click', activate);
      });
    }

    const contactEl = document.getElementById('contact');
    const contactCanvas = document.getElementById('contact-canvas');
    if (contactEl && contactCanvas) {
      initContactCopperSurface(contactCanvas, contactEl);
    }
  };

  if ('requestIdleCallback' in window) requestIdleCallback(mountScenes, { timeout: 600 });
  else setTimeout(mountScenes, 90);

  // 4. Cinematic Staggered Architectural Hero Entrance
  if (!reduceMotion) {
    const M = window.Motion;
    const reveals = Array.from(document.querySelectorAll('.hero__reveal'));
    const metaEl = document.querySelector('.hero__meta');
    const subEl = document.querySelector('.hero__sub');
    const actionsEl = document.querySelector('.hero__actions');
    const inspectEl = document.querySelector('.hero__inspect');

    if (M && M.animate && reveals.length) {
      if (metaEl) M.animate(metaEl, { opacity: [0, 1], y: [-14, 0] }, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
      reveals.forEach((el, idx) => {
        el.style.transform = 'translateY(112%)';
        M.animate(
          el,
          { transform: ['translateY(112%)', 'translateY(0%)'] },
          { duration: 0.72, delay: 0.08 + idx * 0.11, ease: [0.16, 1, 0.3, 1] }
        );
      });
      if (subEl) M.animate(subEl, { opacity: [0, 1], y: [18, 0] }, { duration: 0.55, delay: 0.38, ease: [0.22, 1, 0.36, 1] });
      if (actionsEl) M.animate(actionsEl, { opacity: [0, 1], y: [16, 0] }, { duration: 0.52, delay: 0.48, ease: [0.22, 1, 0.36, 1] });
      if (inspectEl) M.animate(inspectEl, { opacity: [0, 1], y: [14, 0] }, { duration: 0.52, delay: 0.55, ease: [0.22, 1, 0.36, 1] });
    }

    // Subtle magnetic pull on primary interactive CTAs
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

  // 5. Hero Scroll-Driven Ecosystem Separation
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

  // 6. Section 03 Story Storytelling & 7-Pillar Constellation Progression
  const chapters = Array.from(document.querySelectorAll('.story-chapter'));
  const constellationEl = document.getElementById('constellation-viz');
  const stageLabelEl = document.getElementById('constellation-stage-label');
  const pillarNodes = Array.from(document.querySelectorAll('.c-node'));

  const STAGE_MAP = {
    1: { label: 'STAGE 01 · BUILD FOUNDATION', lit: ['websites', 'forms'] },
    2: { label: 'STAGE 02 · CONNECT SYSTEMS', lit: ['websites', 'forms', 'payments', 'records'] },
    3: { label: 'STAGE 03 · AUTOMATE EXECUTION', lit: ['websites', 'forms', 'payments', 'records', 'communication', 'automation'] },
    4: { label: 'STAGE 04 · UNIFIED SCALE', lit: ['websites', 'forms', 'payments', 'communication', 'records', 'automation', 'dashboards'] },
  };

  function setStoryStage(stageNum) {
    const info = STAGE_MAP[stageNum] || STAGE_MAP[1];
    chapters.forEach((ch) => ch.classList.toggle('is-active', Number(ch.dataset.storyStage) === stageNum));
    if (constellationEl) constellationEl.setAttribute('data-active-stage', String(stageNum));
    if (stageLabelEl) stageLabelEl.textContent = info.label;
    pillarNodes.forEach((node) => {
      node.classList.toggle('is-lit', info.lit.includes(node.dataset.pillar));
    });
  }

  chapters.forEach((ch) => {
    const num = Number(ch.dataset.storyStage);
    ch.addEventListener('click', () => setStoryStage(num));
    ch.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setStoryStage(num);
      }
    });
    if (!reduceMotion) {
      ScrollTrigger.create({
        trigger: ch,
        start: 'top 62%',
        end: 'bottom 42%',
        onEnter: () => setStoryStage(num),
        onEnterBack: () => setStoryStage(num),
      });
    }
  });

  // 7. Section 06 Typographic Statement Parallax Drift
  const statementEl = document.getElementById('statement-parallax');
  if (statementEl && !reduceMotion && window.innerWidth > 768) {
    gsap.fromTo(
      statementEl,
      { xPercent: -3 },
      {
        xPercent: 3,
        ease: 'none',
        scrollTrigger: {
          trigger: statementEl.closest('section'),
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        },
      }
    );
  }

  // 8. Section 07 Portfolio Media Subtle Scroll Parallax
  if (!reduceMotion && window.innerWidth > 960) {
    document.querySelectorAll('.work-row__media img').forEach((img) => {
      gsap.fromTo(
        img,
        { yPercent: -4 },
        {
          yPercent: 4,
          ease: 'none',
          scrollTrigger: {
            trigger: img.closest('.work-row'),
            start: 'top bottom',
            end: 'bottom top',
            scrub: true,
          },
        }
      );
    });
  }

  // 9. Section 08 Process Spine & Illuminated Numerals
  const railEl = document.getElementById('process-rail');
  const railFill = document.getElementById('process-rail-fill');
  const procStages = Array.from(document.querySelectorAll('.process-stage'));
  if (railEl && railFill && !reduceMotion) {
    gsap.fromTo(
      railFill,
      { scaleY: 0.14 },
      {
        scaleY: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: railEl,
          start: 'top 72%',
          end: 'bottom 68%',
          scrub: true,
        },
      }
    );
    procStages.forEach((st) => {
      ScrollTrigger.create({
        trigger: st,
        start: 'top 70%',
        onEnter: () => st.classList.add('is-lit'),
      });
    });
  } else {
    procStages.forEach((st) => st.classList.add('is-lit'));
  }
})();

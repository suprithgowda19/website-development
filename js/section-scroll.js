const main = document.getElementById('main');
const toggle = document.getElementById('layered-scroll-toggle');
const sections = [...(main?.querySelectorAll(':scope > section') || [])];
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const stops = new Map();
let navigate = (top) => window.scrollTo({ top, behavior: reducedMotion.matches ? 'instant' : 'smooth' });

export const anchorFor = (section) => stops.get(section) || section;

export function pageTop(element) {
  const section = element.closest('main > section');
  const stop = stops.get(section);
  const top = element.getBoundingClientRect().top;
  return window.scrollY + (stop ? stop.getBoundingClientRect().top + top - section.getBoundingClientRect().top : top);
}

export function setSectionNavigator(callback) {
  navigate = callback;
}

const sizeLayer = (section) => section.style.setProperty('--layer-height', `${section.offsetHeight}px`);
const sizes = new ResizeObserver((entries) => entries.forEach(({ target }) => sizeLayer(target)));
for (const section of sections) {
  const stop = document.createElement('div');
  stop.setAttribute('aria-hidden', 'true');
  section.before(stop);
  stops.set(section, stop);
  sizeLayer(section);
  sizes.observe(section);
}

function updateMode() {
  const choice = new URL(location.href).searchParams.get('scroll');
  const enabled = choice === 'layered' ||
    (choice !== 'standard' && !reducedMotion.matches &&
      !window.__reduceMotion && document.documentElement.dataset.motion !== 'reduced');
  main?.classList.toggle('has-scroll-layers', enabled);
  if (toggle) {
    toggle.hidden = false;
    toggle.setAttribute('aria-pressed', String(enabled));
    toggle.querySelector('[data-scroll-status]').textContent = enabled ? 'On' : 'Off';
  }
}

toggle?.addEventListener('click', () => {
  const url = new URL(location.href);
  url.searchParams.set('scroll', main.classList.contains('has-scroll-layers') ? 'standard' : 'layered');
  history.replaceState(history.state, '', url);
  updateMode();
});
reducedMotion.addEventListener('change', updateMode);
updateMode();

main?.addEventListener('focusin', (event) => {
  if (!main.classList.contains('has-scroll-layers')) return;
  const section = event.target.closest('main > section');
  if (!stops.has(section)) return;
  const next = stops.get(sections[sections.indexOf(section) + 1]);
  if (next && next.getBoundingClientRect().top < event.target.getBoundingClientRect().bottom) {
    window.scrollTo({ top: Math.max(0, pageTop(event.target) - 88), behavior: 'instant' });
  }
});

document.addEventListener('click', (event) => {
  if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return;
  const link = event.target.closest('a[href^="#"]');
  const hash = link?.hash;
  if (!hash || hash === '#') return;
  const target = document.getElementById(hash.slice(1));
  if (!target) return;
  event.preventDefault();
  if (link.classList.contains('skip-link')) {
    target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }
  navigate(Math.max(0, pageTop(target) - 64));
});

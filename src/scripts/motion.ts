const easeReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function revealAll(root: ParentNode) {
  root.querySelectorAll('.reveal, .reveal-group, .reveal-stagger').forEach((el) => {
    el.classList.add('show');
    staggerChildren(el);
    revealNestedStaggers(el);
  });
  root.querySelectorAll('.hero-enter').forEach((el, i) => {
    (el as HTMLElement).style.setProperty('--stagger', String(i));
    el.classList.add('show');
  });
}

function staggerChildren(container: Element) {
  if (!container.classList.contains('reveal-stagger')) return;
  container.querySelectorAll(':scope > *').forEach((child, i) => {
    (child as HTMLElement).style.setProperty('--stagger', String(i));
    child.classList.add('show');
  });
}

function revealNestedStaggers(container: Element) {
  container.querySelectorAll('.reveal-stagger').forEach((nested) => {
    if (nested === container) return;
    nested.classList.add('show');
    staggerChildren(nested);
  });
}

export function initSmoothScroll() {
  document.addEventListener('click', (event) => {
    const link = (event.target as Element).closest('a[href^="#"]');
    if (!link) return;
    const hash = link.getAttribute('href');
    if (!hash || hash === '#') return;
    const target = document.querySelector(hash);
    if (!target) return;
    event.preventDefault();
    target.scrollIntoView({ behavior: easeReduced() ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', hash);
  });
}

export function initHeaderScroll() {
  const header = document.querySelector('header');
  if (!header || easeReduced()) return;
  const onScroll = () => header.classList.toggle('is-scrolled', window.scrollY > 12);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });
}

export function initReveal() {
  document.querySelectorAll('.hero-enter').forEach((el, i) => {
    (el as HTMLElement).style.setProperty('--stagger', String(i));
    el.classList.add('show');
  });

  const targets = document.querySelectorAll('.reveal, .reveal-stagger');
  if (easeReduced() || !('IntersectionObserver' in window)) {
    revealAll(document);
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const el = entry.target;
        el.classList.add('show');
        staggerChildren(el);
        revealNestedStaggers(el);
        observer.unobserve(el);
      }
    },
    { rootMargin: '0px 0px -7% 0px', threshold: 0.08 },
  );

  targets.forEach((el) => observer.observe(el));
}

export function initMotion() {
  initSmoothScroll();
  initHeaderScroll();
  initReveal();
}
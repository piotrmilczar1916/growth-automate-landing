const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const phaseDuration = 2500;

function followPanels(section: HTMLElement) {
  const tabs = section.querySelector<HTMLElement>('.tabs')!;
  const links = Array.from(tabs.querySelectorAll('a'));
  const panels = section.querySelectorAll('article');

  function activate(link: HTMLAnchorElement) {
    tabs.querySelector('[aria-current]')?.removeAttribute('aria-current');
    link.setAttribute('aria-current', 'location');
    const { left, right } = link.getBoundingClientRect();
    const bounds = tabs.getBoundingClientRect();
    if (left < bounds.left || right > bounds.right) {
      tabs.scrollBy({
        left: (left + right - bounds.left - bounds.right) / 2,
        behavior: reducedMotion.matches ? 'instant' : 'smooth',
      });
    }
  }

  activate(links[0]);
  // Wąski pas w środku widocznej części ekranu działa także dla paneli wyższych niż okno.
  let observer: IntersectionObserver;
  function observePanels() {
    observer?.disconnect();
    const top = Math.floor((window.innerHeight + document.querySelector('header')!.offsetHeight + tabs.offsetHeight) / 2);
    observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const link = links.find(item => item.hash === `#${entry.target.id}`);
        if (link) activate(link);
      }
    }, { rootMargin: `-${top}px 0px -${window.innerHeight - top - 1}px 0px` });
    panels.forEach(panel => observer.observe(panel));
  }
  observePanels();
  window.addEventListener('resize', observePanels);
}

function setupDemo(demo: HTMLElement) {
  const toggle = demo.querySelector<HTMLButtonElement>('.toggle')!;
  const replay = demo.querySelector<HTMLButtonElement>('.replay')!;
  const animations: Animation[] = [];
  let visible = false;
  let paused = false;
  let ended = false;

  // Wszystkie czasy wejść i wyjść liczymy od początku tej samej demonstracji.
  demo.querySelectorAll<HTMLElement>('[data-in], [data-out]').forEach(item => {
    if (item.dataset.in) {
      animations.push(item.animate([
        { opacity: 0, transform: 'var(--enter, translateY(12px))' },
        { opacity: 1, transform: 'none' },
      ], { delay: Number(item.dataset.in), duration: 380, easing: 'ease-out', fill: 'backwards' }));
    }
    if (item.dataset.out) {
      animations.push(item.animate([
        { opacity: 1, transform: 'none' },
        { opacity: 0, transform: 'var(--exit, translateY(-8px))' },
      ], { delay: Number(item.dataset.out), duration: 180, easing: 'ease-in', fill: 'forwards' }));
    }
  });
  demo.querySelectorAll('.fill').forEach((bar, i) => {
    animations.push(bar.animate(
      { transform: ['scaleX(0)', 'scaleX(1)'] },
      { delay: phaseDuration * i, duration: phaseDuration, fill: 'both' },
    ));
  });

  function update() {
    const playing = visible && !paused && !ended;
    demo.dataset.player = ended ? 'ended' : playing ? 'playing' : 'paused';
    toggle.setAttribute('aria-label', playing ? 'Wstrzymaj demonstrację' : 'Odtwórz demonstrację');
    for (const animation of animations) {
      if (animation.playState === 'finished') continue;
      if (playing) animation.play();
      else animation.pause();
    }
  }
  function restart() {
    animations.forEach(animation => { animation.currentTime = 0; });
    visible = true;
    paused = false;
    ended = false;
    update();
  }
  function togglePlayback() {
    if (ended) return restart();
    paused = demo.dataset.player === 'playing';
    visible = true;
    update();
  }
  animations.at(-1)!.onfinish = () => {
    ended = true;
    update();
  };
  toggle.addEventListener('click', togglePlayback);
  replay.addEventListener('click', restart);
  update();
  const observer = new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .4;
    update();
  }, { threshold: [0, .4] });
  observer.observe(demo);
  return () => {
    observer.disconnect();
    toggle.removeEventListener('click', togglePlayback);
    replay.removeEventListener('click', restart);
    animations.forEach(animation => animation.cancel());
    delete demo.dataset.player;
  };
}

export function initSystem(section: HTMLElement) {
  if (!('IntersectionObserver' in window)) return;
  followPanels(section);
  if (!Element.prototype.animate) return;
  const demos = section.querySelectorAll<HTMLElement>('.demo');
  let cleanups: Array<() => void> = [];
  function applyMotionPreference() {
    cleanups.forEach(cleanup => cleanup());
    cleanups = reducedMotion.matches ? [] : Array.from(demos, setupDemo);
  }
  applyMotionPreference();
  reducedMotion.addEventListener('change', applyMotionPreference);
}

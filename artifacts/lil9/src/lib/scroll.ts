import Lenis from 'lenis';

/* One Lenis instance for the whole page. Other components stop it while a
   dialog or the menu is open, and use scrollTo for in-page links. */
let lenis: Lenis | null = null;
/** Set while the intro, the menu or a dialog holds the page still. */
let locked = false;

export function startSmoothScroll() {
  if (lenis || typeof window === 'undefined') return lenis;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  lenis = new Lenis({ autoRaf: true, lerp: 0.11, anchors: false });
  // Started while the page is held still (the intro): it waits too.
  if (locked) lenis.stop();
  return lenis;
}

export function stopSmoothScroll() {
  lenis?.destroy();
  lenis = null;
}

export function lockScroll(lock: boolean) {
  locked = lock;
  if (lenis) {
    if (lock) lenis.stop();
    else lenis.start();
  }
  document.documentElement.style.overflow = lock ? 'hidden' : '';
}

export function scrollToTarget(target: string | number | HTMLElement) {
  const el =
    typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
  if (el === null) return;
  if (lenis) {
    lenis.scrollTo(el, { duration: 1.4 });
    return;
  }
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const top =
    typeof el === 'number' ? el : el.getBoundingClientRect().top + window.scrollY;
  window.scrollTo({ top, behavior: reduce ? 'auto' : 'smooth' });
}

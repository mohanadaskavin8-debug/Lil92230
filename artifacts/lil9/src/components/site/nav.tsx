import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { LINKS, SOCIALS } from '@/content';
import { lockScroll } from '@/lib/scroll';
import { createSmokeMark, type SmokeMark } from '@/lib/smoke-mark';
import { MARK_NAVY, markStyle } from '@/lib/wordmark';

const SECTIONS = [
  { href: '#video', label: 'Video' },
  { href: '#story', label: 'Story' },
  { href: '#timeline', label: 'Timeline' },
  { href: '#music', label: 'Music' },
  { href: '#memory', label: 'In memory' },
  { href: '#booking', label: 'Booking' },
];

const WORD = 'LIL 9'.split('');
const SMALL = 24;

type Props = {
  /** The page has come in: the links show. */
  ready: boolean;
  /** The intro's wordmark has landed here: show this one in its place. */
  markReady?: boolean;
  /** The intro's smoke rides into this one, so it takes over quickly instead of fading in. */
  handoff?: boolean;
};

/**
 * The wordmark starts as the hero's masthead and shrinks into the nav logo
 * as you scroll away from it. On wide screens it stops at a third of the
 * screen's height so it stays clear of his face. It is LIL 9 in navy smoke,
 * as the intro leaves it, moving while it is the masthead; where that can't
 * be drawn it is the same letters in plain navy.
 */
export function Nav({ ready, markReady = ready, handoff = false }: Props) {
  const reduce = useReducedMotion();
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const mark = useRef<HTMLAnchorElement>(null);
  const word = useRef<HTMLSpanElement>(null);
  const smokeCanvas = useRef<HTMLCanvasElement>(null);
  const firstLink = useRef<HTMLAnchorElement>(null);
  const [smoky, setSmoky] = useState(false);
  // Whether the mark is on: its smoke only moves then, and only while it is the masthead.
  const shown = useRef(markReady);
  const syncSmoke = useRef<() => void>(() => {});

  useLayoutEffect(() => {
    const el = mark.current;
    const bar = header.current;
    const letters = word.current;
    const canvas = smokeCanvas.current;
    if (!el || !bar || !letters || !canvas) return;

    let large = 200;
    let raf = 0;
    let lastY = window.scrollY;
    let hidden = false;
    let p = 0;
    const smoke: SmokeMark | null = createSmokeMark(el, canvas, window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    setSmoky(!!smoke);
    syncSmoke.current = () => smoke?.live(shown.current && p < 0.98);

    const measure = () => {
      el.style.fontSize = '100px';
      const w100 = letters.getBoundingClientRect().width;
      const pad = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--pad')) || 24;
      const fit = ((window.innerWidth - pad * 2) / w100) * 100 * 0.995;
      const cap = window.innerWidth >= 768 ? window.innerHeight * 0.28 : Infinity;
      large = Math.max(SMALL, Math.min(fit, cap));
      update();
      smoke?.layout(large);
    };

    const update = () => {
      raf = 0;
      const y = window.scrollY;
      const range = window.innerHeight * 0.6;
      p = Math.min(1, Math.max(0, y / range));
      syncSmoke.current();
      const e = 1 - Math.pow(1 - p, 3);
      const size = large + (SMALL - large) * e;
      const topLarge = window.innerWidth < 768 ? 64 : 76;
      el.style.fontSize = `${size}px`;
      el.style.transform = `translate3d(0, ${(topLarge * (1 - e)).toFixed(2)}px, 0)`;

      const solid = p >= 0.98 ? 'true' : 'false';
      if (bar.dataset.solid !== solid) bar.dataset.solid = solid;

      const goingDown = y > lastY + 4;
      const goingUp = y < lastY - 4;
      if (p >= 1 && goingDown && !hidden) {
        hidden = true;
        bar.dataset.hidden = 'true';
      } else if ((goingUp || p < 1) && hidden) {
        hidden = false;
        bar.dataset.hidden = 'false';
      }
      if (goingDown || goingUp) lastY = y;
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    measure();
    void document.fonts?.ready.then(measure);
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', measure);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', measure);
      syncSmoke.current = () => {};
      smoke?.dispose();
    };
  }, []);

  useEffect(() => {
    shown.current = markReady;
    syncSmoke.current();
  }, [markReady]);

  useEffect(() => {
    if (!open) return;
    lockScroll(true);
    firstLink.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => {
      lockScroll(false);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <>
      <header
        ref={header}
        data-hidden="false"
        data-solid="false"
        className="group/nav pointer-events-none fixed inset-x-0 top-0 z-50 text-plate transition-transform duration-500 ease-out-quint data-[hidden=true]:-translate-y-[140%]"
      >
        <div
          className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-night/90 via-night/50 to-transparent opacity-0 transition-opacity duration-500 group-data-[solid=true]/nav:opacity-100"
          aria-hidden="true"
        />
        <a
          ref={mark}
          href="#top"
          aria-label="Lil 9, back to top"
          data-masthead
          className="display pointer-events-auto absolute left-[var(--pad)] top-5 block whitespace-nowrap pb-[0.04em] leading-[0.8] md:top-6"
          style={{
            fontSize: SMALL,
            opacity: markReady ? 1 : 0,
            transition: `opacity ${handoff ? 0.5 : 0.9}s ease-out`,
          }}
        >
          <canvas
            ref={smokeCanvas}
            aria-hidden="true"
            className="pointer-events-none absolute"
            style={{ display: smoky ? 'block' : 'none' }}
          />
          <span ref={word} aria-hidden="true" style={{ color: smoky ? 'transparent' : MARK_NAVY }}>
            {WORD.map((ch, i) => (
              <span key={i} data-letter className="inline-block" style={markStyle}>
                {ch === ' ' ? '\u00a0' : ch}
              </span>
            ))}
          </span>
        </a>

        <div className="relative flex items-start justify-end px-[var(--pad)] pt-5 md:pt-6">
          <nav aria-label="Sections" className="pointer-events-auto hidden md:block">
            <ul className="flex gap-7 text-meta font-medium">
              {SECTIONS.map((l, i) => (
                <motion.li
                  key={l.href}
                  initial={reduce ? false : { opacity: 0 }}
                  animate={ready ? { opacity: 1 } : { opacity: 0 }}
                  transition={{ duration: 0.8, delay: 0.5 + i * 0.05 }}
                >
                  <a href={l.href} className="sweep pb-0.5">
                    {l.label}
                  </a>
                </motion.li>
              ))}
            </ul>
          </nav>

          <button
            type="button"
            onClick={() => setOpen(true)}
            className="pointer-events-auto -mr-2 -mt-1 p-2 text-meta font-medium md:hidden"
            aria-expanded={open}
            aria-controls="menu"
          >
            Menu
          </button>
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-night px-[var(--pad)] pb-8 pt-5"
            initial={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={reduce ? { opacity: 1 } : { clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={reduce ? { opacity: 0 } : { clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.7, ease: [0.76, 0, 0.24, 1] }}
            data-lenis-prevent
          >
            <div className="flex items-start justify-between">
              <span className="display text-[24px] leading-[0.8]" style={markStyle}>
                Lil 9
              </span>
              <button type="button" onClick={() => setOpen(false)} className="-mr-2 -mt-1 p-2 text-meta font-medium">
                Close
              </button>
            </div>

            <nav aria-label="Sections" className="mt-auto">
              <ul className="flex flex-col">
                {SECTIONS.map((l, i) => (
                  <motion.li
                    key={l.href}
                    className="overflow-hidden border-b border-line"
                    initial={reduce ? false : { opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 0.25 + i * 0.05, ease: [0.22, 1, 0.36, 1] }}
                  >
                    <a
                      ref={i === 0 ? firstLink : undefined}
                      href={l.href}
                      onClick={() => setOpen(false)}
                      className="display hover-widen wd block py-2 text-[12vw] font-[700] leading-[0.95] [--wd:75] hover:[--wd:125] focus-visible:[--wd:125]"
                    >
                      {l.label}
                    </a>
                  </motion.li>
                ))}
              </ul>
            </nav>

            <div className="mt-8 flex flex-col gap-4 text-meta text-pale">
              <a href={`mailto:${LINKS.email}`} className="text-plate">
                {LINKS.email}
              </a>
              <ul className="flex flex-wrap gap-x-5 gap-y-2">
                {SOCIALS.map((s) => (
                  <li key={s.name}>
                    <a href={s.href} target="_blank" rel="noopener noreferrer">
                      {s.name}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

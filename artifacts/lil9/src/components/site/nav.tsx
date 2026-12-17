import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { LINKS } from '@/content';
import { lockScroll, scrollToTarget } from '@/lib/scroll';

const SECTIONS = [
  { label: 'New single', href: '#latest' },
  { label: 'Videos', href: '#videos' },
  { label: 'Music', href: '#music' },
  { label: 'Story', href: '#story' },
  { label: 'In memory', href: '#memory' },
];

const EASE = [0.76, 0, 0.24, 1] as const;

/** Reads data-tone off whichever section sits under the bar. */
function useToneUnder(y: number) {
  const [tone, setTone] = useState<'dark' | 'light'>('dark');
  useEffect(() => {
    let frame = 0;
    const check = () => {
      frame = 0;
      const sections = document.querySelectorAll<HTMLElement>('[data-tone]');
      for (const el of sections) {
        const r = el.getBoundingClientRect();
        if (r.top <= y && r.bottom > y) {
          setTone(el.dataset.tone === 'light' ? 'light' : 'dark');
          return;
        }
      }
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(check);
    };
    check();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    // Sections can change tone themselves (the music chapters do).
    const mo = new MutationObserver(onScroll);
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['data-tone'] });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      mo.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [y]);
  return tone;
}

export function Nav({ ready }: { ready: boolean }) {
  const [hidden, setHidden] = useState(false);
  const [open, setOpen] = useState(false);
  const tone = useToneUnder(36);
  const { scrollY } = useScroll();
  const last = useRef(0);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const goingDown = y > last.current;
    last.current = y;
    if (open) return;
    setHidden(goingDown && y > 240);
  });

  const go = (href: string) => {
    setOpen(false);
    lockScroll(false);
    // Let the menu start closing before the page moves.
    window.setTimeout(() => scrollToTarget(href), open ? 350 : 0);
  };

  const toggle = () => {
    lockScroll(!open);
    setOpen(!open);
  };

  const ink = open ? 'text-black' : tone === 'light' ? 'text-black' : 'text-plate';

  return (
    <>
      <motion.header
        className={`gutter fixed inset-x-0 top-0 z-[76] flex items-center justify-between py-4 transition-colors duration-500 md:py-5 ${ink}`}
        initial={{ y: -80 }}
        animate={{ y: ready && (!hidden || open) ? 0 : -100 }}
        transition={{ duration: 0.7, ease: EASE }}
      >
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            go('#top');
          }}
          className="type-cond text-[1.9rem] leading-none"
          aria-label="Lil 9, back to top"
        >
          Lil 9
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-7 md:flex">
          {SECTIONS.map((s) => (
            <a
              key={s.href}
              href={s.href}
              onClick={(e) => {
                e.preventDefault();
                go(s.href);
              }}
              className="type-ui group relative text-sm"
            >
              {s.label}
              <span className="absolute -bottom-1 left-0 h-px w-full origin-right scale-x-0 bg-current transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" />
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={LINKS.spotify}
            target="_blank"
            rel="noreferrer"
            className={`type-ui hidden rounded-full border px-4 py-2 text-sm transition-colors sm:inline-block ${
              tone === 'light' || open
                ? 'border-black/30 hover:bg-black hover:text-plate'
                : 'border-plate/30 hover:bg-plate hover:text-black'
            }`}
          >
            Listen on Spotify
          </a>
          <button
            type="button"
            onClick={toggle}
            aria-expanded={open}
            aria-controls="menu"
            className="type-ui flex h-10 items-center gap-2 pl-3 text-sm md:hidden"
          >
            {open ? 'Close' : 'Menu'}
            <span className="relative block h-2.5 w-5" aria-hidden>
              <span
                className={`absolute left-0 top-0 h-[2px] w-full bg-current transition-transform duration-500 ${open ? 'translate-y-[4px] rotate-45' : ''}`}
              />
              <span
                className={`absolute bottom-0 left-0 h-[2px] w-full bg-current transition-transform duration-500 ${open ? '-translate-y-[4px] -rotate-45' : ''}`}
              />
            </span>
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            id="menu"
            className="gutter fixed inset-0 z-[75] flex flex-col bg-signal pb-8 pt-24 text-black md:hidden"
            initial={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            animate={{ clipPath: 'inset(0% 0% 0% 0%)' }}
            exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE }}
          >
            <nav aria-label="Menu" className="flex flex-1 flex-col justify-center">
              {SECTIONS.map((s, i) => (
                <div key={s.href} className="overflow-hidden">
                  <motion.a
                    href={s.href}
                    onClick={(e) => {
                      e.preventDefault();
                      go(s.href);
                    }}
                    className="type-cond block py-1 text-[17vw]"
                    initial={{ y: '100%' }}
                    animate={{ y: '0%' }}
                    exit={{ y: '-100%' }}
                    transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1], delay: 0.15 + i * 0.05 }}
                  >
                    {s.label}
                  </motion.a>
                </div>
              ))}
            </nav>
            <motion.div
              className="type-ui flex flex-wrap gap-x-6 gap-y-2 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1, transition: { delay: 0.5 } }}
              exit={{ opacity: 0 }}
            >
              <a href={LINKS.instagram} target="_blank" rel="noreferrer">Instagram</a>
              <a href={LINKS.spotify} target="_blank" rel="noreferrer">Spotify</a>
              <a href={LINKS.apple} target="_blank" rel="noreferrer">Apple Music</a>
              <a href={LINKS.youtube} target="_blank" rel="noreferrer">YouTube</a>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

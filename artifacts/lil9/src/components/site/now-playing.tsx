import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion';
import { Play } from 'lucide-react';
import { LATEST, LATEST_VIDEO } from '@/content';
import { usePlayVideo } from './video-player';

/** Small player pill that keeps the new single one tap away once you're past the hero. */
export function NowPlaying() {
  const play = usePlayVideo();
  const { scrollY } = useScroll();
  const [pastHero, setPastHero] = useState(false);
  const [covered, setCovered] = useState(false);

  useMotionValueEvent(scrollY, 'change', (y) => {
    const hero = document.getElementById('top');
    setPastHero(hero ? y > hero.offsetHeight - window.innerHeight * 0.5 : y > 1200);
  });

  // Step aside where it would repeat or cover other controls (the new single
  // section, the music years, the memorial) and once the footer is on screen.
  useEffect(() => {
    const visible = new Set<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visible.add(entry.target);
          else visible.delete(entry.target);
        }
        setCovered(visible.size > 0);
      },
      { rootMargin: '0px 0px -12% 0px' },
    );
    const footer = document.getElementById('contact');
    if (footer) io.observe(footer);
    document.querySelectorAll('[data-hide-player]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const show = pastHero && !covered;

  return (
    <AnimatePresence>
      {show && (
        <motion.button
          type="button"
          onClick={() => play(LATEST_VIDEO)}
          className="group fixed bottom-4 left-4 z-[65] flex items-center gap-3 rounded-full border border-plate/20 bg-black/85 py-1.5 pl-1.5 pr-5 text-plate backdrop-blur-md md:bottom-6 md:left-6"
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 90, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 260, damping: 28 }}
          aria-label={`Play the new single, ${LATEST.title}`}
        >
          <span className="relative grid size-10 place-items-center overflow-hidden rounded-full bg-signal text-black">
            <span className="flex h-3.5 items-end gap-[3px] transition-opacity group-hover:opacity-0" aria-hidden>
              <span className="eq-bar block h-full w-[3px] bg-black" style={{ animationDelay: '0s' }} />
              <span className="eq-bar block h-full w-[3px] bg-black" style={{ animationDelay: '-0.3s' }} />
              <span className="eq-bar block h-full w-[3px] bg-black" style={{ animationDelay: '-0.6s' }} />
            </span>
            <Play className="absolute ml-0.5 size-4 fill-current opacity-0 transition-opacity group-hover:opacity-100" />
          </span>
          <span className="text-left leading-tight">
            <span className="type-ui block text-xs text-plate/60">New single</span>
            <span className="type-ui block max-w-[46vw] truncate text-sm">{LATEST.title}</span>
          </span>
        </motion.button>
      )}
    </AnimatePresence>
  );
}

import { useRef } from 'react';
import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import heroPhoto from '@/assets/lil9-wall.webp';
import { LATEST, LINKS, titleLines } from '@/content';
import { useProgress } from '@/hooks/use-progress';
import { Widen } from '@/components/site/widen';
import { playLatest } from '@/components/site/film';

const FEATHER =
  'linear-gradient(to right, transparent, black 10%, black 90%, transparent), linear-gradient(to bottom, transparent, black 8%, black 88%, transparent)';

export function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const section = useRef<HTMLElement>(null);

  const progress = useProgress(section, ['start start', 'end start']);
  const mediaScale = useTransform(progress, [0, 1], [1, 1.14]);
  const mediaY = useTransform(progress, [0, 1], ['0%', '18%']);
  const dim = useTransform(progress, [0, 0.9], [0, 0.85]);
  const copyY = useTransform(progress, [0, 1], ['0%', '-40%']);

  const enter = (delay: number) => ({
    initial: reduce ? false : { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1, delay, ease: [0.22, 1, 0.36, 1] as const },
  });

  return (
    <section id="top" ref={section} className="relative h-[100svh] min-h-[560px] w-full overflow-hidden bg-night">
      <motion.div
        className="absolute inset-0 will-change-transform"
        style={reduce ? undefined : { scale: mediaScale, y: mediaY }}
        initial={reduce ? false : { opacity: 0 }}
        animate={{ opacity: ready || reduce ? 1 : 0 }}
        transition={{ duration: 2.2, ease: [0.22, 1, 0.36, 1] }}
      >
        {/* Ambient: the same photo, blurred into a field of grey. */}
        <img
          src={heroPhoto}
          alt=""
          aria-hidden="true"
          className="absolute inset-0 h-full w-full scale-125 object-cover blur-[60px] brightness-[0.4]"
        />
        {/* The art, feathered into it. On phones it sits under the wordmark. */}
        <div className="absolute inset-x-0 top-[8.25rem] flex justify-center md:inset-y-0 md:left-auto md:right-[6vw] md:top-0">
          <div
            className="aspect-[3/4] w-[min(100vw,62svh)] md:h-full md:w-auto"
            style={{ maskImage: FEATHER, maskComposite: 'intersect', WebkitMaskImage: FEATHER, WebkitMaskComposite: 'source-in' }}
          >
            <img
              src={heroPhoto}
              alt="Lil 9 against a grey brick wall, fists raised, two iced-out watches"
              className="h-full w-full object-cover brightness-[0.9]"
              fetchPriority="high"
            />
          </div>
        </div>
      </motion.div>

      {/* Legibility: a low scrim where the copy sits, and a scroll-linked dim. */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] bg-gradient-to-t from-night from-25% via-night/80 to-transparent md:h-[55%] md:from-0% md:via-night/60" />
      <motion.div className="pointer-events-none absolute inset-0 bg-night" style={{ opacity: reduce ? 0 : dim }} />

      <motion.div
        className="absolute inset-x-0 bottom-0 z-10 px-[var(--pad)] pb-8 md:pb-12"
        style={reduce ? undefined : { y: copyY }}
      >
        <motion.p {...enter(0.3)} className="flex items-center gap-2.5 text-meta font-medium text-pale">
          <span className="live-dot" aria-hidden="true" />
          New single, out now
        </motion.p>
        <h1 className="mt-4" aria-label={`Lil 9, ${LATEST.title}`}>
          <Widen
            lines={titleLines(LATEST.title)}
            active={ready}
            delay={0.35}
            from={{ wdth: 62, wght: 260 }}
            to={{ wdth: 108, wght: 820 }}
            className="display text-[min(6rem,7.4vw,calc((100vw-2*var(--pad))/10.3))] text-plate"
            lineClassName="leading-[0.88]"
          />
        </h1>
        <motion.p {...enter(0.5)} className="mt-5 max-w-[34ch] text-body text-pale">
          The new one from Lil 9. The official video is out now.
        </motion.p>
        <motion.div {...enter(0.62)} className="mt-6 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={playLatest}
            className="inline-flex h-12 items-center gap-3 bg-plate pl-4 pr-5 text-meta font-semibold text-night transition-colors hover:bg-white"
          >
            <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
            Watch the video
          </button>
          <a
            href={LINKS.spotify}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 items-center border border-plate/30 px-5 text-meta font-semibold text-plate transition-colors hover:border-plate hover:bg-plate hover:text-night"
          >
            Listen on Spotify
          </a>
        </motion.div>
      </motion.div>
    </section>
  );
}

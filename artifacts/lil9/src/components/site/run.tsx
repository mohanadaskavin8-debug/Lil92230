import { useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import { SiApple, SiSpotify } from 'react-icons/si';
import { CHAPTERS, LINKS, type Chapter } from '@/content';
import { useMedia } from '@/hooks/use-media';
import { Lines } from './lines';
import { Odometer } from './odometer';
import { useProgress } from '@/hooks/use-progress';

const tone = (c: Chapter) => (c.ink === '#000000' ? 'light' : 'dark');

/** Music, year by year. Sideways on desktop, stacked on phones. */
export function Run() {
  const wide = useMedia('(min-width: 768px)', true);
  const reduce = useReducedMotion();
  return wide && !reduce ? <RunSideways /> : <RunStacked />;
}

// Scroll keyframes: hold on each chapter, then travel to the next.
const HOLD = 1;
const TRAVEL = 0.85;
const STOPS = (() => {
  const total = CHAPTERS.length * HOLD + (CHAPTERS.length - 1) * TRAVEL;
  const input: number[] = [];
  const index: number[] = [];
  let t = 0;
  CHAPTERS.forEach((_, i) => {
    input.push(t / total);
    index.push(i);
    t += HOLD;
    input.push(t / total);
    index.push(i);
    t += TRAVEL;
  });
  return { input, index };
})();
const twice = <T,>(pick: (c: Chapter) => T) => CHAPTERS.flatMap((c) => [pick(c), pick(c)]);

function RunSideways() {
  const sectionRef = useRef<HTMLElement>(null);
  const scrollYProgress = useProgress(sectionRef, ['start start', 'end end']);
  const position = useTransform(scrollYProgress, STOPS.input, STOPS.index);
  const x = useTransform(position, (p) => `${-p * 100}vw`);
  const bg = useTransform(scrollYProgress, STOPS.input, twice((c) => c.bg));
  const ink = useTransform(scrollYProgress, STOPS.input, twice((c) => c.ink));
  const bar = useTransform(scrollYProgress, [0, 1], ['0%', '100%']);
  const [active, setActive] = useState(0);

  useMotionValueEvent(position, 'change', (p) => {
    const next = Math.round(p);
    if (next !== active) {
      setActive(next);
      sectionRef.current?.setAttribute('data-tone', tone(CHAPTERS[next]));
    }
  });

  // Keyboard users: tabbing into a chapter that is off to the side scrolls the
  // page to the point where that chapter is centred.
  const onFocus = (e: React.FocusEvent<HTMLElement>) => {
    const section = sectionRef.current;
    const panel = (e.target as HTMLElement).closest<HTMLElement>('[data-chapter]');
    if (!section || !panel) return;
    const i = Number(panel.dataset.chapter);
    if (i === Math.round(position.get())) return;
    const at = (STOPS.input[i * 2] + STOPS.input[i * 2 + 1]) / 2;
    const top = section.offsetTop + at * (section.offsetHeight - window.innerHeight);
    window.scrollTo({ top, behavior: 'auto' });
  };

  return (
    <section
      ref={sectionRef}
      onFocus={onFocus}
      id="music"
      data-tone={tone(CHAPTERS[0])}
      data-hide-player
      aria-labelledby="music-title"
      className="relative"
      style={{ height: `${CHAPTERS.length * 115}vh` }}
    >
      <motion.div
        className="sticky top-0 h-[100svh] overflow-clip"
        style={{ backgroundColor: bg, color: ink }}
      >
        <motion.div className="flex h-full" style={{ x }}>
          {CHAPTERS.map((chapter, i) => (
            <ChapterPanel key={chapter.year} chapter={chapter} index={i} position={position} />
          ))}
        </motion.div>

        <div className="gutter absolute inset-x-0 bottom-0 flex items-end justify-between gap-10 pb-7">
          <div>
            <h2 id="music-title" className="type-ui text-sm opacity-70">
              Music
            </h2>
            <Odometer
              value={CHAPTERS[active].year}
              duration={0.7}
              stagger={0.04}
              className="type-wide mt-1 block text-[clamp(2.6rem,5vw,5.2rem)]"
            />
          </div>
          <div className="w-[min(38vw,30rem)] pb-2">
            <div className="type-ui flex justify-between text-xs">
              {CHAPTERS.map((c, i) => (
                <span key={c.year} className={i === active ? 'opacity-100' : 'opacity-50'}>
                  {c.year}
                </span>
              ))}
            </div>
            <div className="relative mt-3 h-[2px] bg-current/20">
              <motion.div className="absolute inset-y-0 left-0 bg-current" style={{ width: bar }} />
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

function ChapterPanel({
  chapter,
  index,
  position,
}: {
  chapter: Chapter;
  index: number;
  position: MotionValue<number>;
}) {
  const rotate = useTransform(position, (p) => (index - p) * 9);
  const imgX = useTransform(position, (p) => `${(index - p) * -18}%`);
  return (
    <article
      data-chapter={index}
      className="gutter flex h-full w-screen shrink-0 items-center pb-36 pt-24"
      aria-label={`${chapter.year}: ${chapter.title}`}
    >
      <div className="grid w-full grid-cols-12 items-center gap-8">
        <motion.figure className="col-span-5 justify-self-center" style={{ rotate, x: imgX }}>
          <img
            src={chapter.image}
            alt={chapter.imageAlt}
            loading="lazy"
            decoding="async"
            className={
              chapter.square
                ? 'aspect-square h-[min(56svh,36vw)] w-auto object-cover shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]'
                : 'aspect-[3/4] h-[min(62svh,40vw)] w-auto object-cover shadow-[0_40px_80px_-30px_rgba(0,0,0,0.6)]'
            }
          />
        </motion.figure>
        <ChapterText chapter={chapter} className="col-span-6 col-start-7" />
      </div>
    </article>
  );
}

function ChapterText({ chapter, className }: { chapter: Chapter; className?: string }) {
  return (
    <div className={className}>
      <p className="type-ui text-sm opacity-75 md:text-base">{chapter.kind}</p>
      <h3 className="type-cond mt-3 text-[clamp(3.4rem,7.2vw,8rem)]">{chapter.title}</h3>
      <p className="mt-5 max-w-[44ch] text-base leading-snug md:text-lg">{chapter.blurb}</p>
      <ol className="mt-7 max-w-[34rem] text-sm md:text-[0.95rem]">
        {chapter.tracks.map((track, i) => (
          <li key={track} className="flex gap-4 border-t border-current/20 py-2">
            <span className="type-ui w-5 shrink-0 tabular-nums opacity-60">{i + 1}</span>
            <span className="type-ui">{track}</span>
          </li>
        ))}
      </ol>
      <div className="mt-7 flex flex-wrap gap-3">
        <a
          href={LINKS.spotify}
          target="_blank"
          rel="noreferrer"
          className="type-ui flex items-center gap-2 rounded-full border border-current/35 px-5 py-2.5 text-sm transition-opacity hover:opacity-70"
        >
          <SiSpotify className="size-4" /> Spotify
        </a>
        <a
          href={LINKS.apple}
          target="_blank"
          rel="noreferrer"
          className="type-ui flex items-center gap-2 rounded-full border border-current/35 px-5 py-2.5 text-sm transition-opacity hover:opacity-70"
        >
          <SiApple className="size-4" /> Apple Music
        </a>
      </div>
    </div>
  );
}

function RunStacked() {
  const reduce = useReducedMotion();
  return (
    <section id="music" aria-labelledby="music-title-stacked">
      <div data-tone="dark" className="gutter bg-night pb-12 pt-24 text-plate">
        <Lines lines={['Music']} className="type-cond text-[clamp(4rem,18vw,12rem)]" />
        <span id="music-title-stacked" className="sr-only">
          Music
        </span>
      </div>
      {CHAPTERS.map((chapter) => (
        <article
          key={chapter.year}
          data-tone={tone(chapter)}
          className="gutter py-16"
          style={{ backgroundColor: chapter.bg, color: chapter.ink }}
          aria-label={`${chapter.year}: ${chapter.title}`}
        >
          <p className="type-wide text-[clamp(3rem,16vw,6rem)]">{chapter.year}</p>
          <motion.img
            src={chapter.image}
            alt={chapter.imageAlt}
            loading="lazy"
            decoding="async"
            className={`mt-6 w-full object-cover ${chapter.square ? 'aspect-square' : 'aspect-[4/5]'}`}
            initial={reduce ? false : { clipPath: 'inset(0% 0% 100% 0%)' }}
            whileInView={reduce ? undefined : { clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, margin: '0px 0px -15% 0px' }}
            transition={{ duration: 1.1, ease: [0.16, 1, 0.3, 1] }}
          />
          <ChapterText chapter={chapter} className="mt-8" />
        </article>
      ))}
    </section>
  );
}

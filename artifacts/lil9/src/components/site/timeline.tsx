import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useTransform, type MotionValue } from 'framer-motion';
import { CHAPTERS } from '@/content';
import { useCinematic } from '@/hooks/use-media';
import { useProgress } from '@/hooks/use-progress';

const INTRO = 'Four years, from the first singles to the new one.';

/**
 * Wide screens: the section pins and the years travel sideways. Each year is
 * set narrow and light, and opens up to full width as it crosses the middle
 * of the screen. Elsewhere it's a plain vertical list.
 */
export function Timeline() {
  const cinematic = useCinematic();
  return cinematic ? <TimelineTrack /> : <TimelineList />;
}

function TimelineTrack() {
  const stage = useRef<HTMLDivElement>(null);
  const track = useRef<HTMLDivElement>(null);
  const [distance, setDistance] = useState(0);
  const [viewport, setViewport] = useState(() => window.innerWidth);
  const [offsets, setOffsets] = useState<number[]>([]);

  useLayoutEffect(() => {
    const row = track.current;
    if (!row) return;
    const measure = () => {
      setDistance(Math.max(0, row.scrollWidth - window.innerWidth));
      setViewport(window.innerWidth);
      setOffsets(Array.from(row.querySelectorAll<HTMLElement>('[data-stop]')).map((el) => el.offsetLeft));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(row);
    window.addEventListener('resize', measure);
    void document.fonts?.ready.then(measure);
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', measure);
    };
  }, []);

  const progress = useProgress(stage, ['start start', 'end end']);
  const x = useTransform(progress, [0, 1], [0, -distance]);

  return (
    <section id="timeline" aria-labelledby="timeline-title" className="relative bg-night">
      <div ref={stage} className="relative" style={{ height: `calc(100vh + ${distance}px)` }}>
        <div className="sticky top-0 h-screen overflow-clip">
          <div className="flex h-full flex-col justify-center">
            <motion.div ref={track} style={{ x }} className="relative flex w-max items-stretch pl-[var(--pad)] will-change-transform">
              <div className="flex w-[34vw] shrink-0 flex-col justify-between pr-16">
                <h2 id="timeline-title" className="display wd text-[clamp(3rem,6vw,7rem)] font-[760] [--wd:100]">
                  Timeline
                </h2>
                <p className="max-w-[30ch] text-lead text-pale">{INTRO}</p>
              </div>

              <ol className="flex">
                {CHAPTERS.map((c, i) => (
                  <li key={c.year} data-stop className="w-[max(30vw,400px)] shrink-0 pr-12">
                    <Year year={c.year} x={x} offset={offsets[i] ?? 0} viewport={viewport} />
                    <div className="relative my-6 h-px bg-line" aria-hidden="true">
                      <span className="absolute -top-1 left-0 h-[9px] w-[9px] rounded-full bg-plate" />
                    </div>
                    <img
                      src={c.image}
                      alt={c.imageAlt}
                      loading="lazy"
                      decoding="async"
                      className="aspect-square w-[62%] object-cover"
                      style={{ objectPosition: c.focus }}
                    />
                    <h3 className="display wd mt-6 text-[clamp(1.75rem,2.4vw,2.6rem)] font-[760] [--wd:100]">{c.title}</h3>
                    <p className="mt-1 text-meta text-pale">{c.kind}</p>
                    <p className="mt-3 max-w-[34ch] text-body text-plate/80">{c.blurb}</p>
                  </li>
                ))}
              </ol>
              <div className="w-[22vw] shrink-0" aria-hidden="true" />
            </motion.div>
          </div>

          <div className="absolute inset-x-[var(--pad)] bottom-8 h-px bg-line" aria-hidden="true">
            <motion.span className="absolute inset-0 origin-left bg-plate" style={{ scaleX: progress }} />
          </div>
        </div>
      </div>
    </section>
  );
}

/** A year that opens from 62% to 125% width as it travels from the right edge to halfway across. */
function Year({ year, x, offset, viewport }: { year: string; x: MotionValue<number>; offset: number; viewport: number }) {
  const t = useTransform(x, (v) => Math.min(1, Math.max(0, (viewport * 0.95 - (offset + v)) / (viewport * 0.45))));
  const settings = useTransform(t, (p) => `'wdth' ${(62 + 63 * p).toFixed(1)}`);
  const weight = useTransform(t, (p) => Math.round(250 + 610 * p));
  return (
    <motion.p
      className="display tabular whitespace-nowrap text-[clamp(2.5rem,5.4vw,6rem)] text-plate"
      style={{ fontVariationSettings: settings, fontWeight: weight }}
    >
      {year}
    </motion.p>
  );
}

function TimelineList() {
  return (
    <section id="timeline" aria-labelledby="timeline-title" className="bg-night px-[var(--pad)] py-24 md:py-32">
      <h2 id="timeline-title" className="display wd text-[clamp(2.25rem,11vw,5rem)] font-[760] [--wd:100]">
        Timeline
      </h2>
      <p className="mt-4 max-w-[38ch] text-body text-pale">{INTRO}</p>
      <ol className="mt-12 border-l border-line">
        {CHAPTERS.map((c) => (
          <li
            key={c.year}
            className="relative grid grid-cols-[minmax(0,4.5rem)_minmax(0,1fr)] gap-4 pb-12 pl-5 last:pb-0 min-[400px]:grid-cols-[5.5rem_minmax(0,1fr)] min-[400px]:gap-5 min-[400px]:pl-6 sm:grid-cols-[8rem_minmax(0,1fr)]"
          >
            <span className="absolute -left-[5px] top-2 h-[9px] w-[9px] rounded-full bg-plate" aria-hidden="true" />
            <img
              src={c.image}
              alt=""
              loading="lazy"
              decoding="async"
              className="aspect-square w-full object-cover"
              style={{ objectPosition: c.focus }}
            />
            <div>
              <p className="text-meta text-pale">{c.year}</p>
              <h3 className="display wd mt-1 break-words text-[clamp(1.35rem,7vw,1.75rem)] font-[760] [--wd:100]">{c.title}</h3>
              <p className="mt-1 text-meta text-pale">{c.kind}</p>
              <p className="mt-3 max-w-[40ch] text-body text-plate/80">{c.blurb}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

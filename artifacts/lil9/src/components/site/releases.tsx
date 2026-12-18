import { useState, type PointerEvent } from 'react';
import { AnimatePresence, motion, useMotionValue, useReducedMotion, useSpring, useTransform, useVelocity } from 'framer-motion';
import { Play } from 'lucide-react';
import { LINKS, RELEASES, type Release } from '@/content';
import { useFinePointer } from '@/hooks/use-media';
import { usePlayVideo } from '@/components/site/video-player';
import { YouTubeThumb } from '@/components/site/youtube-thumb';

const byYear = RELEASES.reduce<Record<string, Release[]>>((acc, r) => {
  (acc[r.year] ??= []).push(r);
  return acc;
}, {});
const YEARS = Object.keys(byYear).sort((a, b) => Number(b) - Number(a));

const hasArt = (r: Release) => Boolean(r.image || r.video);

function Art({ release, className }: { release: Release; className: string }) {
  if (release.video) return <YouTubeThumb id={release.video.id} alt="" className={className} />;
  if (release.image) return <img src={release.image} alt="" loading="lazy" decoding="async" className={className} />;
  return null;
}

export function Releases() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const play = usePlayVideo();
  const [hovered, setHovered] = useState<Release | null>(null);

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 });
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 });
  const vx = useVelocity(sx);
  const rotate = useTransform(vx, [-2000, 0, 2000], [-10, 0, 10], { clamp: true });

  const follow = fine && !reduce;
  const preview = hovered && hasArt(hovered) ? hovered : null;

  return (
    <section id="music" aria-labelledby="music-title" className="relative bg-night px-[var(--pad)] py-24 md:py-36">
      <div className="mx-auto max-w-[1680px]">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 id="music-title" className="display wd text-[min(11vw,2.75rem)] font-[780] [--wd:100] md:text-[clamp(2.75rem,8vw,8.5rem)]">
            Music
          </h2>
          <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer" className="sweep pb-0.5 text-meta font-semibold">
            Everything on Spotify
          </a>
        </div>

        <div
          className="mt-14 md:mt-20"
          onPointerEnter={(e) => {
            if (!follow) return;
            x.set(e.clientX);
            y.set(e.clientY);
            sx.jump(e.clientX);
            sy.jump(e.clientY);
          }}
          onPointerMove={(e) => {
            if (!follow) return;
            x.set(e.clientX);
            y.set(e.clientY);
          }}
          onPointerLeave={() => setHovered(null)}
        >
          {YEARS.map((year) => (
            <div key={year} className="grid gap-x-10 border-t border-line md:grid-cols-12">
              <h3 className="tabular pt-4 text-meta font-semibold text-pale md:col-span-2 md:pt-6">{year}</h3>
              <ul className="md:col-span-10">
                {byYear[year].map((r) => {
                  const dimmed = hovered !== null && hovered !== r;
                  const rowClass =
                    'group grid w-full grid-cols-[3.25rem_minmax(0,1fr)_auto] items-center gap-4 py-3 text-left md:grid-cols-[minmax(0,1fr)_9rem_6rem] md:gap-6 md:py-4';
                  const events = {
                    onPointerEnter: (e: PointerEvent) => e.pointerType === 'mouse' && setHovered(r),
                    onFocus: () => fine && setHovered(r),
                    onBlur: () => setHovered(null),
                  };
                  const body = (
                    <>
                      <span className="relative block aspect-square w-full overflow-hidden bg-panel md:hidden">
                        {hasArt(r) ? (
                          <Art release={r} className="absolute inset-0 h-full w-full object-cover" />
                        ) : (
                          <span
                            className="absolute inset-0 grid place-items-center text-[1.35rem] font-[860] leading-none text-ash"
                            style={{ fontVariationSettings: "'wdth' 125" }}
                            aria-hidden="true"
                          >
                            9
                          </span>
                        )}
                      </span>
                      <span
                        className={`display hover-widen wd block min-w-0 text-[clamp(1.6rem,3.6vw,3.6rem)] font-[680] leading-[0.95] [--wd:75] md:group-hover:[--wd:112] md:group-focus-visible:[--wd:112] ${
                          dimmed ? 'text-plate/35' : 'text-plate'
                        }`}
                      >
                        {r.title}
                        {r.feat && <span className="text-pale"> feat. {r.feat}</span>}
                        <span
                          className="mt-1 block text-meta font-normal normal-case tracking-normal text-pale md:hidden"
                          style={{ fontVariationSettings: "'wdth' 100" }}
                        >
                          {r.kind}
                        </span>
                      </span>
                      <span className="hidden text-meta text-pale md:block">{r.kind}</span>
                      <span className="flex items-center justify-end gap-2 text-meta font-semibold text-pale transition-colors group-hover:text-plate">
                        {r.video ? (
                          <>
                            <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                            <span className="hidden sm:inline">Watch</span>
                          </>
                        ) : (
                          <span className="hidden sm:inline">Listen</span>
                        )}
                      </span>
                    </>
                  );
                  return (
                    <li key={r.title} className="border-b border-line last:border-b-0">
                      {r.video ? (
                        <button
                          type="button"
                          onClick={() => r.video && play(r.video)}
                          aria-label={`Watch ${r.title}${r.feat ? ` featuring ${r.feat}` : ''}, ${r.kind.toLowerCase()}`}
                          className={rowClass}
                          {...events}
                        >
                          {body}
                        </button>
                      ) : (
                        <a href={LINKS.spotify} target="_blank" rel="noopener noreferrer" className={rowClass} {...events}>
                          {body}
                          <span className="sr-only">, opens Lil 9 on Spotify</span>
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {follow && (
        <motion.div
          className="pointer-events-none fixed left-0 top-0 z-40 w-[clamp(220px,22vw,340px)]"
          style={{ x: sx, y: sy, rotate, translateX: '-50%', translateY: '-50%' }}
          aria-hidden="true"
        >
          <AnimatePresence>
            {preview && (
              <motion.div
                key={preview.title}
                className={`absolute inset-x-0 top-1/2 -translate-y-1/2 overflow-hidden shadow-[0_30px_60px_-20px_rgba(0,0,0,0.9)] ${
                  preview.video ? 'aspect-video' : 'aspect-square'
                }`}
                initial={{ opacity: 0, scale: 0.85, clipPath: 'inset(50% 0% 50% 0%)' }}
                animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              >
                <Art release={preview} className="h-full w-full object-cover" />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </section>
  );
}

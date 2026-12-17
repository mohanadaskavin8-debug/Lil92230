import { useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';
import { Play } from 'lucide-react';
import { LINKS, VIDEOS, type Video } from '@/content';
import { useFinePointer } from '@/hooks/use-media';
import { Lines } from './lines';
import { YouTubeThumb } from './youtube-thumb';
import { usePlayVideo } from './video-player';

export function Videos() {
  const play = usePlayVideo();
  const fine = useFinePointer();
  const listRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState<Video | null>(null);
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const sx = useSpring(x, { stiffness: 180, damping: 24, mass: 0.7 });
  const sy = useSpring(y, { stiffness: 180, damping: 24, mass: 0.7 });

  const onMove = (e: React.PointerEvent) => {
    const r = listRef.current?.getBoundingClientRect();
    if (!r) return;
    x.set(e.clientX - r.left);
    y.set(e.clientY - r.top);
  };

  return (
    <section
      id="videos"
      data-tone="dark"
      className="gutter relative bg-night py-28 text-plate md:py-40"
      aria-labelledby="videos-title"
    >
      <div className="flex flex-wrap items-end justify-between gap-6">
        <Lines lines={['Videos']} className="type-cond text-[clamp(4rem,12vw,12rem)]" />
        <span id="videos-title" className="sr-only">
          Videos
        </span>
        <a
          href={LINKS.youtube}
          target="_blank"
          rel="noreferrer"
          className="type-ui group relative pb-1 text-sm md:text-base"
        >
          Everything on YouTube
          <span className="absolute bottom-0 left-0 h-px w-full origin-left bg-current transition-transform duration-500 group-hover:scale-x-0 group-hover:origin-right" />
        </a>
      </div>

      <ul
        ref={listRef}
        className="relative mt-12 border-t border-plate/15 md:mt-20"
        onPointerMove={fine ? onMove : undefined}
        onPointerLeave={() => setHovered(null)}
      >
        {VIDEOS.map((video) => (
          <li key={video.id} className="border-b border-plate/15">
            <button
              type="button"
              data-cursor="Play"
              onClick={() => play(video)}
              onPointerEnter={() => fine && setHovered(video)}
              onFocus={() => fine && setHovered(video)}
              onBlur={() => setHovered(null)}
              className="group grid w-full grid-cols-1 items-center gap-5 py-6 text-left md:grid-cols-[1fr_auto] md:gap-10 md:py-9"
            >
              {/* Phones and tablets get the thumbnail inline */}
              <span className="relative block aspect-video overflow-hidden bg-[#0c0c0c] md:hidden">
                <YouTubeThumb id={video.id} alt="" className="size-full object-cover" />
                <span className="absolute bottom-3 left-3 grid size-10 place-items-center rounded-full bg-plate text-black">
                  <Play className="ml-0.5 size-4 fill-current" />
                </span>
              </span>

              <span className="flex min-w-0 items-baseline gap-4">
                <span className="type-cond block text-[clamp(2.4rem,7.4vw,7.5rem)] transition-[font-stretch,color] duration-700 ease-[var(--ease-out-expo)] group-hover:[font-stretch:84%] group-focus-visible:[font-stretch:84%]">
                  {video.title}
                  {video.feat && (
                    <span className="text-brick transition-colors group-hover:text-signal"> feat. {video.feat}</span>
                  )}
                </span>
              </span>

              <span className="type-ui flex items-center gap-3 text-sm text-plate/70 md:justify-end">
                {video.note}
                <span className="hidden size-10 place-items-center rounded-full border border-plate/25 transition-colors group-hover:border-signal group-hover:bg-signal group-hover:text-black md:grid">
                  <Play className="ml-0.5 size-3.5 fill-current" />
                </span>
              </span>
            </button>
          </li>
        ))}

        {/* Floating preview for mouse users */}
        {fine && (
          <motion.div
            aria-hidden
            className="pointer-events-none absolute left-0 top-0 z-10 w-[min(30rem,34vw)]"
            style={{ x: sx, y: sy }}
          >
            <AnimatePresence mode="popLayout">
              {hovered && (
                <motion.div
                  key={hovered.id}
                  className="-translate-x-1/2 -translate-y-1/2 overflow-hidden"
                  initial={{ clipPath: 'inset(50% 50% 50% 50%)', rotate: -4 }}
                  animate={{ clipPath: 'inset(0% 0% 0% 0%)', rotate: 0 }}
                  exit={{ clipPath: 'inset(50% 50% 50% 50%)', opacity: 0 }}
                  transition={{ duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
                >
                  <YouTubeThumb id={hovered.id} alt="" className="aspect-video w-full object-cover" />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </ul>
    </section>
  );
}

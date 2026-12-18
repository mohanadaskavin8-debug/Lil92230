import { useEffect, useRef, useState } from 'react';
import { motion, useMotionTemplate, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import { LATEST, LATEST_VIDEO, LINKS, VIDEOS, titleLines } from '@/content';
import { useProgress } from '@/hooks/use-progress';
import { useCinematic } from '@/hooks/use-media';
import { scrollToTarget } from '@/lib/scroll';
import { usePlayVideo } from '@/components/site/video-player';
import { YouTubeThumb } from '@/components/site/youtube-thumb';

const PLAY_EVENT = 'lil9:play-latest';

/** Scrolls to the video section and starts the new video there. */
export function playLatest() {
  window.dispatchEvent(new Event(PLAY_EVENT));
}

export function Film() {
  const cinematic = useCinematic();
  const stage = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(false);

  const progress = useProgress(stage, ['start start', 'end end']);
  const insetY = useTransform(progress, [0, 0.55], [18, 0]);
  const insetX = useTransform(progress, [0, 0.55], [24, 0]);
  const clip = useMotionTemplate`inset(${insetY}% ${insetX}% ${insetY}% ${insetX}%)`;
  const mediaScale = useTransform(progress, [0, 0.55], [1.25, 1]);
  const titleOpacity = useTransform(progress, [0.45, 0.62], [0, 1]);

  useEffect(() => {
    const onPlay = () => {
      setPlaying(true);
      const el = stage.current;
      if (!el) return;
      if (cinematic) {
        // The point where the frame has opened to full screen.
        const top = el.getBoundingClientRect().top + window.scrollY;
        scrollToTarget(top + (el.offsetHeight - window.innerHeight) * 0.6);
      } else {
        scrollToTarget(el);
      }
    };
    window.addEventListener(PLAY_EVENT, onPlay);
    return () => window.removeEventListener(PLAY_EVENT, onPlay);
  }, [cinematic]);

  const lines = titleLines(LATEST.title);

  const frame = playing ? (
    <iframe
      className="absolute inset-0 h-full w-full bg-night"
      src={`https://www.youtube-nocookie.com/embed/${LATEST.youtubeId}?autoplay=1&rel=0&playsinline=1`}
      title={`${LATEST.title}, official video`}
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
      referrerPolicy="strict-origin-when-cross-origin"
      allowFullScreen
    />
  ) : (
    <>
      <YouTubeThumb id={LATEST.youtubeId} alt="" className="absolute inset-0 h-full w-full object-cover" />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-night/85 via-night/10 to-night/25" />
      <button
        type="button"
        onClick={() => setPlaying(true)}
        className="group absolute inset-0 flex items-center justify-center"
        aria-label={`Play ${LATEST.title}, official video`}
      >
        <span className="flex h-24 w-24 items-center justify-center rounded-full bg-plate text-night transition-transform duration-500 ease-out-quint group-hover:scale-110 md:h-32 md:w-32">
          <Play className="ml-1 h-7 w-7 fill-current md:h-9 md:w-9" />
        </span>
      </button>
    </>
  );

  const caption = (
    <div className="flex flex-wrap items-end justify-between gap-6">
      <div>
        <h2
          id="video-title"
          className="display wd text-[min(8rem,7.4vw,calc((100vw-2*var(--pad))/10.6))] font-[820] [--wd:108] max-lg:text-[clamp(2.4rem,calc((100vw-2*var(--pad))/10.6),5rem)]"
        >
          {lines.map((l) => (
            <span key={l} className="block whitespace-nowrap">
              {l}
            </span>
          ))}
        </h2>
        <p className="mt-4 text-body text-pale">
          Lil 9{LATEST.feat ? ` with ${LATEST.feat}` : ''}. Official video, {LATEST.year}.
        </p>
      </div>
      <a
        href={LINKS.youtube}
        target="_blank"
        rel="noopener noreferrer"
        className="sweep pointer-events-auto pb-0.5 text-meta font-semibold"
      >
        More on YouTube
      </a>
    </div>
  );

  return (
    <section id="video" aria-labelledby="video-title" className="relative bg-night">
      {cinematic ? (
        <div ref={stage} className="relative h-[240vh]">
          <div className="sticky top-0 h-screen overflow-hidden">
            <motion.div className="absolute inset-0" style={{ clipPath: clip }}>
              <motion.div className="absolute inset-0" style={{ scale: playing ? 1 : mediaScale }}>
                {frame}
              </motion.div>
            </motion.div>
            <motion.div
              className="pointer-events-none absolute inset-x-0 bottom-0 px-[var(--pad)] pb-10"
              style={{ opacity: playing ? 0 : titleOpacity }}
            >
              {caption}
            </motion.div>
          </div>
        </div>
      ) : (
        <div ref={stage} className="px-[var(--pad)] pt-20 md:pt-28">
          <div className="relative aspect-video w-full overflow-hidden bg-panel">{frame}</div>
          <div className="mt-8">{caption}</div>
        </div>
      )}
      <MoreVideos />
    </section>
  );
}

function MoreVideos() {
  const play = usePlayVideo();
  const others = VIDEOS.filter((v) => v.id !== LATEST_VIDEO.id);
  if (others.length === 0) return null;

  return (
    <div className="mx-auto max-w-[1680px] px-[var(--pad)] pb-24 pt-16 md:pb-32 md:pt-24">
      <div className="flex items-baseline justify-between gap-6 border-b border-line pb-4">
        <h3 className="text-lead font-semibold">More videos</h3>
        <p className="text-meta text-pale">Opens in the player</p>
      </div>
      <ul>
        {others.map((v) => (
          <li key={v.id} className="border-b border-line">
            <button
              type="button"
              onClick={() => play(v)}
              className="group grid w-full grid-cols-[6.5rem_minmax(0,1fr)_auto] items-center gap-4 py-4 text-left transition-colors hover:bg-panel/70 sm:grid-cols-[10rem_minmax(0,1fr)_auto] sm:gap-6"
            >
              <span className="relative block aspect-video overflow-hidden bg-panel">
                <YouTubeThumb
                  id={v.id}
                  alt=""
                  className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 ease-out-quint group-hover:scale-105"
                />
              </span>
              <span className="min-w-0">
                <span className="display hover-widen wd block truncate text-[clamp(1.35rem,2.6vw,2.4rem)] font-[680] leading-[1] text-plate/85 [--wd:82] group-hover:text-plate group-hover:[--wd:116] group-focus-visible:[--wd:116]">
                  {v.title}
                </span>
                <span className="mt-1 block truncate text-meta text-pale">
                  {v.feat ? `with ${v.feat}, ` : ''}
                  {v.note.toLowerCase()}
                </span>
              </span>
              <span className="flex items-center gap-2 pr-1 text-meta font-semibold text-pale transition-colors group-hover:text-plate sm:pr-3">
                <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                <span className="hidden sm:inline">Play</span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

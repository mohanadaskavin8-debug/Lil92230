import { useRef } from 'react';
import { motion, useTransform } from 'framer-motion';
import { Play } from 'lucide-react';
import { SiApple, SiSpotify } from 'react-icons/si';
import { LATEST, LATEST_VIDEO, LINKS } from '@/content';
import { Lines, toLines } from './lines';
import { YouTubeThumb } from './youtube-thumb';
import { usePlayVideo } from './video-player';
import { useProgress } from '@/hooks/use-progress';

export function Latest() {
  const play = usePlayVideo();
  const cardRef = useRef<HTMLButtonElement>(null);
  const scrollYProgress = useProgress(cardRef, ['start end', 'center center']);
  // The frame opens up as it rises into view.
  const inset = useTransform(scrollYProgress, [0, 1], [14, 0]);
  const clipPath = useTransform(inset, (v) => `inset(${v}% ${v}% ${v}% ${v}%)`);
  const imgScale = useTransform(scrollYProgress, [0, 1], [1.3, 1]);

  const title = LATEST.feat ? `${LATEST.title} (feat. ${LATEST.feat})` : LATEST.title;

  return (
    <section
      id="latest"
      data-tone="light"
      data-hide-player
      className="gutter relative bg-signal pb-24 pt-28 text-black md:pb-36 md:pt-40"
      aria-labelledby="latest-title"
    >
      <div className="flex items-baseline justify-between gap-4">
        <p className="type-ui text-sm md:text-base">New single, out now</p>
        <p className="type-wide text-sm md:text-base">{LATEST.year}</p>
      </div>

      <Lines
        lines={toLines(LATEST.title, 14)}
        className="type-cond mt-6 text-[clamp(3.4rem,14.5vw,15rem)] md:mt-8"
        stagger={0.1}
      />
      <span id="latest-title" className="sr-only">
        {title}
      </span>

      <div className="mt-12 grid gap-10 md:mt-20 md:grid-cols-12 md:gap-x-8">
        <motion.button
          ref={cardRef}
          type="button"
          data-cursor="Play"
          onClick={() => play(LATEST_VIDEO)}
          aria-label={`Play the video for ${title}`}
          className="group relative block aspect-video w-full overflow-hidden bg-black md:col-span-8"
          style={{ clipPath }}
        >
          <motion.div className="size-full" style={{ scale: imgScale }}>
            <YouTubeThumb
              id={LATEST.youtubeId}
              alt=""
              className="size-full object-cover transition-transform duration-[1.4s] ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
            />
          </motion.div>
          <span className="absolute bottom-4 left-4 flex items-center gap-2 rounded-full bg-black/80 py-1.5 pl-1.5 pr-4 text-plate backdrop-blur md:bottom-6 md:left-6">
            <span className="grid size-8 place-items-center rounded-full bg-signal text-black">
              <Play className="ml-0.5 size-3.5 fill-current" />
            </span>
            <span className="type-ui text-sm">Watch the video</span>
          </span>
        </motion.button>

        <div className="flex flex-col justify-end gap-8 md:col-span-4">
          <p className="max-w-[32ch] text-lg leading-snug md:text-xl">
            The new one from Lil 9. Watch the official video, then run it back on your platform.
          </p>
          <div className="flex flex-col gap-3">
            <button
              type="button"
              onClick={() => play(LATEST_VIDEO)}
              className="type-ui flex items-center justify-between rounded-full bg-black px-6 py-4 text-plate transition-colors hover:bg-plate hover:text-black"
            >
              Watch the video
              <Play className="size-4 fill-current" />
            </button>
            <a
              href={LINKS.spotify}
              target="_blank"
              rel="noreferrer"
              className="type-ui flex items-center justify-between rounded-full border border-black/35 px-6 py-4 transition-colors hover:bg-black hover:text-plate"
            >
              Stream on Spotify
              <SiSpotify className="size-4" />
            </a>
            <a
              href={LINKS.apple}
              target="_blank"
              rel="noreferrer"
              className="type-ui flex items-center justify-between rounded-full border border-black/35 px-6 py-4 transition-colors hover:bg-black hover:text-plate"
            >
              Listen on Apple Music
              <SiApple className="size-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

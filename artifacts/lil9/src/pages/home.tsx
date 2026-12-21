import { useEffect, useLayoutEffect, useState } from 'react';
import { Intro, type IntroVariant } from '@/components/site/intro';
import { Nav } from '@/components/site/nav';
import { Hero } from '@/components/site/hero';
import { Film } from '@/components/site/film';
import { Story } from '@/components/site/story';
import { Timeline } from '@/components/site/timeline';
import { Releases } from '@/components/site/releases';
import { Memorial } from '@/components/site/memorial';
import { Booking, Footer } from '@/components/site/booking';
import { lockScroll, startSmoothScroll, stopSmoothScroll } from '@/lib/scroll';

const INTRO_KEY = 'lil9:intro-seen';

/**
 * Which loader to play: the full one on a first visit, a short one after
 * that, and none for reduced motion or a link straight to a section.
 */
function introVariant(): IntroVariant | null {
  if (typeof window === 'undefined') return null;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;
  if (window.location.hash) return null;
  try {
    return sessionStorage.getItem(INTRO_KEY) === '1' ? 'short' : 'full';
  } catch {
    return 'full';
  }
}

/** intro: the loader covers the page. reveal: it lifts and the page comes in. done: it is gone. */
type Phase = 'intro' | 'reveal' | 'done';

export default function Home() {
  const [variant] = useState(introVariant);
  const [phase, setPhase] = useState<Phase>(variant ? 'intro' : 'done');
  // The loader stays a moment after it ends, so the masthead is on before it goes.
  const [mounted, setMounted] = useState(variant !== null);
  const ready = phase !== 'intro';

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  // Hold the page at the top while the loader plays.
  useLayoutEffect(() => {
    if (!variant) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    return () => lockScroll(false);
  }, [variant]);

  useEffect(() => {
    if (phase !== 'done' || !mounted) return;
    const t = window.setTimeout(() => setMounted(false), 150);
    return () => window.clearTimeout(t);
  }, [phase, mounted]);

  const reveal = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode: the full loader just plays again next time */
    }
    lockScroll(false);
    setPhase('reveal');
  };

  return (
    <>
      <a
        href="#video"
        className="sr-only z-[110] bg-plate px-4 py-2 text-meta font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the new video
      </a>
      {variant && mounted && <Intro variant={variant} onReveal={reveal} onComplete={() => setPhase('done')} />}
      <div className="grain" aria-hidden="true" />
      <Nav ready={ready} markReady={phase === 'done'} handoff={variant !== null} />
      <main>
        <Hero ready={ready} />
        <Film />
        <Story />
        <Timeline />
        <Releases />
        <Memorial />
        <Booking />
      </main>
      <Footer />
    </>
  );
}

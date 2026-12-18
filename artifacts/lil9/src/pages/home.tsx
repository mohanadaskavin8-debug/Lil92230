import { useEffect, useLayoutEffect, useState } from 'react';
import { Intro } from '@/components/site/intro';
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

function shouldPlayIntro() {
  if (typeof window === 'undefined') return false;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  if (window.location.hash) return false;
  try {
    return sessionStorage.getItem(INTRO_KEY) !== '1';
  } catch {
    return true;
  }
}

export default function Home() {
  const [intro] = useState(shouldPlayIntro);
  const [ready, setReady] = useState(!intro);

  useEffect(() => {
    startSmoothScroll();
    return stopSmoothScroll;
  }, []);

  // Hold the page at the top while the intro plays.
  useLayoutEffect(() => {
    if (!intro) return;
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    return () => lockScroll(false);
  }, [intro]);

  const finishIntro = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode: the intro just plays again next time */
    }
    lockScroll(false);
    setReady(true);
  };

  return (
    <>
      <a
        href="#video"
        className="sr-only z-[110] bg-plate px-4 py-2 text-meta font-semibold text-night focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to the new video
      </a>
      {intro && !ready && <Intro onDone={finishIntro} />}
      <div className="grain" aria-hidden="true" />
      <Nav ready={ready} />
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

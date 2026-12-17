import { useEffect, useState } from 'react';
import { Intro } from '@/components/site/intro';
import { Nav } from '@/components/site/nav';
import { Hero } from '@/components/site/hero';
import { Latest } from '@/components/site/latest';
import { Videos } from '@/components/site/videos';
import { Run } from '@/components/site/run';
import { Story } from '@/components/site/story';
import { Memorial } from '@/components/site/memorial';
import { Footer } from '@/components/site/footer';
import { NowPlaying } from '@/components/site/now-playing';
import { Cursor } from '@/components/site/cursor';
import { startSmoothScroll, stopSmoothScroll } from '@/lib/scroll';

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

  const finishIntro = () => {
    try {
      sessionStorage.setItem(INTRO_KEY, '1');
    } catch {
      /* private mode: the intro just plays again next time */
    }
    setReady(true);
  };

  return (
    <>
      <a
        href="#latest"
        className="type-ui fixed left-4 top-4 z-[100] -translate-y-24 rounded-full bg-plate px-4 py-2 text-sm text-black focus:translate-y-0"
      >
        Skip to the new single
      </a>
      {intro && !ready && <Intro onDone={finishIntro} />}
      <Nav ready={ready} />
      <main>
        <Hero ready={ready} />
        <Latest />
        <Videos />
        <Run />
        <Story />
        <Memorial />
      </main>
      <Footer />
      <NowPlaying />
      <Cursor />
      <div className="grain" aria-hidden />
    </>
  );
}

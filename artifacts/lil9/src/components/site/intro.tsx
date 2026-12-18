import { useEffect, useRef, type CSSProperties } from 'react';
import { stagger, useAnimate } from 'framer-motion';

const WORD = 'LIL 9'.split('');
const QUINT = [0.22, 1, 0.36, 1] as const;
const EXPO_IN_OUT = [0.87, 0, 0.13, 1] as const;
const POWER_IN = [0.55, 0, 1, 0.45] as const;

/** The one orchestrated moment: the name goes from a whisper to full volume. */
export function Intro({ onDone }: { onDone: () => void }) {
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const done = useRef(onDone);
  done.current = onDone;

  useEffect(() => {
    let finished = false;
    const finish = () => {
      if (finished) return;
      finished = true;
      done.current();
    };

    const controls = animate([
      ['[data-letter]', { y: ['60%', '0%'], opacity: [0, 1] }, { duration: 0.7, ease: QUINT, delay: stagger(0.05), at: 0.15 }],
      ['[data-letter]', { '--w': [62, 125], '--g': [100, 860] }, { duration: 0.9, ease: EXPO_IN_OUT, delay: stagger(0.06), at: 0.75 }],
      ['[data-hum]', { scaleX: [0, 1] }, { duration: 1.2, ease: EXPO_IN_OUT, at: 0.7 }],
      ['[data-hum]', { opacity: 0 }, { duration: 0.3, at: 1.9 }],
      ['[data-word]', { y: '-40%', opacity: 0 }, { duration: 0.7, ease: POWER_IN, at: 2.0 }],
      [scope.current, { clipPath: 'inset(0% 0% 100% 0%)' }, { duration: 0.95, ease: EXPO_IN_OUT, at: 2.05 }],
    ]);
    void controls.then(finish);

    // Any click or key skips it.
    const skip = () => {
      controls.complete();
      finish();
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);
    return () => {
      controls.stop();
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
  }, [animate, scope]);

  return (
    <div
      ref={scope}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-night"
      style={{ clipPath: 'inset(0% 0% 0% 0%)' }}
      aria-hidden="true"
    >
      <div data-word className="flex flex-col items-center">
        <div className="display flex text-[24vw] leading-none text-plate md:text-[19vw]">
          {WORD.map((ch, i) => (
            <span
              key={i}
              data-letter
              className="inline-block opacity-0"
              style={
                {
                  '--w': 62,
                  '--g': 100,
                  fontVariationSettings: "'wdth' var(--w)",
                  fontWeight: 'var(--g)',
                } as CSSProperties
              }
            >
              {ch === ' ' ? '\u00a0' : ch}
            </span>
          ))}
        </div>
        <span data-hum className="mt-6 block h-px w-[min(320px,60vw)] origin-left scale-x-0 bg-signal" />
      </div>
    </div>
  );
}

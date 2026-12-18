import { useEffect, type CSSProperties } from 'react';
import { stagger, useAnimate, useReducedMotion } from 'framer-motion';

type Axes = { wdth: number; wght: number };

/**
 * Display lines whose letters open up, one after another, from a narrow,
 * light cut to a wide, heavy one: the site's "volume up" move.
 */
export function Widen({
  lines,
  active,
  from,
  to,
  delay = 0,
  className = '',
  lineClassName = '',
}: {
  lines: string[];
  active: boolean;
  from: Axes;
  to: Axes;
  delay?: number;
  className?: string;
  lineClassName?: string;
}) {
  const reduce = useReducedMotion();
  const [scope, animate] = useAnimate<HTMLSpanElement>();
  const start = reduce ? to : from;

  useEffect(() => {
    if (!active || reduce) return;
    const controls = animate(
      '[data-l]',
      { '--w': [from.wdth, to.wdth], '--g': [from.wght, to.wght], opacity: [0.2, 1] },
      { duration: 1.1, ease: [0.87, 0, 0.13, 1], delay: stagger(0.035, { startDelay: delay }) },
    );
    return () => controls.stop();
  }, [active, reduce, animate, delay, from.wdth, from.wght, to.wdth, to.wght]);

  return (
    <span ref={scope} className={`block ${className}`} aria-hidden="true">
      {lines.map((line, li) => (
        <span key={li} className={`block whitespace-nowrap ${lineClassName}`}>
          {line.split('').map((ch, ci) =>
            ch === ' ' ? (
              <span key={ci}>{'\u00a0'}</span>
            ) : (
              <span
                key={ci}
                data-l
                className="inline-block"
                style={
                  {
                    '--w': start.wdth,
                    '--g': start.wght,
                    opacity: reduce ? 1 : 0.2,
                    fontVariationSettings: "'wdth' var(--w)",
                    fontWeight: 'var(--g)',
                  } as CSSProperties
                }
              >
                {ch}
              </span>
            ),
          )}
        </span>
      ))}
    </span>
  );
}

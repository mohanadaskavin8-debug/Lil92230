import { useLayoutEffect, useRef, useState } from 'react';
import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { MEMORIAL } from '@/content';
import { useProgress } from '@/hooks/use-progress';

/**
 * In loving memory. "2230" reads as one number, then splits into 22 and 30
 * and each half settles over the brother it belongs to.
 */
export function Memorial() {
  const reduce = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const numberRef = useRef<HTMLSpanElement>(null);
  const [offset, setOffset] = useState(0);

  useLayoutEffect(() => {
    const grid = gridRef.current;
    const num = numberRef.current;
    if (!grid || !num) return;
    const update = () => {
      const styles = getComputedStyle(grid);
      const gap = parseFloat(styles.columnGap) || 0;
      const col = (grid.clientWidth - parseFloat(styles.paddingLeft) - parseFloat(styles.paddingRight) - gap) / 2;
      setOffset(col / 2 + gap / 2 - num.offsetWidth / 2);
    };
    update();
    // Watch the numeral too: its width changes when the web font arrives.
    const ro = new ResizeObserver(update);
    ro.observe(grid);
    ro.observe(num);
    return () => ro.disconnect();
  }, []);

  const scrollYProgress = useProgress(sectionRef, ['start start', 'end end']);
  const split = useTransform(scrollYProgress, [0.04, 0.38], [0, 1]);
  const leftX = useTransform(split, (s) => (reduce ? 0 : (1 - s) * offset));
  const rightX = useTransform(split, (s) => (reduce ? 0 : -(1 - s) * offset));
  const photo = useTransform(scrollYProgress, [0.22, 0.6], [100, 0]);
  const photoClip = useTransform(photo, (v) => (reduce ? 'none' : `inset(${v}% 0% 0% 0%)`));
  const captionOpacity = useTransform(scrollYProgress, [0.5, 0.72], [reduce ? 1 : 0, 1]);
  const captionY = useTransform(scrollYProgress, [0.5, 0.72], [reduce ? 0 : 24, 0]);

  return (
    <section
      ref={sectionRef}
      id="memory"
      data-tone="dark"
      data-hide-player
      className="relative bg-night text-plate"
      aria-labelledby="memory-title"
    >
      <div className={reduce ? '' : 'h-[230vh]'}>
        <div
          className={`flex flex-col justify-center overflow-hidden py-24 ${
            reduce ? '' : 'sticky top-0 h-[100svh] py-0'
          }`}
        >
          <h2 id="memory-title" className="type-ui text-center text-sm text-brick md:text-base">
            In loving memory
          </h2>

          <div ref={gridRef} className="gutter mt-5 grid grid-cols-2 gap-x-4 md:mt-6 md:gap-x-10">
            {MEMORIAL.map((person, i) => (
              <figure key={person.number} className="flex min-w-0 flex-col items-center">
                <motion.span
                  ref={i === 0 ? numberRef : undefined}
                  aria-hidden
                  className="type-wide text-outline block text-[min(19vw,21svh)]"
                  style={{ x: i === 0 ? leftX : rightX }}
                >
                  {person.number}
                </motion.span>
                <motion.div
                  className="mt-4 aspect-[4/5] w-full max-w-[min(100%,38svh)] overflow-hidden bg-[#0c0c0c] md:mt-6"
                  style={{ clipPath: photoClip }}
                >
                  <img
                    src={person.photo}
                    alt={person.name}
                    loading="lazy"
                    decoding="async"
                    className="size-full object-cover object-top grayscale"
                  />
                </motion.div>
                <motion.figcaption
                  className="mt-4 text-center md:mt-5"
                  style={{ opacity: captionOpacity, y: captionY }}
                >
                  <span className="type-cond block text-[clamp(1.25rem,2.6vw,2.4rem)] normal-case">
                    {person.name}
                  </span>
                  <span className="type-ui mt-1 block text-xs text-brick md:text-sm">
                    {person.born} to {person.passed}
                  </span>
                </motion.figcaption>
              </figure>
            ))}
          </div>
        </div>
      </div>

      <div className="gutter pb-28 pt-6 text-center md:pb-40">
        <p className="mx-auto max-w-[36ch] text-xl leading-snug text-plate/85 md:text-3xl">
          Gone but never forgotten. Every track carries their names. This is for the brothers who
          started it all.
        </p>
        <p className="type-cond mt-10 text-[clamp(2.2rem,6vw,5.5rem)]">
          Long live JoJo.
          <br />
          Long live Gremz.
        </p>
      </div>
    </section>
  );
}

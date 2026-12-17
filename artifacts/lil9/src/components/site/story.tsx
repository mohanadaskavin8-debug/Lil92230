import { useEffect, useRef, useState } from 'react';
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useTransform,
  type MotionValue,
} from 'framer-motion';
import maybach from '@/assets/lil9-maybach.webp';
import { STATS, STORY } from '@/content';
import { useProgress } from '@/hooks/use-progress';

export function Story() {
  const photoRef = useRef<HTMLDivElement>(null);
  const scrollYProgress = useProgress(photoRef, ['start end', 'end start']);
  const photoY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%']);
  const clip = useTransform(scrollYProgress, [0, 0.35], [100, 0]);
  const clipPath = useTransform(clip, (v) => `inset(${v}% 0% 0% 0%)`);

  return (
    <section
      id="story"
      data-tone="light"
      className="gutter relative bg-plate py-28 text-black md:py-40"
      aria-labelledby="story-title"
    >
      <div className="grid gap-14 md:grid-cols-12 md:gap-x-8">
        <div className="md:col-span-5">
          <div className="md:sticky md:top-24">
            <motion.div
              ref={photoRef}
              className="relative aspect-[4/5] overflow-hidden bg-black md:aspect-auto md:h-[calc(100svh-9rem)]"
              style={{ clipPath }}
            >
              <motion.img
                src={maybach}
                alt="Lil 9 standing in front of a Maybach"
                loading="lazy"
                decoding="async"
                className="absolute inset-x-0 -top-[8%] h-[116%] w-full object-cover"
                style={{ y: photoY }}
              />
            </motion.div>
          </div>
        </div>

        <div className="md:col-span-7 md:col-start-6 md:pl-[6%]">
          <h2 id="story-title" className="type-ui text-sm md:text-base">
            The story
          </h2>
          <div className="mt-8 space-y-10">
            {STORY.map((paragraph) => (
              <LitParagraph key={paragraph.slice(0, 16)} text={paragraph} />
            ))}
          </div>

          <dl className="mt-20 grid gap-10 border-t border-black/15 pt-10 sm:grid-cols-3 md:mt-28">
            {STATS.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse">
                <dt className="type-ui mt-2 text-sm text-black/60">{stat.label}</dt>
                <dd className="type-wide text-[clamp(2.6rem,4.4vw,4.4rem)]">
                  <CountUp to={stat.value} />
                  {stat.suffix}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

/** Words fill in from faint to solid as the paragraph scrolls past. */
function LitParagraph({ text }: { text: string }) {
  const ref = useRef<HTMLParagraphElement>(null);
  const reduce = useReducedMotion();
  const scrollYProgress = useProgress(ref, ['start 0.85', 'end 0.5']);
  const words = text.split(' ');

  if (reduce) {
    return (
      <p
        ref={ref}
        className="text-[clamp(1.5rem,2.6vw,2.6rem)] font-medium leading-[1.18] tracking-[-0.01em]"
      >
        {text}
      </p>
    );
  }

  return (
    <p
      ref={ref}
      className="text-[clamp(1.5rem,2.6vw,2.6rem)] font-medium leading-[1.18] tracking-[-0.01em]"
    >
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((word, i) => (
          <Word key={i} progress={scrollYProgress} range={[i / words.length, (i + 1) / words.length]}>
            {word}
          </Word>
        ))}
      </span>
    </p>
  );
}

function Word({
  children,
  progress,
  range,
}: {
  children: string;
  progress: MotionValue<number>;
  range: [number, number];
}) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{children}</motion.span>{' '}
    </>
  );
}

function CountUp({ to }: { to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, margin: '0px 0px -10% 0px' });
  const reduce = useReducedMotion();
  const [value, setValue] = useState(reduce ? to : 0);

  useEffect(() => {
    if (!inView || reduce) return;
    const controls = animate(0, to, {
      duration: 1.6,
      ease: [0.16, 1, 0.3, 1],
      onUpdate: (v) => setValue(Math.round(v)),
    });
    return () => controls.stop();
  }, [inView, reduce, to]);

  return <span ref={ref}>{value.toLocaleString('en-CA')}</span>;
}

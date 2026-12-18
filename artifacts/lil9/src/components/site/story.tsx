import { useRef } from 'react';
import { motion, useReducedMotion, useTransform, type MotionValue } from 'framer-motion';
import maybach from '@/assets/lil9-maybach.webp';
import duo from '@/assets/lil9-duo.webp';
import { FACTS, STORY } from '@/content';
import { useProgress } from '@/hooks/use-progress';

function Word({ word, progress, range }: { word: string; progress: MotionValue<number>; range: [number, number] }) {
  const opacity = useTransform(progress, range, [0.16, 1]);
  return (
    <>
      <motion.span style={{ opacity }}>{word}</motion.span>{' '}
    </>
  );
}

export function Parallax({
  src,
  alt,
  className,
  strength = 10,
  position = '50% 30%',
}: {
  src: string;
  alt: string;
  className: string;
  strength?: number;
  position?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const reduce = useReducedMotion();
  const progress = useProgress(ref, ['start end', 'end start']);
  const y = useTransform(progress, [0, 1], [`-${strength}%`, `${strength}%`]);
  return (
    <div ref={ref} className={`relative overflow-hidden bg-panel ${className}`}>
      <motion.img
        src={src}
        alt={alt}
        loading="lazy"
        decoding="async"
        className="absolute inset-0 h-full w-full scale-[1.22] object-cover"
        style={reduce ? { objectPosition: position } : { y, objectPosition: position }}
      />
    </div>
  );
}

export function Story() {
  const reduce = useReducedMotion();
  const para = useRef<HTMLParagraphElement>(null);
  const progress = useProgress(para, ['start 82%', 'end 45%']);
  const words = STORY[0].split(' ');

  return (
    <section id="story" aria-labelledby="story-title" className="relative bg-night px-[var(--pad)] py-28 md:py-40">
      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-14 lg:grid-cols-12">
        <h2 id="story-title" className="display wd text-[clamp(2.25rem,4vw,4rem)] font-[720] [--wd:70] lg:col-span-3 lg:pt-3">
          Nonquon, Oshawa
        </h2>

        <p
          ref={para}
          className="wd max-w-[30ch] text-[clamp(1.65rem,3.5vw,3.6rem)] font-[480] leading-[1.1] tracking-[-0.015em] [--wd:92] lg:col-span-9"
        >
          {reduce
            ? STORY[0]
            : words.map((w, i) => (
                <Word key={i} word={w} progress={progress} range={[i / words.length, (i + 1) / words.length]} />
              ))}
        </p>

        <div className="grid grid-cols-12 gap-4 md:gap-8 lg:col-span-12 lg:mt-10">
          <Parallax
            src={maybach}
            alt="Lil 9 in front of a silver Maybach"
            className="col-span-7 aspect-[4/5] md:col-span-5 lg:col-span-4 lg:col-start-4"
            position="50% 35%"
          />
          <Parallax
            src={duo}
            alt="Lil 9 and a friend in a kitchen, shot on flash"
            className="col-span-5 mt-24 aspect-[3/4] md:col-span-4 md:mt-40 lg:col-span-3"
            strength={16}
          />

          <dl className="col-span-12 mt-6 grid grid-cols-2 gap-x-8 gap-y-6 self-end border-t border-line pt-6 text-meta md:col-span-3 md:mt-0 md:grid-cols-1 lg:col-span-2">
            {FACTS.map((f) => (
              <div key={f.label}>
                <dt className="text-pale">{f.label}</dt>
                <dd className="mt-0.5 font-semibold">{f.value}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}

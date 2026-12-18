import { useRef } from 'react';
import { motion, useReducedMotion, useTransform } from 'framer-motion';
import { MEMORIAL, STORY } from '@/content';
import { useProgress } from '@/hooks/use-progress';

type Person = (typeof MEMORIAL)[number];

/** Their number opens from narrow and light to wide and heavy as it comes up the screen. */
function Portrait({ person, className }: { person: Person; className: string }) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const progress = useProgress(ref, ['start end', 'start 35%']);
  const settings = useTransform(progress, (p) => `'wdth' ${(62 + 63 * p).toFixed(1)}`);
  const weight = useTransform(progress, (p) => Math.round(200 + 660 * p));

  return (
    <figure ref={ref} className={className}>
      <motion.p
        className="display tabular text-[clamp(5.5rem,13vw,13rem)] leading-[0.8] text-plate"
        style={reduce ? { fontVariationSettings: "'wdth' 125", fontWeight: 860 } : { fontVariationSettings: settings, fontWeight: weight }}
        aria-hidden="true"
      >
        {person.number}
      </motion.p>
      <div className="relative mt-6 aspect-[4/5] overflow-hidden bg-panel">
        <img
          src={person.photo}
          alt={`${person.name}`}
          loading="lazy"
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover object-[50%_25%] grayscale"
        />
      </div>
      <figcaption className="mt-5">
        <span className="block text-lead font-semibold">{person.name}</span>
        <span className="tabular mt-1 block text-meta text-pale">
          {person.born} to {person.passed}
        </span>
      </figcaption>
    </figure>
  );
}

export function Memorial() {
  return (
    <section id="memory" aria-labelledby="memory-title" className="relative bg-night px-[var(--pad)] py-28 md:py-40">
      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-14 lg:grid-cols-12">
        <h2 id="memory-title" className="display wd text-[clamp(2.25rem,4vw,4rem)] font-[720] [--wd:70] lg:col-span-3 lg:pt-2">
          In loving memory
        </h2>
        <p className="max-w-[36ch] text-[clamp(1.35rem,2.2vw,2.1rem)] font-[420] leading-[1.3] text-plate/85 lg:col-span-9">
          {STORY[1]}
        </p>

        <div className="grid grid-cols-12 gap-x-4 gap-y-16 md:gap-x-8 lg:col-span-12 lg:mt-6">
          <Portrait person={MEMORIAL[0]} className="col-span-12 sm:col-span-6 lg:col-span-4 lg:col-start-3" />
          <Portrait person={MEMORIAL[1]} className="col-span-12 sm:col-span-6 sm:mt-32 lg:col-span-4 lg:col-start-8" />
        </div>

        <p className="display wd text-[clamp(2rem,5vw,5rem)] font-[760] [--wd:100] lg:col-span-12 lg:mt-10">
          Long live JoJo.
          <br />
          Long live Gremz.
        </p>
      </div>
    </section>
  );
}

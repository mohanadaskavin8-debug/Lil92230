import { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { SiApple, SiInstagram, SiSpotify, SiYoutube } from 'react-icons/si';
import { LINKS } from '@/content';
import { useFinePointer } from '@/hooks/use-media';
import { scrollToTarget } from '@/lib/scroll';
import { useProgress } from '@/hooks/use-progress';

const SOCIALS = [
  { label: 'Instagram', handle: '@lil9_2230', href: LINKS.instagram, Icon: SiInstagram },
  { label: 'Spotify', handle: 'Lil 9', href: LINKS.spotify, Icon: SiSpotify },
  { label: 'Apple Music', handle: 'Lil 9', href: LINKS.apple, Icon: SiApple },
  { label: 'YouTube', handle: '@2230World', href: LINKS.youtube, Icon: SiYoutube },
];

export function Footer() {
  const fine = useFinePointer();
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);

  // The wordmark stretches: with the mouse on desktop, with scroll on phones.
  const pointer = useMotionValue(0.5);
  const scrollYProgress = useProgress(ref, ['start end', 'end end']);
  const fromScroll = useTransform(scrollYProgress, [0.3, 1], [62, 125]);
  const fromPointer = useTransform(pointer, [0, 1], [62, 125]);
  const width = useSpring(fine ? fromPointer : fromScroll, { stiffness: 90, damping: 20 });
  const fontStretch = useMotionTemplate`${reduce ? 100 : width}%`;

  return (
    <footer
      ref={ref}
      id="contact"
      data-tone="light"
      className="relative overflow-hidden bg-signal text-black"
      onPointerMove={(e) => {
        if (!fine) return;
        const r = e.currentTarget.getBoundingClientRect();
        pointer.set((e.clientX - r.left) / r.width);
      }}
    >
      <div className="gutter pt-28 md:pt-40">
        <p className="type-ui text-sm md:text-base">Booking and press</p>
        <a
          href={`mailto:${LINKS.email}`}
          className="type-cond group relative mt-4 inline-block text-[clamp(2.4rem,8.6vw,9.5rem)] normal-case"
        >
          {LINKS.email}
          <span className="absolute -bottom-1 left-0 h-[0.06em] w-full origin-right scale-x-0 bg-current transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:origin-left group-hover:scale-x-100" />
        </a>

        <div className="mt-20 grid gap-14 md:mt-28 md:grid-cols-12 md:gap-x-8">
          <ul className="md:col-span-6">
            {SOCIALS.map(({ label, handle, href, Icon }) => (
              <li key={label} className="border-t border-black/25 last:border-b">
                <a
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 py-5"
                >
                  <span className="flex items-center gap-4">
                    <Icon className="size-5 transition-transform duration-500 group-hover:-rotate-12 group-hover:scale-110" />
                    <span className="type-cond text-[clamp(1.8rem,3.4vw,3.2rem)] transition-[font-stretch] duration-700 ease-[var(--ease-out-expo)] group-hover:[font-stretch:90%]">
                      {label}
                    </span>
                  </span>
                  <span className="type-ui text-sm text-black/65">{handle}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="md:col-span-5 md:col-start-8">
            <p className="type-ui mb-4 text-sm">Listen here</p>
            <iframe
              title="Lil 9 on Spotify"
              src="https://open.spotify.com/embed/artist/1DgcL6YBYJhkbWMXvzqlod?utm_source=generator&theme=0"
              width="100%"
              height="352"
              loading="lazy"
              allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
              className="block rounded-xl bg-black"
            />
          </div>
        </div>
      </div>

      <div className="mt-24 flex justify-center md:mt-32" aria-hidden>
        <motion.p
          className="type-wide select-none whitespace-nowrap text-[clamp(7rem,29vw,30rem)] uppercase leading-[0.78]"
          style={{ fontStretch }}
        >
          Lil 9
        </motion.p>
      </div>

      <div className="gutter type-ui flex flex-wrap items-center justify-between gap-4 border-t border-black/20 py-6 text-sm">
        <p>© {new Date().getFullYear()} Lil 9. All rights reserved.</p>
        <button
          type="button"
          onClick={() => scrollToTarget('#top')}
          className="group relative pb-0.5"
        >
          Back to top
          <span className="absolute bottom-0 left-0 h-px w-full origin-left bg-current transition-transform duration-500 group-hover:scale-x-0 group-hover:origin-right" />
        </button>
      </div>
    </footer>
  );
}

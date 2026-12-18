import { useRef, useState } from 'react';
import { motion, useMotionTemplate, useReducedMotion, useTransform } from 'framer-motion';
import { Check, Copy } from 'lucide-react';
import { SiApplemusic, SiInstagram, SiSpotify, SiYoutube } from 'react-icons/si';
import type { IconType } from 'react-icons';
import { LINKS, SOCIALS } from '@/content';
import { useProgress } from '@/hooks/use-progress';

const ICONS: Record<(typeof SOCIALS)[number]['name'], IconType> = {
  Spotify: SiSpotify,
  'Apple Music': SiApplemusic,
  Instagram: SiInstagram,
  YouTube: SiYoutube,
};

export function Booking() {
  const [copied, setCopied] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(LINKS.email);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      window.location.href = `mailto:${LINKS.email}`;
    }
  };

  return (
    <section id="booking" aria-labelledby="booking-title" className="bg-night px-[var(--pad)] pb-20 pt-24 md:pb-28 md:pt-36">
      <div className="mx-auto grid max-w-[1680px] gap-x-10 gap-y-14 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <h2 id="booking-title" className="display wd text-[min(11vw,2.75rem)] font-[780] [--wd:100] md:text-[clamp(2.75rem,8vw,8.5rem)]">
            Booking
          </h2>
          <p className="mt-6 max-w-[36ch] text-lead text-pale">For shows, features and press, send an email.</p>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a
              href={`mailto:${LINKS.email}`}
              className="display hover-widen wd break-all text-[clamp(1.6rem,4.4vw,4.4rem)] font-[700] normal-case [--wd:80] hover:[--wd:110] focus-visible:[--wd:110]"
            >
              {LINKS.email}
            </a>
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-10 items-center gap-2 border border-plate/30 px-4 text-meta font-semibold transition-colors hover:border-plate"
              aria-live="polite"
            >
              {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
              {copied ? 'Email copied' : 'Copy email'}
            </button>
          </div>
        </div>

        <ul className="self-end border-t border-line lg:col-span-4 lg:col-start-9">
          {SOCIALS.map((s) => {
            const Icon = ICONS[s.name];
            return (
              <li key={s.name} className="border-b border-line">
                <a
                  href={s.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 py-4 text-pale transition-colors hover:text-plate focus-visible:text-plate"
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className="hover-widen wd text-lead font-semibold text-plate [--wd:100] group-hover:[--wd:118]">{s.name}</span>
                  <span className="ml-auto text-meta">{s.handle}</span>
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

export function Footer() {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLElement>(null);
  const progress = useProgress(ref, ['start end', 'end end']);
  const w = useTransform(progress, [0.15, 1], [62, 125]);
  const g = useTransform(progress, [0.15, 1], [200, 860]);
  const settings = useMotionTemplate`'wdth' ${w}`;

  return (
    <footer ref={ref} className="overflow-hidden bg-night px-[var(--pad)] pb-6 pt-10">
      <p
        className="display select-none whitespace-nowrap text-[calc((100vw-2*var(--pad))/3.08)] leading-[0.8] text-plate"
        aria-hidden="true"
      >
        <motion.span
          className="inline-block"
          style={reduce ? { fontVariationSettings: "'wdth' 125", fontWeight: 860 } : { fontVariationSettings: settings, fontWeight: g }}
        >
          LIL{'\u00a0'}9
        </motion.span>
      </p>
      <div className="mt-6 flex flex-col gap-3 border-t border-line pt-5 text-meta text-pale sm:flex-row sm:items-center sm:justify-between">
        <p>© {new Date().getFullYear()} Lil 9. Nonquon, Oshawa.</p>
        <a href="#top" className="sweep self-start pb-0.5 text-plate sm:self-auto">
          Back to top
        </a>
      </div>
    </footer>
  );
}

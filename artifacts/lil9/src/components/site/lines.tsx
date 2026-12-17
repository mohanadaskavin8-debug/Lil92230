import { motion, useReducedMotion } from 'framer-motion';
import type { ElementType } from 'react';

const EASE = [0.16, 1, 0.3, 1] as const;

type LinesProps = {
  lines: string[];
  as?: ElementType;
  className?: string;
  delay?: number;
  stagger?: number;
  /** When set, animate on this flag instead of on scroll into view. */
  show?: boolean;
};

/** Headline whose lines slide up out of a mask, one after another. */
export function Lines({
  lines,
  as: Tag = 'h2',
  className,
  delay = 0,
  stagger = 0.08,
  show,
}: LinesProps) {
  const reduce = useReducedMotion();
  const controlled = show !== undefined;
  if (reduce) {
    return (
      <Tag className={className}>
        {lines.map((line, i) => (
          <span key={`${line}-${i}`} className="block">
            {line}
          </span>
        ))}
      </Tag>
    );
  }
  return (
    <Tag className={className}>
      {lines.map((line, i) => (
        <span key={`${line}-${i}`} className="block overflow-hidden pb-[0.08em] -mb-[0.08em]">
          <motion.span
            className="block will-change-transform"
            initial={{ y: '108%' }}
            {...(controlled
              ? { animate: { y: show ? '0%' : '108%' } }
              : { whileInView: { y: '0%' }, viewport: { once: true, margin: '0px 0px -12% 0px' } })}
            transition={{ duration: 1.1, ease: EASE, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}

/** Split a title into short lines for big condensed headlines. */
export function toLines(title: string, max = 12) {
  const parts = title.split(' / ').flatMap((part, i, all) =>
    i < all.length - 1 ? [`${part} /`] : [part],
  );
  const out: string[] = [];
  for (const part of parts) {
    let line = '';
    for (const word of part.split(' ')) {
      if (line && (line + ' ' + word).length > max) {
        out.push(line);
        line = word;
      } else {
        line = line ? `${line} ${word}` : word;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

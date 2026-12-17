import { motion } from 'framer-motion';

type OdometerProps = {
  value: string;
  className?: string;
  /** Extra full turns per wheel, left to right. Real odometers spin fastest on the right. */
  turns?: number[];
  duration?: number;
  delay?: number;
  stagger?: number;
  /** Start every wheel at 0 and roll up to the value on mount. */
  rollIn?: boolean;
};

const EASE = [0.76, 0, 0.24, 1] as const;

/** Digits on rolling wheels, like the mileage counter on a dashboard. */
export function Odometer({
  value,
  className,
  turns,
  duration = 0.9,
  delay = 0,
  stagger = 0.06,
  rollIn = false,
}: OdometerProps) {
  const chars = value.split('');
  return (
    <span className={className} role="img" aria-label={value}>
      <span aria-hidden className="inline-flex">
        {chars.map((ch, i) => {
          const digit = Number(ch);
          if (Number.isNaN(digit)) {
            return (
              <span key={i} className="inline-block">
                {ch}
              </span>
            );
          }
          const extra = turns?.[i] ?? 0;
          const cells = (extra + 1) * 10;
          return (
            <span
              key={i}
              className="relative inline-block h-[1em] overflow-hidden leading-none"
            >
              <motion.span
                className="flex flex-col"
                initial={rollIn ? { y: '0em' } : false}
                animate={{ y: `${-(extra * 10 + digit)}em` }}
                transition={{ duration: duration + extra * 0.25, ease: EASE, delay: delay + i * stagger }}
              >
                {Array.from({ length: cells }, (_, n) => (
                  <span key={n} className="block h-[1em] leading-none">
                    {n % 10}
                  </span>
                ))}
              </motion.span>
            </span>
          );
        })}
      </span>
    </span>
  );
}

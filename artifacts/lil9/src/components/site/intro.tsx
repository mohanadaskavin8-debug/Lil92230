import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Odometer } from './odometer';
import { lockScroll } from '@/lib/scroll';

const EASE = [0.76, 0, 0.24, 1] as const;
const HOLD_MS = 2300;

/**
 * Opening: the counter rolls up to 2230 like a dashboard odometer,
 * then black and red curtains lift off the hero. Click or any key skips.
 */
export function Intro({ onDone }: { onDone: () => void }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);
    lockScroll(true);
    const timer = window.setTimeout(() => setVisible(false), HOLD_MS);
    const skip = () => setVisible(false);
    window.addEventListener('keydown', skip, { once: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', skip);
    };
  }, []);

  return (
    <AnimatePresence
      onExitComplete={() => {
        lockScroll(false);
        onDone();
      }}
    >
      {visible && (
        <motion.div
          key="signal"
          aria-hidden
          className="fixed inset-0 z-[89] bg-signal"
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.9, ease: EASE, delay: 0.18 } }}
        />
      )}
      {visible && (
        <motion.div
          key="night"
          role="presentation"
          className="fixed inset-0 z-[90] flex cursor-pointer flex-col items-center justify-center bg-night text-plate"
          onClick={() => setVisible(false)}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)', transition: { duration: 0.85, ease: EASE } }}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          >
            <Odometer
              value="2230"
              rollIn
              turns={[1, 1, 2, 3]}
              duration={1.1}
              delay={0.15}
              stagger={0.07}
              className="type-wide block text-[clamp(5rem,24vw,22rem)]"
            />
          </motion.div>
          <motion.p
            className="type-ui mt-6 text-sm text-brick md:text-base"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.2, duration: 0.6 }}
          >
            Lil 9, Nonquon, Oshawa
          </motion.p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

/**
 * A small timeline for the intro: numbers tweened between two values on a
 * schedule, and calls at set times. It can jump ahead (to skip) and stop.
 */
export type Ease = (x: number) => number;

export const EASE = {
  none: (x: number) => x,
  in2: (x: number) => x * x * x,
  out2: (x: number) => 1 - Math.pow(1 - x, 3),
  out1: (x: number) => 1 - (1 - x) * (1 - x),
  inOut1: (x: number) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2),
  inOut2: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  expoInOut: (x: number) =>
    x <= 0 ? 0 : x >= 1 ? 1 : x < 0.5 ? Math.pow(2, 20 * x - 10) / 2 : (2 - Math.pow(2, -20 * x + 10)) / 2,
} satisfies Record<string, Ease>;

type Step = { at: number; dur: number; ease: Ease; apply: (p: number) => void; done: boolean };
type Cue = { at: number; fn: () => void; fired: boolean };

export type Timeline = {
  /** From `from` to `to` over `dur` seconds, starting `at` seconds in. Nothing is set before it starts. */
  tween: (at: number, dur: number, from: number, to: number, ease: Ease, set: (v: number) => void) => void;
  call: (at: number, fn: () => void) => void;
  start: () => void;
  /** Seconds since it started. */
  time: () => number;
  /** Jumps ahead to `t` seconds; never back. */
  seek: (t: number) => void;
  kill: () => void;
};

export function createTimeline(onComplete: () => void): Timeline {
  const steps: Step[] = [];
  const cues: Cue[] = [];
  let end = 0;
  let t0 = 0;
  let ahead = 0;
  let raf = 0;
  let running = false;

  const time = () => (running ? (performance.now() - t0) / 1000 + ahead : 0);
  const tick = () => {
    const t = time();
    for (const s of steps) {
      if (s.done || t < s.at) continue;
      const p = s.dur > 0 ? Math.min(1, (t - s.at) / s.dur) : 1;
      s.apply(s.ease(p));
      if (p >= 1) s.done = true;
    }
    for (const c of cues) {
      if (!c.fired && t >= c.at) {
        c.fired = true;
        c.fn();
      }
    }
    if (t >= end) {
      running = false;
      onComplete();
      return;
    }
    raf = requestAnimationFrame(tick);
  };

  return {
    tween(at, dur, from, to, ease, set) {
      steps.push({ at, dur, ease, apply: (p) => set(from + (to - from) * p), done: false });
      end = Math.max(end, at + dur);
    },
    call(at, fn) {
      cues.push({ at, fn, fired: false });
      end = Math.max(end, at);
    },
    start() {
      t0 = performance.now();
      running = true;
      raf = requestAnimationFrame(tick);
    },
    time,
    seek(t) {
      const now = time();
      if (running && t > now) ahead += t - now;
    },
    kill() {
      running = false;
      cancelAnimationFrame(raf);
    },
  };
}

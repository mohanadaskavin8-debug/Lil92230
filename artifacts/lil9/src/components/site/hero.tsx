import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  motion,
  useMotionValueEvent,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Play } from 'lucide-react';
import wall from '@/assets/lil9-wall.webp';
import { NINE_BOUNDS, NINE_PATH, NINE_ZOOM_POINT } from '@/lib/nine';
import { LATEST, LATEST_VIDEO } from '@/content';
import { usePlayVideo } from './video-player';
import { useProgress } from '@/hooks/use-progress';

const EASE = [0.16, 1, 0.3, 1] as const;
const MAX_ZOOM = 60;
// A rectangle far bigger than the screen, with the 9 cut out of it (even-odd fill).
const MASK_PATH = `M-40000 -40000H40000V40000H-40000Z${NINE_PATH}`;

type Layout = { w: number; h: number; k: number; ax: number; ay: number };

function measure(w: number, h: number): Layout {
  const gw = NINE_BOUNDS.x1 - NINE_BOUNDS.x0;
  const gh = NINE_BOUNDS.y1 - NINE_BOUNDS.y0;
  // Size the 9 to the screen: tall on desktop, width-limited on phones.
  const k = Math.min((h * 0.58) / gh, (w * 0.72) / gw);
  const cx = w / 2;
  const cy = h * 0.56;
  const xc = NINE_BOUNDS.x0 + gw / 2;
  const yc = NINE_BOUNDS.y0 + gh / 2;
  // Screen position of the zoom point at scale 1.
  const ax = cx + (NINE_ZOOM_POINT.x - xc) * k;
  const ay = cy - (NINE_ZOOM_POINT.y - yc) * k;
  return { w, h, k, ax, ay };
}

export function Hero({ ready }: { ready: boolean }) {
  const reduce = useReducedMotion();
  const play = usePlayVideo();
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const maskRef = useRef<SVGPathElement>(null);
  const [layout, setLayout] = useState<Layout | null>(null);

  useLayoutEffect(() => {
    const stage = stageRef.current;
    if (!stage) return;
    const update = () => setLayout(measure(stage.clientWidth, stage.clientHeight));
    update();
    const ro = new ResizeObserver(update);
    ro.observe(stage);
    return () => ro.disconnect();
  }, []);

  const scrollYProgress = useProgress(sectionRef, ['start start', 'end end']);

  // The 9 settles in after the intro, then scroll drives the zoom.
  const settle = useSpring(1.25, { stiffness: 60, damping: 18 });
  useEffect(() => {
    if (ready) settle.set(1);
  }, [ready, settle]);

  const zoom = useTransform(scrollYProgress, [0.02, 0.62], [0, 1], { clamp: true });

  const apply = useCallback(() => {
    const path = maskRef.current;
    if (!path || !layout) return;
    const t = reduce ? 0 : zoom.get();
    const s = Math.exp(t * Math.log(MAX_ZOOM)) * settle.get();
    const { k, ax, ay } = layout;
    path.setAttribute(
      'transform',
      `translate(${ax} ${ay}) scale(${k * s} ${-k * s}) translate(${-NINE_ZOOM_POINT.x} ${-NINE_ZOOM_POINT.y})`,
    );
    path.style.visibility = t >= 0.995 ? 'hidden' : 'visible';
  }, [layout, reduce, settle, zoom]);

  useLayoutEffect(apply, [apply]);
  useMotionValueEvent(zoom, 'change', apply);
  useMotionValueEvent(settle, 'change', apply);

  const photoScale = useTransform(zoom, [0, 1], [1.28, 1]);
  const chromeOpacity = useTransform(scrollYProgress, [0, 0.1], [1, 0]);
  const chromeY = useTransform(scrollYProgress, [0, 0.1], [0, -30]);
  const captionOpacity = useTransform(scrollYProgress, [0.58, 0.74], [0, 1]);
  const captionY = useTransform(scrollYProgress, [0.58, 0.8], [60, 0]);
  const shade = useTransform(scrollYProgress, [0.55, 0.85], [0, 1]);

  // "LIL" sits over the 9 like the lettering on a jersey.
  const glyphTop = layout
    ? layout.ay - (NINE_BOUNDS.y1 - NINE_ZOOM_POINT.y) * layout.k
    : 0;
  const glyphWidth = layout ? (NINE_BOUNDS.x1 - NINE_BOUNDS.x0) * layout.k : 0;

  return (
    <section
      ref={sectionRef}
      id="top"
      data-tone="dark"
      className={reduce ? 'relative h-[100svh]' : 'relative h-[280vh]'}
      aria-label="Lil 9"
    >
      <div ref={stageRef} className="sticky top-0 h-[100svh] overflow-hidden bg-night">
        <motion.img
          src={wall}
          alt="Lil 9 against a brick wall at night, white tee, iced-out watches"
          fetchPriority="high"
          className="absolute inset-0 size-full object-cover object-[50%_5%]"
          style={{ scale: photoScale }}
        />
        <motion.div
          aria-hidden
          className="absolute inset-0 bg-gradient-to-t from-black via-black/40 to-black/10"
          style={{ opacity: shade }}
        />

        {layout && (
          <svg
            aria-hidden
            className="absolute inset-0 size-full"
            viewBox={`0 0 ${layout.w} ${layout.h}`}
            preserveAspectRatio="none"
          >
            <path ref={maskRef} d={MASK_PATH} fill="#000" fillRule="evenodd" />
          </svg>
        )}

        {/* Jersey lettering + hero chrome; fades out as the zoom starts */}
        <motion.div className="absolute inset-0" style={{ opacity: chromeOpacity, y: chromeY }}>
          {layout && (
            <motion.p
              aria-hidden
              className="type-cond absolute -translate-x-1/2 text-center text-plate"
              style={{
                left: layout.w / 2,
                top: glyphTop - glyphWidth * 0.36,
                fontSize: glyphWidth * 0.33,
              }}
              initial={{ opacity: 0, y: 24 }}
              animate={ready ? { opacity: 1, y: 0 } : undefined}
              transition={{ duration: 1, ease: EASE, delay: 0.15 }}
            >
              Lil
            </motion.p>
          )}

          <h1 className="sr-only">Lil 9, rapper from Nonquon, Oshawa</h1>

          <motion.div
            className="gutter absolute inset-x-0 bottom-0 flex items-end justify-between gap-6 pb-6 md:pb-9"
            initial={{ opacity: 0, y: 20 }}
            animate={ready ? { opacity: 1, y: 0 } : undefined}
            transition={{ duration: 1, ease: EASE, delay: 0.35 }}
          >
            <p className="type-ui hidden max-w-[16rem] text-sm text-plate/80 sm:block">
              Rapper from Nonquon, Oshawa.
            </p>

            <div className="pointer-events-none absolute left-1/2 hidden -translate-x-1/2 flex-col items-center gap-3 md:flex">
              <span className="type-ui text-xs text-plate/60">Scroll</span>
              <span className="relative block h-10 w-px overflow-hidden bg-plate/20">
                <motion.span
                  className="absolute inset-x-0 top-0 block h-1/2 bg-plate"
                  animate={reduce ? undefined : { y: ['-100%', '200%'] }}
                  transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                />
              </span>
            </div>

            <button
              type="button"
              onClick={() => play(LATEST_VIDEO)}
              className="group type-ui ml-auto flex items-center gap-3 rounded-full bg-plate py-2 pl-2 pr-5 text-sm text-black transition-colors hover:bg-signal"
            >
              <span className="grid size-9 place-items-center rounded-full bg-black text-plate transition-transform duration-500 group-hover:scale-110">
                <Play className="ml-0.5 size-3.5 fill-current" />
              </span>
              <span className="text-left leading-tight">
                <span className="block text-xs text-black/60">New single</span>
                <span className="block">{LATEST.title}</span>
              </span>
            </button>
          </motion.div>
        </motion.div>

        {/* After the zoom: the full photo with a caption */}
        {!reduce && (
          <motion.div
            className="gutter pointer-events-none absolute inset-x-0 bottom-0 grid gap-6 pb-10 md:grid-cols-12 md:items-end md:pb-14"
            style={{ opacity: captionOpacity, y: captionY }}
          >
            <p className="type-cond text-[clamp(3.5rem,13vw,13rem)] text-plate md:col-span-8">
              Nonquon,
              <br />
              Oshawa
            </p>
            <p className="max-w-[34ch] text-base leading-relaxed text-plate/80 md:col-span-4 md:justify-self-end md:text-lg">
              Five years of turning loss into records. Every song carries the names of his day ones.
            </p>
          </motion.div>
        )}
      </div>
    </section>
  );
}

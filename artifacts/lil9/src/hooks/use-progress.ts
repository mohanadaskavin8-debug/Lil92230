import type { RefObject } from 'react';
import { useScroll, useTransform } from 'framer-motion';

type Offset = NonNullable<Parameters<typeof useScroll>[0]>['offset'];

/**
 * Scroll progress (0 to 1) of an element through the viewport.
 *
 * framer-motion can hand opacity animations derived from useScroll to the
 * browser's ViewTimeline. That path mis-tracks tall sticky sections (and
 * Lenis), so the identity transform here keeps every derived value on the
 * JS path, where all of them stay in sync.
 */
export function useProgress(target: RefObject<HTMLElement | null>, offset: Offset) {
  const { scrollYProgress } = useScroll({ target, offset });
  return useTransform(scrollYProgress, (v) => v);
}

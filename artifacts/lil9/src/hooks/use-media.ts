import { useEffect, useState } from 'react';

export function useMedia(query: string, initial = false) {
  const [matches, setMatches] = useState(() =>
    typeof window === 'undefined' ? initial : window.matchMedia(query).matches,
  );

  useEffect(() => {
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);

  return matches;
}

/** True on devices with a precise pointer that can hover (mouse, trackpad). */
export const useFinePointer = () => useMedia('(hover: hover) and (pointer: fine)');

/** Large screens with motion allowed: where the scroll-driven set pieces run. */
export function useCinematic() {
  const wide = useMedia('(min-width: 1024px)');
  const motionOk = useMedia('(prefers-reduced-motion: no-preference)', true);
  return wide && motionOk;
}

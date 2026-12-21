import type { CSSProperties } from 'react';

/**
 * His wordmark: LIL 9 in Archivo at its widest and heaviest. Shared by the
 * intro's copy of it and the masthead so one hands over to the other exactly.
 */
export const MARK_FONT = { wdth: 125, wght: 860 } as const;

/** The navy of his name in smoke, for where it is plain letters. */
export const MARK_NAVY = '#2f4fae';

export const markStyle: CSSProperties = {
  fontVariationSettings: `'wdth' ${MARK_FONT.wdth}`,
  fontWeight: MARK_FONT.wght,
};

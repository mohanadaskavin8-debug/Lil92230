import { createSmoke } from './smoke';
import { MARK_FONT } from './wordmark';

/** How soft the letters are made, in letter heights, and how fine the haze over them is. As in the intro. */
const SOFT = 0.035;
const GLOW = 0.26;
/** Room around the letters for the smoke, in em: its trails climb well above them. */
const ROOM = { left: 0.14, right: 0.14, top: 0.8, bottom: 0.18 };
/** The most px the picture is ever drawn with. */
const BUDGET = 1.2e6;

export type SmokeMark = {
  /** Draws the letters again for the mark at its largest, `px` font size. Smaller, it is the same picture shrunk. */
  layout: (px: number) => void;
  /** Whether the smoke moves. Off, it holds its last frame. */
  live: (on: boolean) => void;
  dispose: () => void;
};

/**
 * His wordmark in navy smoke, as the intro leaves it: the same shader, with no
 * words and his name gathered and steady. `mark` holds the real letters, each
 * marked `data-letter`, which set where the smoke goes; `canvas` sits inside
 * it, sized in em so it grows and shrinks with the mark. Null where it can't
 * be drawn: then the plain letters are the mark.
 */
export function createSmokeMark(mark: HTMLElement, canvas: HTMLCanvasElement, still: boolean): SmokeMark | null {
  let made: ReturnType<typeof createSmoke> = null;
  try {
    made = createSmoke(canvas);
  } catch {
    made = null;
  }
  const field = document.createElement('canvas');
  const pen = field.getContext('2d');
  if (!made || !pen) {
    made?.dispose();
    return null;
  }
  const smoke = made;
  // There are no words: their maps are left empty.
  const blank = document.createElement('canvas');
  blank.width = blank.height = 4;
  const fill = blank.getContext('2d');
  if (fill) {
    fill.fillStyle = '#000';
    fill.fillRect(0, 0, 4, 4);
  }
  smoke.cells(blank);
  smoke.sizes(blank);
  const halves = [0, 1].map(() => document.createElement('canvas'));

  let box = { w: 1, h: 1 };
  /** The height of its capitals, in CSS px, at the size it is drawn at. */
  let cap = 1;
  let size = 0;
  let ready = false;
  /** 1 is as sharp as it goes; less where the graphics card can't keep up. */
  let quality = 1;

  const setType = (px: number, family: string) => {
    field.style.fontVariationSettings = `'wdth' ${MARK_FONT.wdth}`;
    field.style.fontStretch = `${MARK_FONT.wdth}%`;
    pen.font = '10px sans-serif';
    pen.font = `${MARK_FONT.wght} expanded ${px.toFixed(2)}px ${family}`;
    if ('fontStretch' in pen) (pen as unknown as { fontStretch: string }).fontStretch = 'expanded';
  };

  const layout = (px: number) => {
    size = px;
    const style = getComputedStyle(mark);
    const fs = parseFloat(style.fontSize) || px;
    const at = mark.getBoundingClientRect();
    const letters = Array.from(mark.querySelectorAll<HTMLElement>('[data-letter]'));
    const row = letters[0]?.parentElement;
    if (!letters.length || !row || at.width === 0) return;

    // Where each letter starts and the line they sit on, in em of the mark, so they hold at any size.
    const probe = document.createElement('span');
    probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
    row.appendChild(probe);
    const base = (probe.getBoundingClientRect().top - at.top) / fs;
    row.removeChild(probe);
    const placed = letters.map((l) => {
      const r = l.getBoundingClientRect();
      return { ch: l.textContent ?? '', x: (r.left - at.left) / fs, w: r.width / fs };
    });
    const tracking = parseFloat(style.letterSpacing) / fs || 0;

    const wEm = at.width / fs + ROOM.left + ROOM.right;
    const hEm = at.height / fs + ROOM.top + ROOM.bottom;
    Object.assign(canvas.style, {
      left: `${-ROOM.left}em`,
      top: `${-ROOM.top}em`,
      width: `${wEm}em`,
      height: `${hEm}em`,
    });
    box = { w: wEm * px, h: hEm * px };
    const sharpest = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(BUDGET / (box.w * box.h)));
    const s = Math.max(0.5, sharpest * quality);
    smoke.size(box.w, box.h, s);

    // The letters as plain shapes, in green: the channel the shader keeps for his name.
    field.width = Math.max(1, Math.round(box.w * s));
    field.height = Math.max(1, Math.round(box.h * s));
    pen.setTransform(1, 0, 0, 1, 0, 0);
    pen.globalCompositeOperation = 'source-over';
    pen.fillStyle = '#000';
    pen.fillRect(0, 0, field.width, field.height);
    const family = style.fontFamily || 'Archivo, sans-serif';
    setType(px * s, family);
    cap = (pen.measureText('H').actualBoundingBoxAscent || 0.69 * px * s) / s;
    // Should the pen draw the type at the wrong width, stretch its letters to the page's.
    const real = placed.find((l) => l.ch === 'L');
    const drawn = pen.measureText('L').width / (px * s);
    let by = real && drawn > 0 ? (real.w - tracking) / drawn : 1;
    if (!Number.isFinite(by) || Math.abs(by - 1) < 0.02) by = 1;
    pen.fillStyle = 'rgb(0,255,0)';
    pen.textAlign = 'left';
    pen.textBaseline = 'alphabetic';
    for (const l of placed) {
      if (!l.ch.trim()) continue;
      pen.setTransform(by, 0, 0, 1, (ROOM.left + l.x) * px * s, (ROOM.top + base) * px * s);
      pen.fillText(l.ch, 0, 0);
    }
    pen.setTransform(1, 0, 0, 1, 0, 0);
    const soft = SOFT * cap * s;
    smoke.field(field, cap, { low: soft, high: soft, name: soft });

    // And small and blurred, for the haze, by halving.
    const gw = Math.max(8, Math.round(box.w / (GLOW * cap)));
    const gh = Math.max(8, Math.round(box.h / (GLOW * cap)));
    let times = 0;
    while (gw << (times + 1) <= field.width && gh << (times + 1) <= field.height) times++;
    let from = field;
    for (let k = times; k >= 0; k--) {
      const to = halves[k % 2];
      to.width = gw << k;
      to.height = gh << k;
      to.getContext('2d')?.drawImage(from, 0, 0, to.width, to.height);
      from = to;
    }
    smoke.glow(from);
    ready = true;
    draw(performance.now());
  };

  const start = performance.now();
  const draw = (now: number) => {
    if (!ready || !smoke.alive()) return;
    smoke.draw({
      time: still ? 6 : (now - start) / 1000,
      shown: 0,
      span: 3,
      words: 0,
      name: 1,
      calm: 1,
      heat: 0,
      nameNavy: 1,
      out: 0,
      unit: cap * 0.7,
      low: cap,
      high: cap,
      nameUnit: cap,
      centreX: box.w / 2,
      centreY: box.h / 2,
    });
  };

  let on = false;
  let raf = 0;
  let last = 0;
  let slow = 0;
  const tick = (now: number) => {
    raf = 0;
    if (!on || document.hidden) return;
    const dt = last ? now - last : 16;
    last = now;
    // A graphics card that can't keep up gets a smaller picture to fill.
    slow = dt > 40 ? slow + (dt > 90 ? 4 : 1) : 0;
    if (slow >= 12 && quality > 0.4) {
      slow = 0;
      quality *= 0.7;
      layout(size);
    }
    draw(now);
    raf = requestAnimationFrame(tick);
  };
  const wake = () => {
    if (on && !raf && !document.hidden) {
      last = 0;
      raf = requestAnimationFrame(tick);
    }
  };
  document.addEventListener('visibilitychange', wake);

  return {
    layout,
    live(next) {
      on = next && !still;
      if (on) wake();
    },
    dispose() {
      on = false;
      cancelAnimationFrame(raf);
      document.removeEventListener('visibilitychange', wake);
      smoke.dispose();
    },
  };
}

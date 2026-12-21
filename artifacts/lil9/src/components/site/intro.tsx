import { useLayoutEffect, useRef } from 'react';
import { createSmoke, type Smoke } from '@/lib/smoke';
import { createTimeline, EASE, type Timeline } from '@/lib/timeline';
import { MARK_FONT, MARK_NAVY, markStyle } from '@/lib/wordmark';

export type IntroVariant = 'full' | 'short';

const NAME = 'LIL 9';
const LETTERS = NAME.split('');

/** His name, his records and the two he lost. These come up in smoke before the name gathers. */
const WORDS = ['LIL 9', 'FREE THE MEN', '22 OR THE 30', 'BLITZ', 'LONG LIVE JOJO', 'LONG LIVE G30', '2230'];
/** How much of the wall each one gets. LIL 9 and 2230 come up most: over half the wall between them. */
const WEIGHT = [4, 1, 1, 1, 1, 1, 4];
/** LIL 9 and 2230 are in navy smoke; the rest in white. */
const NAVY = [true, false, false, false, false, false, true];
const SHARE = WEIGHT.map((n) => n / WEIGHT.reduce((a, b) => a + b, 0));

/** How long the loader may take, in ms. The first visit builds the wall up; a refresh puts it up at once. */
const TIMING = {
  full: { min: 1400, max: 5000 },
  short: { min: 420, max: 2200 },
} as const;

// ---------- The wall: a few big words, in letters of smoke ----------
/** A cut of the type: its weight, and its width both by name and as the font's own axis has it. */
type Cut = { weight: number; stretch: string; wdth: number };
/** Two cuts of the same type, both heavy so they hold their shape as smoke: tall and narrow, or wide. */
const LOOKS = [
  { weight: 900, stretch: 'extra-condensed', wdth: 62, share: 0.6 },
  { weight: 860, stretch: 'expanded', wdth: 125, share: 0.4 },
] as const;
/** The cut his wordmark is set in. */
const SIGN: Cut = { weight: MARK_FONT.wght, stretch: 'expanded', wdth: MARK_FONT.wdth };
/** Every letter the words use, once: a line to check the width of the type with. */
const SAMPLE = Array.from(new Set(WORDS.join('').replace(/ /g, ''))).join('');
/** How big the letters are for the screen: a smaller number means more rows of smaller words. */
const ROWS = 0.15;
/** The space between two words in a row, in letter heights. */
const GAP = 0.42;
/** The space between two rows, in row heights. */
const LEAD = 0.26;
/** How soft the letters are made, in letter heights. The smoke is cut out of that softness. */
const SOFT = 0.035;
/** How fine the haze over the letters is: the size of one px of it, in letter heights. */
const GLOW = 0.26;
/** How many words go by while one gathers. */
const SPAN = 3;
/** The words as often as their share, to draw from. */
const DRAW = WEIGHT.flatMap((n, w) => Array.from({ length: n }, () => w));
/** A row the search has chosen: its words and their looks, how tall it comes out, and how far it is from ideal. */
type Pick = { words: number[]; looks: number[]; h: number; miss: number };

type Item = {
  /** Its place in WORDS and in LOOKS. */
  word: number;
  look: number;
  /** When it comes up: 0 is first. */
  order: number;
  /** Each letter sits a little off true, like something lettered by hand: its turn, its drop and its size. */
  jit: { r: number; dy: number; s: number }[];
  /** Its box on the wall, in px: the left edge, the line it sits on, the width and the letter height. Set by `place`. */
  x: number;
  y: number;
  w: number;
  h: number;
};
type Row = { items: Item[] };

const rand = (a: number, b: number) => a + Math.random() * (b - a);
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

type Props = {
  variant: IntroVariant;
  /** The wall starts to lift: the page can begin its own entrance. */
  onReveal: () => void;
  /** His name has landed in the masthead: the masthead takes over from here. */
  onLand: () => void;
  /** Nothing of the loader is left on screen. */
  onComplete: () => void;
};

/**
 * A black wall. Big words come up on it in letters of navy and white smoke as
 * the page loads, from the middle out, until the screen is full: LIL 9 and
 * 2230 most of all, with FREE THE MEN, 22 OR THE 30, BLITZ, LONG LIVE JOJO and
 * LONG LIVE G30. They are set in rows that run edge to edge. Then the words
 * let go, the smoke draws together and gathers into LIL 9 in navy, and holds.
 * The wall fades from the page and the smoke name rides up into the masthead,
 * which carries on as the same navy smoke. Where the smoke can't be drawn his
 * wordmark simply comes on in navy and rides up instead.
 */
export function Intro({ variant, onReveal, onLand, onComplete }: Props) {
  const root = useRef<HTMLDivElement>(null);
  const cb = useRef({ onReveal, onLand, onComplete });
  cb.current = { onReveal, onLand, onComplete };
  const skipHint =
    typeof window !== 'undefined' && window.matchMedia('(pointer: fine)').matches ? 'Click to skip' : 'Tap to skip';

  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const q = <T extends Element = HTMLElement>(s: string) => Array.from(el.querySelectorAll<T & Element>(s)) as T[];
    const bg = q<HTMLDivElement>('[data-bg]')[0];
    const glow = q<HTMLDivElement>('[data-glow]')[0];
    const sign = q<HTMLDivElement>('[data-sign]')[0];
    const counter = q<HTMLSpanElement>('[data-count]')[0];
    const wallEl = q<HTMLDivElement>('[data-wall]')[0];
    const canvas = q<HTMLCanvasElement>('[data-smoke]')[0];
    const field = q<HTMLCanvasElement>('[data-pen]')[0];
    const probe = q<HTMLSpanElement>('[data-probe]')[0];
    const grain = q<HTMLDivElement>('[data-grain]')[0];
    const corners = q<HTMLDivElement>('[data-corner]');
    if (!bg || !glow || !sign || !counter || !wallEl || !canvas || !field || !probe || !grain) return;

    const quick = variant === 'short';
    const { min, max } = TIMING[variant];
    const show = (node: HTMLElement, alpha: number) => {
      node.style.opacity = String(alpha);
      node.style.visibility = alpha > 0 ? 'visible' : 'hidden';
    };

    // ---------- Layout: the wordmark centred, sized to the screen ----------
    let W = window.innerWidth;
    let H = window.innerHeight;
    let signFs = 100;
    let mast = { left: 0, top: 0, fs: 0 };
    /** The top left of the wordmark while it stands in the middle. */
    let origin = { x: 0, y: 0 };
    let tl: Timeline | null = null;
    let revealAt = 0;
    /** How far the wordmark is on its way to the masthead, from 0 to 1. */
    const morph = { e: 0 };

    const apply = (e: number) => {
      sign.style.fontSize = `${lerp(signFs, mast.fs || signFs, e)}px`;
      const w = sign.offsetWidth;
      const h = sign.offsetHeight;
      const x = lerp((W - w) / 2, mast.left, e);
      const y = lerp((H - h) / 2 - H * 0.035, mast.top, e);
      sign.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      // The smoke carries his name the same way: the whole picture moves and
      // shrinks so the letters in it land on the masthead's, letter for letter.
      const k = (mast.fs || signFs) / signFs;
      const tx = e * (mast.left - k * origin.x);
      const ty = e * (mast.top - k * origin.y);
      canvas.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) scale(${lerp(1, k, e).toFixed(5)})`;
    };

    // ---------- The smoke ----------
    /** What the smoke is doing. The loader and the timeline move these, and `frame` draws them. */
    const fx = { shown: 0, words: 1, name: 0, calm: 0 };
    // The letters are drawn on `field` as plain shapes, for the smoke to be cut from.
    const cells = document.createElement('canvas');
    const sizes = document.createElement('canvas');
    // Two more to halve that drawing between, down to something small and blurred for the haze.
    const halves = [0, 1].map(() => document.createElement('canvas'));
    const pen = field.getContext('2d');
    const brush = cells.getContext('2d');
    const nib = sizes.getContext('2d');
    let smoke: Smoke | null = null;
    try {
      smoke = pen && brush && nib ? createSmoke(canvas) : null;
    } catch {
      smoke = null;
    }
    // Where it can't be drawn there is no wall: the wordmark simply comes on.
    if (!smoke) canvas.style.display = 'none';
    const family = getComputedStyle(sign).fontFamily || 'Archivo, sans-serif';
    probe.style.fontFamily = family;

    /**
     * Sets the pen's type: a cut of it, at a size in px. Browsers differ in
     * where their canvas takes the width of the type from, so it is given every
     * way there is: by name in the pen's font, on the pen itself where it has
     * such a thing, and in the style of the canvas, which the pen inherits.
     */
    let penWdth = 0;
    const setType = (cut: Cut, px: number) => {
      if (!pen) return;
      if (cut.wdth !== penWdth) {
        penWdth = cut.wdth;
        field.style.fontVariationSettings = `'wdth' ${cut.wdth}`;
        field.style.fontStretch = `${cut.wdth}%`;
        // The pen only reads that style when its font changes: make sure it does.
        pen.font = '10px sans-serif';
      }
      pen.font = `${cut.weight} ${cut.stretch} ${px.toFixed(2)}px ${family}`;
      if ('fontStretch' in pen) (pen as unknown as { fontStretch: string }).fontStretch = cut.stretch;
    };
    /**
     * And should a browser's pen still draw the wrong width, this is what its
     * letters must be stretched by to come out as wide as real text in that
     * cut: the width of a line of text on the page over the pen's own. 1 where
     * the pen has it right.
     */
    const stretchFor = (cut: Cut, text: string) => {
      if (!pen) return 1;
      probe.style.fontWeight = String(cut.weight);
      probe.style.fontVariationSettings = `'wdth' ${cut.wdth}`;
      probe.textContent = text;
      const real = probe.getBoundingClientRect().width;
      setType(cut, 100);
      const drawn = pen.measureText(text).width;
      const by = real > 0 && drawn > 0 ? real / drawn : 1;
      return Math.abs(by - 1) > 0.02 ? by : 1;
    };

    /** Each look at 100px: how tall its capitals are, how far each letter runs, and what the pen's letters are stretched by. */
    let metrics = LOOKS.map(() => ({ cap: 69, adv: new Map<string, number>(), by: 1 }));
    /** How wide each word is for its letter height: by look, then by word. */
    let ratio: number[][] = LOOKS.map(() => WORDS.map(() => 3));
    /** How tall the capitals of his wordmark are, for its font size, and what the pen's letters are stretched by. */
    let signCap = 0.69;
    let signBy = 1;
    const measureAll = () => {
      if (!pen) return;
      metrics = LOOKS.map((look) => {
        const by = stretchFor(look, SAMPLE);
        setType(look, 100);
        const cap = pen.measureText('H').actualBoundingBoxAscent || 69;
        const adv = new Map<string, number>();
        for (const ch of SAMPLE) adv.set(ch, pen.measureText(ch).width * by);
        adv.set(' ', pen.measureText(' ').width * by);
        return { cap, adv, by };
      });
      ratio = metrics.map((m) => WORDS.map((word) => word.split('').reduce((a, ch) => a + (m.adv.get(ch) ?? 50), 0) / m.cap));
      signBy = stretchFor(SIGN, NAME);
      setType(SIGN, 100);
      signCap = (pen.measureText('H').actualBoundingBoxAscent || 69) / 100;
    };

    /** The rows, top to bottom, and every word in the order it comes up. */
    let rows: Row[] = [];
    let items: Item[] = [];
    let composed = false;
    /** A typical letter height on the wall, then the smallest and the tallest, in px. */
    let unit = 100;
    let low = 100;
    let high = 100;
    /** How much of the wall the rows cover, whichever way they fall short: 1 is all of it. */
    let cover = 1;
    /** His wordmark as it stands in the middle: where each letter starts, and the line they sit on. */
    let signAt: { ch: string; x: number }[] = [];
    let signBase = 0;

    /**
     * A row of one to four words that comes out about `want` tall when it runs
     * edge to edge. It leans towards a mix of looks and the words the wall has
     * had least of, for the share each is meant to get.
     */
    const pickRow = (
      width: number,
      want: number,
      above: Pick | null,
      used: number[],
      looks: number[],
      last: boolean,
      urgent: boolean,
    ) => {
      let least = Infinity;
      for (let w = 0; w < used.length; w++) least = Math.min(least, used[w] / WEIGHT[w]);
      const placed = looks.reduce((a, b) => a + b, 0);
      const row = [0, 0, 0, 0];
      const words = [0, 0, 0, 0];
      /** Whether the row being tried already has this word in its first `n` places. */
      const has = (w: number, n: number) => {
        for (let i = 0; i < n; i++) if (words[i] === w) return true;
        return false;
      };
      const count = LOOKS.map(() => 0);
      let best: Pick = { words: [], looks: [], h: want, miss: Infinity };
      for (let t = 0; t < 60; t++) {
        const n = 1 + Math.floor(Math.random() * Math.min(4, WORDS.length));
        count.fill(0);
        let sum = GAP * (n - 1);
        let repeats = 0;
        let overuse = 0;
        // Words the wall hasn't had yet: every one of them should come up somewhere.
        let fresh = 0;
        for (let i = 0; i < n; i++) {
          // The next word is one this row doesn't have yet, drawn by the share each is meant to get.
          let w = DRAW[Math.floor(Math.random() * DRAW.length)];
          for (let tries = 0; tries < 8 && has(w, i); tries++) w = DRAW[Math.floor(Math.random() * DRAW.length)];
          if (has(w, i)) for (w = 0; has(w, i); w++);
          words[i] = w;
          const k = Math.floor(Math.random() * LOOKS.length);
          row[i] = k;
          count[k]++;
          sum += ratio[k][w];
          if (above?.words.includes(w)) repeats += 1 / WEIGHT[w];
          overuse += used[w] / WEIGHT[w] - least;
          if (!used[w]) fresh++;
        }
        const h = width / sum;
        // How far this row would take each look over its share of the wall.
        let overLook = 0;
        for (let k = 0; k < count.length; k++) overLook += Math.max(0, looks[k] + count[k] - LOOKS[k].share * (placed + n) - 0.6);
        const oneLook = n > 1 && count[row[0]] === n;
        // Two one-word rows in the same look, one on top of the other, read as a list.
        const stacked = n === 1 && above?.words.length === 1 && above.looks[0] === row[0];
        const miss =
          Math.abs(Math.log(h / want)) * (last ? 2.5 : 1) +
          (oneLook ? 0.1 : 0) +
          (stacked ? 0.2 : 0) +
          repeats * 0.2 +
          overuse * 0.16 +
          overLook * 0.14 -
          fresh * (urgent ? 1.2 : 0.12) +
          Math.random() * 0.05;
        if (miss < best.miss) best = { words: words.slice(0, n), looks: row.slice(0, n), h, miss };
      }
      return best;
    };

    /** One way to fill the wall, and how far it is from a good one. */
    const plan = (width: number, height: number, count: number) => {
      const used = WORDS.map(() => 0);
      const looks = LOOKS.map(() => 0);
      // Rows differ a little in height, so some words are bigger than others.
      const weights = Array.from({ length: count }, () => rand(0.8, 1.3));
      let weightLeft = weights.reduce((a, b) => a + b, 0);
      const gap = (LEAD * height) / (count + LEAD * (count - 1));
      let left = height - gap * (count - 1);
      const picks: Pick[] = [];
      let cost = 0;
      let sum = 0;
      let least = Infinity;
      for (let r = 0; r < count; r++) {
        // Each row aims for its share of the height that is left, so a miss evens out below.
        const want = Math.max(height * 0.04, (left * weights[r]) / weightLeft);
        // Running out of rows with words still to come up: they go in now, even if the row comes out small.
        const urgent = count - r <= 2 && used.filter((n) => !n).length >= count - r;
        const pick = pickRow(width, want, picks[r - 1] ?? null, used, looks, r === count - 1, urgent);
        picks.push(pick);
        cost += pick.miss / count;
        left -= pick.h;
        weightLeft -= weights[r];
        pick.words.forEach((w, i) => {
          used[w]++;
          looks[pick.looks[i]]++;
        });
        sum += pick.h;
        least = Math.min(least, pick.h);
      }
      // What is left over is how far the wall is from its height. Too tall is worse than too short.
      const off = left / height;
      const placed = looks.reduce((a, b) => a + b, 0);
      const offLooks = looks.reduce((a, n, k) => a + Math.abs(n / placed - LOOKS[k].share), 0);
      // How far each word is from the share it is meant to get, and how many never come up.
      let offWords = 0;
      let missing = 0;
      used.forEach((n, w) => {
        offWords += Math.abs(n / placed - SHARE[w]);
        if (!n) missing++;
      });
      cost +=
        (off < 0 ? -off * 6 : off * 2) +
        offWords * 0.9 +
        missing * 2 +
        offLooks * 0.4 +
        // No row should come out much smaller than the rest.
        Math.max(0, 0.7 - least / (sum / count)) * 1.5;
      return { picks, cost };
    };

    /** Chooses what goes on the wall for this screen. */
    const compose = () => {
      const width = wallEl.clientWidth;
      const height = wallEl.clientHeight;
      const count = Math.min(9, Math.max(3, Math.round(height / (ROWS * Math.sqrt(width * height)))));
      let best = plan(width, height, count);
      for (let t = 1; t < 14; t++) {
        const next = plan(width, height, count);
        if (next.cost < best.cost) best = next;
      }
      composed = true;
      rows = best.picks.map((pick) => ({
        items: pick.words.map((word, i) => ({
          word,
          look: pick.looks[i],
          order: 0,
          jit: WORDS[word].split('').map(() => ({ r: rand(-0.045, 0.045), dy: rand(-0.03, 0.03), s: rand(0.96, 1.05) })),
          x: 0,
          y: 0,
          w: 0,
          h: 0,
        })),
      }));
      place();

      // They come up from the middle out, with a little noise so it isn't mechanical.
      const step = height / count;
      items = rows
        .flatMap((row) => row.items)
        .map((it) => ({ it, d: Math.hypot(it.x + it.w / 2 - width / 2, it.y - it.h / 2 - height / 2) / step + rand(0, 0.5) }))
        .sort((a, b) => a.d - b.d)
        .map((entry, i) => {
          entry.it.order = i;
          return entry.it;
        });
      paint();
    };

    /** Sets every row edge to edge, then fits the rows to the height of the wall. */
    const place = () => {
      if (!rows.length) return;
      const width = wallEl.clientWidth;
      const height = wallEl.clientHeight;
      const heights = rows.map(
        (row) => width / (row.items.reduce((a, it) => a + ratio[it.look][it.word], 0) + GAP * (row.items.length - 1)),
      );
      const mean = heights.reduce((a, b) => a + b, 0) / rows.length;
      const total = mean * (rows.length + LEAD * (rows.length - 1));
      const scale = Math.min(1, height / total);
      const gap = mean * LEAD * scale;
      // Any room left over opens the rows up a little; the rest goes above and below.
      const spare = height - total * scale;
      const extra = rows.length > 1 ? Math.min(gap, spare / (rows.length - 1)) : 0;
      cover = Math.min(scale, (total * scale + extra * (rows.length - 1)) / height);
      let y = (spare - extra * (rows.length - 1)) / 2;
      let sum = 0;
      let n = 0;
      low = Infinity;
      high = 0;
      rows.forEach((row, r) => {
        const h = heights[r] * scale;
        let x = (width * (1 - scale)) / 2;
        for (const it of row.items) {
          it.h = h;
          it.w = ratio[it.look][it.word] * h;
          it.x = x;
          it.y = y + h;
          x += it.w + GAP * h;
          sum += h;
          n++;
        }
        low = Math.min(low, h);
        high = Math.max(high, h);
        y += h + gap + extra;
      });
      unit = sum / n;
    };

    /** The smoke has gone and nothing more is drawn. */
    let over = false;
    /** What the last drawing was made for, so the same one is never made twice. */
    let painted = '';
    /** Goes up when the type changes under the letters. */
    let cut = 0;
    /** Draws the letters the smoke is cut from: the words in red, his name in green. */
    const paint = () => {
      if (!smoke || !pen || !brush || !nib || over || !composed) return;
      const nameUnit = signFs * signCap;
      // Drawn small: the smoke is cut from a softened copy, so it only has to be
      // fine enough for the softest edge, which is the smallest letters'.
      const s = Math.min(
        2,
        window.devicePixelRatio || 1,
        Math.max(0.4, 1.6 / (SOFT * Math.min(low, nameUnit))),
        Math.sqrt(1.2e6 / (W * H)),
      );
      const ox = wallEl.offsetLeft;
      const oy = wallEl.offsetTop;
      const key = [cut, W, H, s, ox, oy, signFs, signBase, signBy]
        .concat(
          metrics.map((m) => m.by),
          signAt.map((l) => l.x),
          items.flatMap((it) => [it.word, it.look, it.order, it.x, it.y, it.h]),
        )
        .map((n) => n.toFixed(2))
        .join();
      if (key === painted) return;
      painted = key;

      // A small map of the wall: which word owns each spot, by the order they
      // come up, and in green whether that word is in navy.
      const cs = 0.25;
      cells.width = Math.max(1, Math.ceil(W * cs));
      cells.height = Math.max(1, Math.ceil(H * cs));
      const top = (it: Item) => oy + it.y - it.h;
      /** Where each row's share of the wall starts and ends: halfway to the rows next to it. */
      const bands = rows.map((row, r) => [
        r ? Math.round(((oy + rows[r - 1].items[0].y + top(row.items[0])) / 2) * cs) : 0,
        r < rows.length - 1 ? Math.round(((oy + row.items[0].y + top(rows[r + 1].items[0])) / 2) * cs) : cells.height,
      ]);
      rows.forEach((row, r) => {
        const [y0, y1] = bands[r];
        row.items.forEach((it, i) => {
          const before = row.items[i - 1];
          const after = row.items[i + 1];
          const x0 = before ? Math.round((ox + (before.x + before.w + it.x) / 2) * cs) : 0;
          const x1 = after ? Math.round((ox + (it.x + it.w + after.x) / 2) * cs) : cells.width;
          brush.fillStyle = `rgb(${it.order},${NAVY[it.word] ? 255 : 0},0)`;
          brush.fillRect(x0, y0, x1 - x0, y1 - y0);
        });
      });
      smoke.cells(cells);

      // And how tall the letters are down the screen. In green it runs smoothly
      // from one row to the next, so the smoke moves as one sheet with no seams.
      // In blue each row keeps its own, for how soft its letters are made.
      sizes.width = 4;
      sizes.height = cells.height;
      const spread = high - low;
      const level = (it: Item) => (spread > 0.5 ? Math.round(((it.h - low) / spread) * 255) : 0);
      const tall = nib.createLinearGradient(0, 0, 0, sizes.height);
      for (const row of rows) {
        const it = row.items[0];
        tall.addColorStop(Math.min(1, Math.max(0, (oy + it.y - it.h / 2) / H)), `rgb(0,${level(it)},0)`);
      }
      nib.globalCompositeOperation = 'source-over';
      nib.fillStyle = rows.length ? tall : '#000';
      nib.fillRect(0, 0, sizes.width, sizes.height);
      nib.globalCompositeOperation = 'lighter';
      rows.forEach((row, r) => {
        nib.fillStyle = `rgb(0,0,${level(row.items[0])})`;
        nib.fillRect(0, bands[r][0], sizes.width, bands[r][1] - bands[r][0]);
      });
      smoke.sizes(sizes);

      // The letters themselves, as plain shapes.
      field.width = Math.max(1, Math.round(W * s));
      field.height = Math.max(1, Math.round(H * s));
      pen.globalCompositeOperation = 'source-over';
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.fillStyle = '#000';
      pen.fillRect(0, 0, field.width, field.height);
      pen.textBaseline = 'alphabetic';
      pen.textAlign = 'center';
      pen.fillStyle = 'rgb(255,0,0)';
      for (const it of items) {
        const m = metrics[it.look];
        const look = LOOKS[it.look];
        const fs = (it.h / m.cap) * 100;
        setType(look, fs * s);
        let x = ox + it.x;
        WORDS[it.word].split('').forEach((ch, i) => {
          const adv = ((m.adv.get(ch) ?? 50) * fs) / 100;
          if (ch !== ' ') {
            const j = it.jit[i];
            pen.setTransform(1, 0, 0, 1, (x + adv / 2) * s, (oy + it.y - it.h / 2 + j.dy * it.h) * s);
            pen.rotate(j.r);
            pen.scale(j.s * m.by, j.s);
            pen.fillText(ch, 0, (it.h / 2) * s);
          }
          x += adv;
        });
      }
      // His name goes on top in its own colour, so the two never get in each other's way.
      pen.setTransform(1, 0, 0, 1, 0, 0);
      pen.globalCompositeOperation = 'lighter';
      pen.fillStyle = 'rgb(0,255,0)';
      pen.textAlign = 'left';
      setType(SIGN, signFs * s);
      for (const l of signAt) {
        if (!l.ch.trim()) continue;
        pen.setTransform(signBy, 0, 0, 1, l.x * s, signBase * s);
        pen.fillText(l.ch, 0, 0);
      }
      pen.setTransform(1, 0, 0, 1, 0, 0);
      smoke.field(field, Math.max(high, nameUnit), { low: SOFT * low * s, high: SOFT * high * s, name: SOFT * nameUnit * s });

      // The same drawing again, small and blurred, for the haze: one px of it is
      // about a quarter of a letter. It gets there by halving, which keeps it even.
      const gw = Math.max(8, Math.round(W / (GLOW * unit)));
      const gh = Math.max(8, Math.round(H / (GLOW * unit)));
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
    };

    /** Where the masthead is: the wordmark ends there. */
    const readMast = () => {
      const mark = document.querySelector<HTMLElement>('[data-masthead]');
      if (mark) {
        const r = mark.getBoundingClientRect();
        mast = { left: r.left, top: r.top, fs: parseFloat(getComputedStyle(mark).fontSize) };
      } else {
        mast = { left: 24, top: 84, fs: signFs };
      }
    };
    /** Where the wordmark's letters are while it stands in the middle: the smoke gathers into exactly that. */
    const readSign = () => {
      const letters = Array.from(sign.children) as HTMLElement[];
      // A box with no size sits on the line the letters sit on.
      const mark = document.createElement('span');
      mark.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
      sign.appendChild(mark);
      signBase = mark.getBoundingClientRect().top;
      sign.removeChild(mark);
      signAt = letters.map((letter) => ({ ch: letter.textContent ?? '', x: letter.getBoundingClientRect().left }));
    };

    /** How sharp the smoke is drawn: 1 is full, less where the graphics card can't keep up. */
    let quality = 1;
    /** The least it is ever drawn at, in px of the picture to one CSS px. */
    const COARSEST = 0.6;
    const sharpest = () => Math.min(2, window.devicePixelRatio || 1, Math.sqrt(2.6e6 / (W * H)));
    const sizeSmoke = () => smoke?.size(W, H, Math.max(Math.min(COARSEST, sharpest()), sharpest() * quality));

    /** Measures the screen and the wordmark for it. */
    const fit = () => {
      W = window.innerWidth;
      H = window.innerHeight;
      signFs = 100;
      apply(0);
      const target = Math.min(W * 0.86, 1180);
      signFs = Math.min((target / sign.offsetWidth) * 100, H * 0.3);
      apply(0);
      readSign();
      const at = sign.getBoundingClientRect();
      origin = { x: at.left, y: at.top };
      // Once the wordmark is headed for the masthead, keep its landing place up to date.
      if (tl) readMast();
      apply(morph.e);
      sizeSmoke();
    };
    const layout = () => {
      fit();
      place();
      paint();
    };

    // ---------- Loading ----------
    let skipped = false;
    let dead = false;
    /** How far the load was when the wall could start. */
    let gate = -1;
    let shownPct = -1;
    /** How far `fx.shown` has to go for every word to have gathered. */
    const total = () => Math.max(0, items.length - 1) + SPAN;

    const start = performance.now();
    let lastFrame = start;
    let slow = 0;
    let drawRaf = 0;
    const frame = () => {
      if (!smoke || over || dead) return;
      if (!smoke.alive()) {
        over = true;
        canvas.style.display = 'none';
        return;
      }
      const now = performance.now();
      const dt = now - lastFrame;
      lastFrame = now;
      // A graphics card that can't keep up gets a smaller picture to fill. Smoke is soft anyway.
      // A dozen frames in a row that are a little slow are enough to tell, or three that are very slow.
      if (composed && sharpest() * quality > COARSEST) {
        // (A phone saving its battery draws 30 frames a second however fast it is: that is not slow.)
        slow = dt > 40 ? slow + (dt > 90 ? 4 : 1) : 0;
        if (slow >= 12) {
          slow = 0;
          quality *= dt > 90 ? 0.5 : 0.66;
          sizeSmoke();
        }
      }
      smoke.draw({
        time: (now - start) / 1000,
        shown: fx.shown,
        span: SPAN,
        words: fx.words,
        name: fx.name,
        calm: fx.calm,
        heat: 0,
        nameNavy: 1,
        out: 0,
        unit,
        low,
        high,
        nameUnit: signFs * signCap,
        centreX: W / 2,
        centreY: H / 2 - H * 0.035,
      });
      drawRaf = requestAnimationFrame(frame);
    };
    drawRaf = requestAnimationFrame(frame);

    let fontsReady = false;
    Promise.all([document.fonts?.load(`${MARK_FONT.wght} 1em "Archivo Variable"`), document.fonts?.ready]).then(
      () => {
        fontsReady = true;
        if (dead) return;
        // The real font is in: measure with it, and if nothing is up yet, choose the wall now.
        measureAll();
        cut++;
        fit();
        if (!tl && fx.shown === 0) compose();
        else {
          place();
          paint();
        }
      },
      () => (fontsReady = true),
    );
    const loaded = () => {
      let done = 0;
      let count = 2;
      if (fontsReady) done++;
      if (document.readyState === 'complete') done++;
      document.querySelectorAll<HTMLImageElement>('#top img').forEach((img) => {
        count++;
        if (img.complete) done++;
      });
      return done / count;
    };

    const toReveal = () => {
      if (!tl || tl.time() >= revealAt) return;
      tl.seek(revealAt - 0.01);
    };

    let built = false;
    const build = () => {
      if (built) return;
      built = true;
      // Skipped before the wall was chosen: there is still his name to gather.
      if (!composed) {
        measureAll();
        compose();
      }
      readMast();
      layout();

      const t = createTimeline(() => cb.current.onComplete());
      tl = t;

      // The words let go and draw together, and the smoke gathers into his name.
      const merge = quick ? 0.1 : 0.35;
      const go = quick ? 0.6 : 0.9;
      const gather = quick ? 0.7 : 1;
      // How long his name holds in the middle once it has gathered.
      const hold = quick ? 0.2 : 0.55;
      t.tween(merge, 0.3, 1, 0, EASE.none, (v) => corners.forEach((c) => show(c, v)));
      const from = go * 0.35;
      if (smoke) {
        t.tween(merge, go, 1, 0, EASE.in2, (v) => (fx.words = v));
        t.tween(merge + from, gather, 0, 1, EASE.out2, (v) => (fx.name = v));
        // Gathered, it steadies into the letters of his wordmark, and stays navy smoke.
        t.tween(merge + from + gather * 0.45, gather * 0.5, 0, 1, EASE.inOut1, (v) => (fx.calm = v));
        t.tween(merge + from + gather * 0.6, 0.8, 0, 1, EASE.out2, (v) => (glow.style.opacity = String(v)));
      } else {
        // No smoke: the wordmark itself comes on, in the same navy.
        t.tween(merge, 0.5, 0, 1, EASE.out2, (v) => show(sign, v));
        t.tween(merge, 0.8, 0, 1, EASE.out2, (v) => (glow.style.opacity = String(v)));
      }

      // Then the wall fades off the page and his name rides up into the masthead.
      revealAt = merge + (smoke ? from + gather + hold : quick ? 0.36 : 0.5);
      const ride = quick ? 0.95 : 1.1;
      t.call(revealAt, () => {
        el.style.pointerEvents = 'none';
        removeSkip();
        cb.current.onReveal();
      });
      t.tween(revealAt, quick ? 0.8 : 0.9, 1, 0, EASE.inOut2, (v) => (bg.style.opacity = String(v)));
      t.tween(revealAt, ride, 0, 1, EASE.expoInOut, (v) => {
        morph.e = v;
        apply(v);
      });
      t.tween(revealAt + 0.2, 0.5, 1, 0, EASE.none, (v) => show(grain, v));
      // Landed: the masthead's own smoke comes on as this one goes.
      const land = revealAt + ride;
      t.call(land, () => cb.current.onLand());
      t.tween(land, 0.5, 1, 0, EASE.inOut1, (v) => {
        canvas.style.opacity = String(v);
        sign.style.opacity = String(Math.min(Number(sign.style.opacity || 0), v));
      });
      t.start();

      if (skipped) toReveal();
    };

    const skip = (e: Event) => {
      if (e instanceof KeyboardEvent && ['Tab', 'Shift', 'Alt', 'Control', 'Meta'].includes(e.key)) return;
      skipped = true;
      toReveal();
    };
    const removeSkip = () => {
      window.removeEventListener('pointerdown', skip);
      window.removeEventListener('keydown', skip);
    };
    window.addEventListener('pointerdown', skip);
    window.addEventListener('keydown', skip);

    // A frame later, so the masthead has measured itself for the new size first.
    let resizing = 0;
    const onResize = () => {
      cancelAnimationFrame(resizing);
      resizing = requestAnimationFrame(() => {
        fit();
        place();
        // A phone turned on its side: the rows chosen for the old screen leave
        // most of this one bare, so the wall is chosen again while it still stands.
        if (composed && fx.words > 0.5 && cover < 0.72) {
          compose();
          // Past the loader, every word of the new wall is already up.
          if (tl) fx.shown = total();
        } else paint();
      });
    };
    layout();
    window.addEventListener('resize', onResize);

    let last = start;
    let p = 0;
    let raf = 0;
    const loop = (now: number) => {
      // Skipped while it loads: nothing more comes up, and the wordmark comes on now.
      if (skipped) {
        build();
        return;
      }
      const dt = Math.min(0.25, Math.max(0, (now - last) / 1000));
      last = Math.max(last, now);
      const elapsed = Math.max(0, now - start);
      let target = Math.max(loaded(), Math.min(0.9, elapsed / max));
      if (elapsed >= max) target = 1;
      target = Math.min(target, elapsed / min);
      const k = 1 - Math.exp(-dt * (quick ? 10 : 7));
      p = Math.min(target, p + Math.max((target - p) * k, dt * 0.6));

      // The wall fills as the page loads, at a steady pace that picks up a
      // little. It waits a beat for the font, so nothing comes up in the wrong type.
      if (smoke && (fontsReady || elapsed > 900)) {
        // The font never came: the wall goes up in what there is.
        if (!composed) {
          measureAll();
          compose();
        }
        if (gate < 0) gate = Math.min(p, 0.6);
        const ramp = Math.max(0, (p - gate) / (1 - gate));
        // Never ahead of the load, and never all at once.
        const due = Math.pow(ramp, quick ? 1 : 1.3) * total();
        fx.shown = Math.max(fx.shown, Math.min(due, fx.shown + dt * (total() / (quick ? 0.4 : 1.1))));
      }

      const pct = Math.round(p * 100);
      if (pct !== shownPct) {
        shownPct = pct;
        counter.textContent = String(pct).padStart(3, '0');
      }
      // Once the wall is full the timeline takes over.
      const full = !smoke || (composed && fx.shown >= total() - 0.001);
      if (target >= 1 && p >= 1 && full) build();
      else raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      dead = true;
      cancelAnimationFrame(raf);
      cancelAnimationFrame(resizing);
      cancelAnimationFrame(drawRaf);
      removeSkip();
      window.removeEventListener('resize', onResize);
      tl?.kill();
      smoke?.dispose();
    };
  }, [variant]);

  return (
    <div ref={root} className="fixed inset-0 z-[100] cursor-default select-none overflow-hidden" aria-hidden="true">
      {/* The wall, and the soft navy light his wordmark throws on it. */}
      <div data-bg className="absolute inset-0 bg-night">
        <div
          data-glow
          className="absolute inset-0 opacity-0"
          style={{ background: 'radial-gradient(ellipse 62% 44% at 50% 46%, rgba(36,66,160,0.24), rgba(36,66,160,0) 72%)' }}
        />
      </div>

      {/* The words go up inside this box. They are drawn in smoke, on a canvas further down. */}
      <div data-wall className="absolute bottom-14 left-[var(--pad)] right-[var(--pad)] top-[var(--pad)]" />
      {/* Never seen: the canvas the letters are first drawn on, and a line of real text to check their width against. */}
      <canvas data-pen className="pointer-events-none invisible absolute left-0 top-0 h-0 w-0" />
      <span data-probe className="pointer-events-none invisible absolute left-0 top-0 whitespace-nowrap text-[100px] leading-none tracking-normal" />

      {/* The wordmark: where his name's letters go. Only seen where there is no smoke; it ends exactly as the masthead. */}
      <div
        data-sign
        className="display invisible absolute left-0 top-0 whitespace-nowrap pb-[0.04em] leading-[0.8] will-change-transform"
        style={{ ...markStyle, color: MARK_NAVY }}
      >
        {LETTERS.map((ch, i) => (
          <span key={i} className="inline-block">
            {ch === ' ' ? '\u00a0' : ch}
          </span>
        ))}
      </div>

      {/* The smoke covers the screen. It gathers into his name, then carries it up into the masthead. */}
      <canvas data-smoke className="pointer-events-none absolute inset-0 h-full w-full origin-top-left will-change-transform" />

      <div data-corner className="wd absolute bottom-5 left-[var(--pad)] text-[0.68rem] font-[560] uppercase tracking-[0.3em] text-ash [--wd:75]">
        {skipHint}
      </div>
      <div data-corner className="wd tabular absolute bottom-5 right-[var(--pad)] text-[0.68rem] font-[560] uppercase tracking-[0.3em] text-pale [--wd:75]">
        <span className="mr-2 text-[#2f4fae]">●</span>
        <span data-count>000</span>
      </div>

      <div data-grain className="grain" />
    </div>
  );
}

/**
 * Letters made of smoke, in two colours: navy and white.
 *
 * Ported from the KsBvndz loading screen, where it was red.
 *
 * The intro draws its words as plain shapes on a canvas. This turns that
 * drawing into smoke on the graphics card: it softens the letters, then cuts
 * them back out of that softness with edges that run in waves. They sway, thin
 * trails climb off them, and they can gather out of nothing or let go and
 * drift away.
 */

/** For the screen: vUv starts at the top left, like the page. */
const VERT = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

/** For a picture kept for later: each spot is drawn to the same place it is read from. */
const VERT_KEEP = `
attribute vec2 aPos;
varying vec2 vUv;
void main() {
  vUv = aPos * 0.5 + 0.5;
  gl_Position = vec4(aPos, 0.0, 1.0);
}`;

const PRECISION = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif
`;

/** How many spots to each side the softening reads. */
const TAPS = 12;

/**
 * Softens the letters as they were drawn, one way across and then the other.
 * Each row of words is softened by its own letter height, and his name by its.
 */
const SOFTEN = `${PRECISION}
varying vec2 vUv;
uniform sampler2D uSource;  // r: the words, g: his name
uniform sampler2D uSizes;   // b: how tall the letters of the row at this height are
uniform vec2 uDir;          // one px of the picture, the way this pass goes
uniform vec2 uSoft;         // how soft the smallest and the tallest words are, in px of the picture
uniform float uSoftName;    // and his name

void main() {
  float row = texture2D(uSizes, vec2(0.5, vUv.y)).b;
  vec2 soft = max(vec2(mix(uSoft.x, uSoft.y, row), uSoftName), 0.3);
  // A step is one px, or a little more where the softness is too wide for the taps.
  vec2 stride = max(vec2(1.0), soft * 3.0 / ${TAPS}.0);
  vec2 fall = -0.5 * stride * stride / (soft * soft);
  vec2 sum = vec2(0.0);
  vec2 total = vec2(0.0);
  for (int i = -${TAPS}; i <= ${TAPS}; i++) {
    float x = float(i);
    vec2 w = exp(fall * x * x);
    sum += w * vec2(
      texture2D(uSource, vUv + uDir * x * stride.x).r,
      texture2D(uSource, vUv + uDir * x * stride.y).g
    );
    total += w;
  }
  gl_FragColor = vec4(sum / total, 0.0, 1.0);
}`;

/** How many steps the look below a spot takes. */
const STEPS = 40;

/**
 * Drawn once for each new set of letters: for every spot, how far below it the
 * top of a letter is. The trails of smoke are cut from this.
 */
const BELOW = `${PRECISION}
varying vec2 vUv;
uniform sampler2D uField;
uniform float uStep;  // one step down, as a share of the picture's height

void main() {
  vec2 last = texture2D(uField, vUv).rg;
  // Inside a letter already: nothing to climb.
  vec2 least = 1.0 - step(0.5, last);
  for (int k = 1; k <= ${STEPS}; k++) {
    vec2 here = texture2D(uField, vUv + vec2(0.0, float(k) * uStep)).rg;
    // The first time an edge is crossed: how far down it was, to a fraction of a step.
    vec2 crossed = step(0.5, here) * (1.0 - step(0.5, last));
    vec2 part = clamp((0.5 - last) / max(here - last, vec2(0.001)), 0.0, 1.0);
    least = min(least, mix(vec2(1.0), (float(k) - 1.0 + part) / ${STEPS}.0, crossed));
    last = here;
  }
  gl_FragColor = vec4(least, 0.0, 1.0);
}`;

const FRAG = `${PRECISION}
varying vec2 vUv;
uniform sampler2D uField;  // r: the words, g: his name. Soft-edged, so 0.5 is the outline.
uniform sampler2D uBelow;  // r, g: how far below this spot a letter starts, as a share of uReach
uniform sampler2D uGlow;   // r, g: the letters again, small and blurred
uniform sampler2D uCells;  // r: which word owns this spot, by the order they come up. g: 1 if that word is navy
uniform sampler2D uSizes;  // g: how tall the letters are around here, running smoothly from row to row
uniform sampler2D uNoise;
uniform vec2 uRes;         // the screen, in CSS px
uniform float uPx;         // how many of the picture's px go to one CSS px
uniform float uReach;      // how far below a spot was looked, in CSS px
uniform float uTime;
uniform float uShown;      // how many words have come up so far, and how far the next ones are
uniform float uSpan;       // how many words go by while one gathers
uniform float uWords;      // 1: the words hold. 0: they have let go.
uniform float uName;       // 0 to 1: his name gathers
uniform float uCalm;       // 0 to 1: gathered, it steadies into the letters of his sign
uniform float uHeat;       // 0 to 1: it takes the colour of the sign that comes on behind it
uniform float uNameNavy;   // 1: his name gathers in navy smoke
uniform float uOut;        // 0 to 1: it thins and lifts off the sign
uniform float uUnit;       // a typical letter height, in CSS px
uniform vec2 uRange;       // the smallest and the tallest letters
uniform float uNameUnit;
uniform vec2 uCentre;      // where his name sits

// White smoke: lit almost white, its haze a cool grey.
const vec3 W_HOT = vec3(0.973, 0.976, 0.984);
const vec3 W_LIT = vec3(0.80, 0.82, 0.86);
const vec3 W_DEEP = vec3(0.13, 0.14, 0.17);
// Navy smoke: a deep navy that catches a brighter blue where it is thickest.
const vec3 N_HOT = vec3(0.23, 0.36, 0.78);
const vec3 N_LIT = vec3(0.09, 0.18, 0.48);
const vec3 N_DEEP = vec3(0.02, 0.04, 0.13);
// His sign, once it is on: the site's white.
const vec3 SIGN = vec3(0.933, 0.941, 0.949);

// Smooth noise read from a texture of random numbers: four different values at once.
vec4 vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return texture2D(uNoise, (i + f + 0.5) / 256.0);
}
vec4 fbm(vec2 p) {
  vec4 s = vnoise(p) * 0.5;
  s += vnoise(p * 2.02 + 19.1) * 0.3;
  s += vnoise(p * 4.07 + 47.3) * 0.2;
  return s;
}

// How far along the word that owns this spot is, from 0 (not here yet) to 1 (gathered).
float born(vec2 p) {
  return clamp((uShown - texture2D(uCells, p / uRes).r * 255.0) / uSpan, 0.0, 1.0);
}
float ease(float x) {
  return x * x * (3.0 - 2.0 * x);
}

float edge(float v, float at, float soft) {
#ifdef DERIV
  float aa = fwidth(v) * 0.8 + soft;
#else
  float aa = 0.05 + soft;
#endif
  return smoothstep(at - aa, at + aa, v);
}

// Where the letters are read from for this spot. They sway: a slow drift, waves along
// the strokes, a fine curl. Gathering, they rise into place. Letting go, they keep rising.
// move is how freely: 1 for the words, less for his name once it has steadied.
vec2 sway(vec2 p, float size, float e, float g, float pull, float move, vec4 a1, vec4 a2, vec4 a3) {
  vec2 warp = (a1.xy - 0.5) * 0.2 + (a2.xy - 0.5) * 0.15 + (a3.xy - 0.5) * 0.035;
  warp *= (1.0 + (1.0 - e) * 0.9 + g * 4.0) * move;
  warp.y += g * 0.7 * move - (1.0 - e) * 0.08;
  vec2 pw = p + warp * size;
  return uCentre + (pw - uCentre) * (1.0 + g * pull);
}

/**
 * One set of letters. x is how solid they are here, y how much haze hangs here,
 * z how deep inside a letter this spot is. pick chooses the words or his name;
 * size is the letter height; form and gone are how far it has gathered and how
 * far it has let go; move is how freely it sways; reach is how far up a trail
 * of smoke runs from here.
 */
vec3 letters(vec2 p, vec2 pick, float size, float form, float gone, float cells, float pull, float move, float reach, float navy, vec4 a1, vec4 a2, vec4 a3, out vec2 tint) {
  float g = gone * gone;
  float here = form;
  if (cells > 0.5) here = born(p);
  vec2 pw = sway(p, size, ease(here), g, pull, move, a1, a2, a3);
  if (cells > 0.5) {
    // The word that shows here may not be the one that owns the spot: go by how far along it is.
    here = born(pw);
    pw = sway(p, size, ease(here), g, pull, move, a1, a2, a3);
    here = born(pw);
  }
  float e = ease(here);
  vec2 uv = pw / uRes;
  float f = dot(texture2D(uField, uv).rg, pick);

  // Above a letter: how far down it is, and how far along the word it belongs to.
  float gap = dot(texture2D(uBelow, uv).rg, pick);
  float drop = gap * uReach;
  float source = form;
  if (cells > 0.5) source = born(pw + vec2(0.0, drop + 2.0));
  float live = step(gap, 0.995) * ease(source);
  // Which colour: the word that owns this spot for the letter itself, the one below for a trail.
  float tBody = navy;
  float tTrail = navy;
  if (cells > 0.5) {
    tBody = texture2D(uCells, uv).g;
    tTrail = texture2D(uCells, (pw + vec2(0.0, drop + 2.0)) / uRes).g;
  }

  // Smoke leaves the letters in thin trails, as tall as the letter they come from allows.
  float lift = reach * size * (1.0 + (1.0 - e) * 0.6 + g * 2.0);
  float trail = clamp(0.5 + (lift - drop) / 6.0, 0.0, 1.0) * live;

  // And a thin haze hangs over them, a little above where they are.
  vec2 ph = pw + vec2((a2.w - 0.5) * 0.4, 0.2) * size;
  float haze = dot(texture2D(uGlow, ph / uRes).rg, pick);
  float tHaze = navy;
  if (cells > 0.5) tHaze = texture2D(uCells, ph / uRes).g;
  float under = form;
  if (cells > 0.5) under = ease(born(ph));
  haze *= smoothstep(0.0, 0.3, under) * (1.0 + (1.0 - under) * 1.5 + g * 1.5) * (1.0 - smoothstep(0.45, 1.0, gone));

  // A rough edge and a few small holes, so the shapes are never clean.
  float v = max(f, trail) + (a3.z - 0.5) * 0.16 - smoothstep(0.8, 0.88, a3.w * 0.8 + a2.z * 0.2) * 0.6;
  float at = mix(1.3, 0.5, e) + g * 0.3;
  float body = edge(v, at, (1.0 - e) * 0.2 + g * 0.22);
  body *= 1.0 - smoothstep(0.2, 0.9, gone);
  tint = vec2(mix(tTrail, tBody, step(trail, f)), tHaze);
  return vec3(body, haze, smoothstep(at, at + 0.4, v));
}

void main() {
  vec2 p = vUv * uRes;
  vec2 q = p / uUnit;
  vec4 a1 = fbm(q * 0.5 + vec2(0.0, uTime * 0.09));
  vec4 a2 = fbm(q * 1.7 + vec2(3.7, uTime * 0.24));
  vec4 a3 = vnoise(q * 6.0 + vec2(8.1, uTime * 0.6));
  // The trails wander as they climb, and there are only a few of them.
  float strand = fbm(vec2(q.x * 1.5 + (a1.z - 0.5) * 1.8, q.y * 0.5 + uTime * 0.18)).g;
  float off = abs(strand - 0.5);
#ifdef DERIV
  // How far this spot is from the middle of a trail, in CSS px.
  off /= (fwidth(strand) + 0.0001) * uPx;
  float wisp = 1.0 - smoothstep(0.0, max(2.0, uUnit * 0.045), off);
#else
  float wisp = 1.0 - smoothstep(0.0, 0.03, off);
#endif
  float some = smoothstep(0.5, 0.64, fbm(q * 0.45 + vec2(11.0, uTime * 0.05)).b);
  float reach = wisp * some * 0.9;

  vec3 l = vec3(0.0);
  vec2 tint = vec2(0.0);
  // Whether a spot belongs to his name rather than the words: it alone takes the sign's colour.
  float nameHere = 0.0;
  if (uWords > 0.001) {
    float size = mix(uRange.x, uRange.y, texture2D(uSizes, vUv).g);
    l = letters(p, vec2(1.0, 0.0), size, 1.0, 1.0 - uWords, 1.0, 0.45, 1.0, reach, 0.0, a1, a2, a3, tint);
  }
  if (uName > 0.001 && uOut < 0.999) {
    vec2 nameTint;
    vec3 n = letters(p, vec2(0.0, 1.0), uNameUnit, uName, uOut, 0.0, 0.0, 1.0 - 0.7 * uCalm, reach, uNameNavy, a1, a2, a3, nameTint);
    nameHere = step(l.x, n.x);
    tint = vec2(mix(tint.x, nameTint.x, nameHere), mix(tint.y, nameTint.y, step(l.y, n.y)));
    l = max(l, n);
  }

  float body = clamp(l.x, 0.0, 1.0);
  float haze = clamp(l.y * 0.42 * (0.25 + 0.75 * smoothstep(0.38, 0.62, a2.z)), 0.0, 1.0);
  vec3 deep = mix(W_DEEP, N_DEEP, tint.y);
  vec3 mid = mix(W_LIT * 0.75, N_LIT, tint.y);
  vec3 col = mix(deep, mid, haze) * haze;
  float alpha = haze * 0.9;
  // Inside the letters the smoke is thick and lit: a touch darker at the rim, never quite even.
  // With his sign on behind it, his name glows the sign's own colour all through.
  float heat = uHeat * nameHere;
  vec3 lit = mix(mix(W_LIT, N_LIT, tint.x), mix(W_HOT, N_HOT, tint.x), min(1.0, 0.15 + 0.3 * a1.w));
  lit = mix(lit, SIGN, heat) * mix(0.9, 1.0, max(l.z, heat));
  col = mix(col, lit, body);
  alpha = max(alpha, body);
  gl_FragColor = vec4(col, alpha);
}`;

export type SmokeFrame = {
  /** Seconds since it started. */
  time: number;
  /** How many words have come up, and how far along the next ones are. */
  shown: number;
  /** How many words go by while one gathers. */
  span: number;
  /** 1: the words hold. 0: they have let go. */
  words: number;
  /** 0 to 1: his name gathers. */
  name: number;
  /** 0 to 1: gathered, it steadies into the letters of his sign. */
  calm: number;
  /** 0 to 1: it takes the colour of the sign that comes on behind it. */
  heat: number;
  /** 1: his name gathers in navy smoke, 0: in white. */
  nameNavy: number;
  /** 0 to 1: it thins and lifts off the sign. */
  out: number;
  /** A typical letter height, then the smallest and the tallest, in CSS px. */
  unit: number;
  low: number;
  high: number;
  /** The letter height of his name, and where it sits. */
  nameUnit: number;
  centreX: number;
  centreY: number;
};

export type Smoke = {
  /** The screen in CSS px, and how many of the picture's px go to one of them. */
  size: (width: number, height: number, scale: number) => void;
  /**
   * The letters as plain shapes: red holds the words, green his name. They are
   * softened here: `soft` is by how much, in px of that picture, for the
   * smallest words, the tallest and his name. Send `sizes` first: it says which
   * rows are which. `reach` is how far above a letter its smoke can climb, in CSS px.
   */
  field: (source: HTMLCanvasElement, reach: number, soft: { low: number; high: number; name: number }) => void;
  /** The same letters, small and blurred: the haze over them is made from it. */
  glow: (source: HTMLCanvasElement) => void;
  /** Which word owns each spot, in red: its place in the order they come up. Green is 255 where that word is navy. */
  cells: (source: HTMLCanvasElement) => void;
  /**
   * How tall the letters are down the screen: 0 the smallest, 1 the tallest.
   * Green runs smoothly from one row to the next; blue holds each row's own.
   */
  sizes: (source: HTMLCanvasElement) => void;
  draw: (frame: SmokeFrame) => void;
  /** False once the graphics card has taken the picture away. */
  alive: () => boolean;
  dispose: () => void;
};

/**
 * Sets the effect up on a canvas. Returns null where the browser can't draw it,
 * or says it could only draw it without a graphics card, which is too slow to watch.
 */
export function createSmoke(canvas: HTMLCanvasElement): Smoke | null {
  const gl = canvas.getContext('webgl', {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: 'high-performance',
    failIfMajorPerformanceCaveat: true,
  });
  if (!gl) return null;

  const deriv = !!gl.getExtension('OES_standard_derivatives');
  const build = (vertex: string, fragment: string) => {
    const compile = (type: number, source: string) => {
      const shader = gl.createShader(type);
      if (!shader) return null;
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader;
      gl.deleteShader(shader);
      return null;
    };
    const vert = compile(gl.VERTEX_SHADER, vertex);
    const frag = compile(gl.FRAGMENT_SHADER, fragment);
    const program = gl.createProgram();
    if (!vert || !frag || !program) return null;
    gl.attachShader(program, vert);
    gl.attachShader(program, frag);
    // The one triangle goes in at the same place in every program.
    gl.bindAttribLocation(program, 0, 'aPos');
    gl.linkProgram(program);
    // The program keeps its shaders alive from here.
    gl.deleteShader(vert);
    gl.deleteShader(frag);
    return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
  };
  const soften = build(VERT_KEEP, SOFTEN);
  const below = build(VERT_KEEP, BELOW);
  const program = build(VERT, (deriv ? '#define DERIV\n#extension GL_OES_standard_derivatives : enable\n' : '') + FRAG);
  if (!soften || !below || !program) return null;

  // One triangle that covers the screen.
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
  gl.disable(gl.BLEND);
  gl.disable(gl.DEPTH_TEST);

  const FIELD = 0;
  const CELLS = 1;
  const SIZES = 2;
  const NOISE = 3;
  const BELOW_AT = 4;
  const GLOW = 5;
  /** Where the letters pass through on their way to being softened. */
  const WORK = 6;
  const texture = (unit: number, filter: number, wrap: number) => {
    const tex = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap);
    // Until the real picture arrives: nothing.
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    return tex;
  };
  const textures = [
    texture(FIELD, gl.LINEAR, gl.CLAMP_TO_EDGE),
    texture(CELLS, gl.NEAREST, gl.CLAMP_TO_EDGE),
    texture(SIZES, gl.LINEAR, gl.CLAMP_TO_EDGE),
    texture(NOISE, gl.LINEAR, gl.REPEAT),
    texture(BELOW_AT, gl.LINEAR, gl.CLAMP_TO_EDGE),
    texture(GLOW, gl.LINEAR, gl.CLAMP_TO_EDGE),
  ];
  // The letters as drawn, and softened one way.
  const drawn = texture(WORK, gl.LINEAR, gl.CLAMP_TO_EDGE);
  const half = texture(WORK, gl.LINEAR, gl.CLAMP_TO_EDGE);
  const upload = (unit: number, source: HTMLCanvasElement) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
  };
  // Where a picture is drawn to be kept as a texture.
  const target = gl.createFramebuffer();
  const keep = (unit: number, tex: WebGLTexture | null, w: number, h: number) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
    gl.viewport(0, 0, w, h);
  };

  // Random numbers for the noise, the same every time so the smoke is too.
  const noise = new Uint8Array(256 * 256 * 4);
  let seed = 20441;
  for (let i = 0; i < noise.length; i++) {
    seed = (seed * 16807) % 2147483647;
    noise[i] = seed & 255;
  }
  gl.activeTexture(gl.TEXTURE0 + NOISE);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 256, 256, 0, gl.RGBA, gl.UNSIGNED_BYTE, noise);

  gl.useProgram(soften);
  gl.uniform1i(gl.getUniformLocation(soften, 'uSource'), WORK);
  gl.uniform1i(gl.getUniformLocation(soften, 'uSizes'), SIZES);
  const uDir = gl.getUniformLocation(soften, 'uDir');
  const uSoft = gl.getUniformLocation(soften, 'uSoft');
  const uSoftName = gl.getUniformLocation(soften, 'uSoftName');
  gl.useProgram(below);
  gl.uniform1i(gl.getUniformLocation(below, 'uField'), FIELD);
  const uStep = gl.getUniformLocation(below, 'uStep');
  gl.useProgram(program);
  const at = (name: string) => gl.getUniformLocation(program, name);
  gl.uniform1i(at('uField'), FIELD);
  gl.uniform1i(at('uCells'), CELLS);
  gl.uniform1i(at('uSizes'), SIZES);
  gl.uniform1i(at('uNoise'), NOISE);
  gl.uniform1i(at('uBelow'), BELOW_AT);
  gl.uniform1i(at('uGlow'), GLOW);
  const u = {
    res: at('uRes'),
    px: at('uPx'),
    reach: at('uReach'),
    time: at('uTime'),
    shown: at('uShown'),
    span: at('uSpan'),
    words: at('uWords'),
    name: at('uName'),
    calm: at('uCalm'),
    heat: at('uHeat'),
    nameNavy: at('uNameNavy'),
    out: at('uOut'),
    unit: at('uUnit'),
    range: at('uRange'),
    nameUnit: at('uNameUnit'),
    centre: at('uCentre'),
  };

  let width = 1;
  let height = 1;
  let px = 1;
  let reach = 1;
  let lost = false;
  const onLost = (e: Event) => {
    e.preventDefault();
    lost = true;
  };
  canvas.addEventListener('webglcontextlost', onLost);

  return {
    size(w, h, scale) {
      width = w;
      height = h;
      px = scale;
      const pw = Math.max(1, Math.round(w * scale));
      const ph = Math.max(1, Math.round(h * scale));
      if (canvas.width !== pw || canvas.height !== ph) {
        canvas.width = pw;
        canvas.height = ph;
      }
    },
    field(source, far, soft) {
      if (lost) return;
      reach = far;
      const w = source.width;
      const h = source.height;
      gl.bindFramebuffer(gl.FRAMEBUFFER, target);

      // Soften the letters across, then down.
      gl.useProgram(soften);
      gl.uniform2f(uSoft, soft.low, soft.high);
      gl.uniform1f(uSoftName, soft.name);
      keep(WORK, half, w, h);
      gl.bindTexture(gl.TEXTURE_2D, drawn);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
      gl.uniform2f(uDir, 1 / w, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      keep(FIELD, textures[FIELD], w, h);
      gl.activeTexture(gl.TEXTURE0 + WORK);
      gl.bindTexture(gl.TEXTURE_2D, half);
      gl.uniform2f(uDir, 0, 1 / h);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      // Then look below every spot of the new letters, once.
      keep(BELOW_AT, textures[BELOW_AT], w, h);
      gl.useProgram(below);
      gl.uniform1f(uStep, far / STEPS / height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);

      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.useProgram(program);
    },
    glow: (source) => upload(GLOW, source),
    cells: (source) => upload(CELLS, source),
    sizes: (source) => upload(SIZES, source),
    draw(f) {
      if (lost) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.res, width, height);
      gl.uniform1f(u.px, px);
      gl.uniform1f(u.reach, reach);
      gl.uniform1f(u.time, f.time);
      gl.uniform1f(u.shown, f.shown);
      gl.uniform1f(u.span, f.span);
      gl.uniform1f(u.words, f.words);
      gl.uniform1f(u.name, f.name);
      gl.uniform1f(u.calm, f.calm);
      gl.uniform1f(u.heat, f.heat);
      gl.uniform1f(u.nameNavy, f.nameNavy);
      gl.uniform1f(u.out, f.out);
      gl.uniform1f(u.unit, f.unit);
      gl.uniform2f(u.range, f.low, f.high);
      gl.uniform1f(u.nameUnit, f.nameUnit);
      gl.uniform2f(u.centre, f.centreX, f.centreY);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    alive: () => !lost,
    dispose() {
      canvas.removeEventListener('webglcontextlost', onLost);
      [...textures, drawn, half].forEach((tex) => gl.deleteTexture(tex));
      gl.deleteFramebuffer(target);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(soften);
      gl.deleteProgram(below);
      gl.deleteProgram(program);
    },
  };
}

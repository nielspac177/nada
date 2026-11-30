// Painted skies for the ruins and the Carmel. Each one is painted here, stroke by
// stroke, on a canvas when the place is first entered. No picture is loaded or copied.
//
// The painters named below are a manner of painting and carry no meaning (see
// "The symbols are the saints' own" in docs/design.md). For the same reason
// there is no sun, moon or star over the ruins: in Teresa the light comes from
// the centre of the castle, not from above. The Carmel is not the castle. It has
// always had stars, and its sky is after Van Gogh's Starry Night (1889) at the
// owner's wish: his manner, in a composition of its own.

import * as THREE from 'three/webgpu';
import { makeRng } from '../sim/rng';

type RGB = readonly [number, number, number];
interface Vortex { x: number; y: number; r: number; turn: number }
/** A star, or the moon or sun: the strokes turn round it, and it lights the sky about it. `r` is its whole glow. */
interface Light { x: number; y: number; r: number; core: RGB; halo: RGB; crescent?: boolean }
interface SkyStyle {
  lights?: readonly Light[];
  /** Width of the canvas, if not the usual 4096. */
  size?: number;
  /** Colours from the horizon up to the top of the sky. */
  bands: readonly RGB[];
  /** Colours of the clouds and of the broken touches laid over them. */
  clouds: readonly RGB[];
  /** How much of the sky is cloud, 0 to 1. */
  cover: number;
  /** Stroke length and width, in pixels of a canvas 4096 wide. */
  long: number; wide: number;
  /** Lean of the strokes from level, and how far they wander from it (radians). */
  lean: number; wander: number;
  /** Eddies the strokes turn round. x and y run from 0 to 1; y is 0 at the top. */
  eddies: readonly Vortex[];
  /** How far each stroke strays from the colour under it. */
  broken: number;
}

/** How much of the dome the canvas covers, from straight up to below the horizon. */
export const SKY_SPAN = Math.PI * 0.62;
/** Where the horizon falls on the canvas, from 0 at the top. */
const HORIZON = 0.73;

/** The Carmel's three skies. They are kept once painted: he comes home often. */
export const HOME_SKY = { starry: 10, sunrise: 11, dread: 12 } as const;

const GOLD: RGB = [255, 226, 120], PALE: RGB = [214, 226, 170];
// Scattered by hand all the way round the court, large and small, high and low.
const STARS: Light[] = ([
  [0.03, 0.36, 0.02], [0.09, 0.56, 0.013], [0.15, 0.2, 0.017], [0.2, 0.44, 0.025], [0.27, 0.62, 0.012], [0.31, 0.3, 0.018],
  [0.38, 0.5, 0.014], [0.44, 0.16, 0.02], [0.49, 0.4, 0.023], [0.55, 0.6, 0.013], [0.6, 0.26, 0.018], [0.66, 0.47, 0.021],
  [0.77, 0.58, 0.014], [0.81, 0.3, 0.019], [0.87, 0.48, 0.024], [0.93, 0.18, 0.016], [0.96, 0.62, 0.012],
] as const).map(([x, y, r], i) => ({ x, y, r, core: i % 3 === 1 ? [250, 246, 214] : GOLD, halo: i % 2 ? PALE : [236, 206, 96] }));

const STYLES: Record<number, SkyStyle> = {
  // The Carmel on a clear night: rivers of blue wind, and stars the paint turns round.
  10: { bands: [[132, 170, 176], [58, 108, 170], [30, 66, 142], [18, 36, 94]], clouds: [[190, 212, 200], [110, 160, 200], [44, 92, 168], [24, 48, 116]], cover: 0.56,
    long: 84, wide: 12, lean: 0.1, wander: 0.45, broken: 24,
    eddies: [{ x: 0.12, y: 0.4, r: 0.045, turn: -1 }, { x: 0.255, y: 0.45, r: 0.06, turn: 1 }, { x: 0.425, y: 0.34, r: 0.05, turn: -1 }, { x: 0.575, y: 0.43, r: 0.065, turn: 1 }, { x: 0.735, y: 0.4, r: 0.055, turn: -1 }, { x: 0.93, y: 0.42, r: 0.05, turn: 1 }],
    lights: [...STARS, { x: 0.71, y: 0.2, r: 0.04, core: [255, 206, 84], halo: [240, 220, 130], crescent: true }] },
  // The same wind at sunrise, after each dark night and on the last morning.
  11: { bands: [[255, 196, 112], [248, 160, 118], [206, 146, 170], [112, 140, 194]], clouds: [[255, 224, 150], [244, 140, 100], [220, 160, 190], [140, 160, 206]], cover: 0.5,
    long: 84, wide: 13, lean: 0.1, wander: 0.4, broken: 20, size: 3072,
    eddies: [{ x: 0.2, y: 0.42, r: 0.05, turn: 1 }, { x: 0.45, y: 0.36, r: 0.05, turn: -1 }, { x: 0.93, y: 0.4, r: 0.055, turn: 1 }],
    lights: [{ x: 0.7, y: 0.66, r: 0.075, core: [255, 244, 190], halo: [255, 204, 110] }] },
  // The dark nights: black and dull red, closing in over the court, with no star in
  // it, after Goya's Black Paintings. There is no face or figure in it.
  12: { bands: [[74, 30, 22], [44, 24, 22], [24, 18, 20], [8, 7, 9]], clouds: [[104, 44, 28], [60, 50, 48], [14, 12, 14], [30, 12, 12]], cover: 0.8,
    long: 150, wide: 24, lean: 0.75, wander: 0.9, broken: 9, size: 3072,
    eddies: [{ x: 0.1, y: 0.42, r: 0.09, turn: 1 }, { x: 0.36, y: 0.5, r: 0.08, turn: 1 }, { x: 0.61, y: 0.4, r: 0.1, turn: 1 }, { x: 0.86, y: 0.5, r: 0.08, turn: 1 }] },
  // VII. Nothing but brightness, after Turner's last skies.
  7: { bands: [[255, 190, 78], [250, 196, 112], [226, 178, 168], [120, 158, 206]], clouds: [[255, 224, 130], [246, 160, 78], [226, 168, 170], [142, 178, 214]], cover: 0.55,
    long: 110, wide: 18, lean: 0.12, wander: 1.1, eddies: [], broken: 16 },
  // I. Smoke and umber, laid on thick, after Goya's late walls.
  1: { bands: [[122, 78, 42], [84, 56, 36], [50, 38, 30], [28, 23, 21]], clouds: [[150, 104, 60], [64, 48, 38], [36, 29, 26]], cover: 0.8,
    long: 62, wide: 24, lean: -0.5, wander: 2.2, eddies: [], broken: 7 },
  // II. Long turning strokes of blue, after Van Gogh.
  2: { bands: [[126, 156, 168], [66, 112, 164], [38, 74, 142], [24, 42, 100]], clouds: [[176, 200, 190], [96, 150, 190], [204, 196, 140], [30, 60, 130]], cover: 0.5,
    long: 120, wide: 13, lean: 0.08, wander: 0.35, broken: 26,
    eddies: [{ x: 0.12, y: 0.5, r: 0.1, turn: 1 }, { x: 0.37, y: 0.6, r: 0.075, turn: -1 }, { x: 0.6, y: 0.46, r: 0.12, turn: 1 }, { x: 0.85, y: 0.58, r: 0.085, turn: -1 }] },
  // III. Dry gold in short level touches, after Monet's grainstacks.
  3: { bands: [[232, 160, 78], [222, 162, 96], [168, 146, 134], [96, 118, 150]], clouds: [[244, 200, 124], [206, 128, 84], [150, 132, 168], [120, 140, 168]], cover: 0.5,
    long: 54, wide: 12, lean: 0, wander: 0.18, eddies: [], broken: 20 },
  // IV. Greens, violets and rose, soft as if seen in water, after Monet's lilies.
  4: { bands: [[206, 168, 178], [150, 170, 178], [104, 150, 150], [78, 112, 150]], clouds: [[230, 196, 190], [140, 186, 160], [160, 140, 190], [214, 214, 196]], cover: 0.55,
    long: 74, wide: 15, lean: 0.03, wander: 0.5, eddies: [], broken: 26 },
  // V. Gold, rose and blue in small touches, after Monet's cathedral.
  5: { bands: [[240, 190, 130], [226, 172, 158], [166, 158, 200], [104, 138, 196]], clouds: [[250, 216, 150], [222, 150, 150], [160, 150, 206], [130, 172, 210]], cover: 0.55,
    long: 50, wide: 12, lean: 0.5, wander: 0.7, eddies: [], broken: 24 },
  // VI. A torn storm, cold green-black and white, after El Greco's Toledo.
  6: { bands: [[96, 114, 124], [58, 76, 92], [34, 46, 66], [20, 26, 44]], clouds: [[196, 206, 206], [122, 140, 152], [26, 34, 50], [70, 92, 96]], cover: 0.62,
    long: 150, wide: 17, lean: -0.75, wander: 0.5, broken: 16,
    eddies: [{ x: 0.28, y: 0.48, r: 0.12, turn: -1 }, { x: 0.74, y: 0.54, r: 0.11, turn: 1 }] },
};

// Smooth noise that repeats every `around` steps in x, so the sky has no seam.
function makeNoise(seed: number) {
  const at = (x: number, y: number) => { const s = Math.sin(x * 127.1 + y * 311.7 + seed * 17.3) * 43758.5453; return s - Math.floor(s); };
  const one = (x: number, y: number, around: number) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = x - ix, fy = y - iy;
    const sx = fx * fx * (3 - 2 * fx), sy = fy * fy * (3 - 2 * fy);
    const a = ((ix % around) + around) % around, b = (a + 1) % around;
    const top = at(a, iy) + (at(b, iy) - at(a, iy)) * sx, low = at(a, iy + 1) + (at(b, iy + 1) - at(a, iy + 1)) * sx;
    return top + (low - top) * sy;
  };
  /** x and y from 0 to 1; `around` is how many features go round the sky. */
  return (x: number, y: number, around: number) =>
    one(x * around, y * around * 0.6, around) * 0.6 + one(x * around * 2, y * around * 1.2 + 7, around * 2) * 0.28 + one(x * around * 4, y * around * 2.4 + 19, around * 4) * 0.12;
}

const mix = (a: RGB, b: RGB, t: number): RGB => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const css = (c: RGB, lift: number, alpha: number) =>
  `rgba(${c.map((v) => Math.round(Math.min(255, Math.max(0, v + lift)))).join(',')},${alpha})`;

let kept: { depth: number; texture: THREE.CanvasTexture } | null = null;
const home = new Map<number, THREE.CanvasTexture>();

/** The sky of one dwelling, or one of the Carmel's. Of the dwellings' only the last one painted is kept: they are large. */
export function paintSky(depth: number): THREE.CanvasTexture {
  const key = STYLES[depth] ? depth : 1;
  const athome = key >= HOME_SKY.starry, had = home.get(key);
  if (had) return had;
  if (kept?.depth === key) return kept.texture;
  if (!athome) kept?.texture.dispose();

  const style = STYLES[key];
  const full = style.size ?? 4096, W = Math.min(window.innerWidth, window.innerHeight) < 600 ? full / 2 : full; // smaller on phones
  const H = Math.round(W * (SKY_SPAN / (Math.PI * 2)) * 1.1), scale = W / 4096;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const rng = makeRng(key * 7919), noise = makeNoise(key);

  // The canvas is laid over a dome, which narrows toward its top, as the land does on a
  // map of the world. So round things are measured on the dome and not on the canvas:
  // otherwise the moon is an egg.
  type V3 = readonly [number, number, number];
  const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  /** A point of the canvas on the dome, with the ways that are right and down on the canvas there. */
  const onDome = (x: number, y: number) => {
    const th = Math.max(1e-4, y * SKY_SPAN), ph = x * Math.PI * 2;
    const st = Math.sin(th), ct = Math.cos(th), sp = Math.sin(ph), cp = Math.cos(ph);
    return { at: [st * cp, ct, st * sp] as V3, right: [-sp, 0, cp] as V3, down: [ct * cp, -st, ct * sp] as V3 };
  };
  type Place = ReturnType<typeof onDome>;
  /** Pixels of the canvas for one radian of the dome, going down it. */
  const perRadian = H / SKY_SPAN;
  /** How many pixels across the canvas are as long, on the dome, as one pixel down it. */
  const across = (y: number) => W / (Math.PI * 2 * perRadian) / Math.max(0.08, Math.sin(Math.max(0.01, y) * SKY_SPAN));
  /** How far `p` is from `from`, in radians, and which way that leads: dx is right, dy is down. */
  const away = (p: Place, from: V3) => {
    const c = Math.min(1, Math.max(-1, dot(p.at, from))), d = Math.acos(c), s = Math.sin(d) || 1e-6;
    // The way from `from` to the point, carried on past it.
    return { d, dx: -dot(p.right, from) / s, dy: -dot(p.down, from) / s };
  };
  /** The point of the canvas, in pixels, at `r` radians from a light, in direction `a`. Near the light's own x, not wrapped. */
  const round = (l: Light, a: number, r: number): [number, number] => {
    const c = onDome(l.x, l.y), ca = Math.cos(a) * Math.sin(r), sa = Math.sin(a) * Math.sin(r), cr = Math.cos(r);
    const v = [0, 1, 2].map((i) => c.at[i] * cr + c.right[i] * ca + c.down[i] * sa);
    let x = Math.atan2(v[2], v[0]) / (Math.PI * 2) - l.x;
    x -= Math.round(x);
    return [(l.x + x) * W, (Math.acos(Math.min(1, Math.max(-1, v[1]))) / SKY_SPAN) * H];
  };
  /** The radius of a light's glow, in radians. */
  const glowOf = (l: Light) => (l.r * W) / perRadian;
  const lights = (style.lights ?? []).map((l) => ({ l, at: onDome(l.x, l.y).at, glow: glowOf(l) }));
  const eddies = style.eddies.map((e) => ({ e, at: onDome(e.x, e.y).at, r: (e.r * W) / perRadian }));

  const colourAt = (x: number, y: number): RGB => {
    const up = Math.min(1, Math.max(0, (HORIZON - y) / HORIZON)) * (style.bands.length - 1);
    const i = Math.min(style.bands.length - 2, Math.floor(up));
    let c = mix(style.bands[i], style.bands[i + 1], up - i);
    const cloud = noise(x, y, 5), edge = 1 - style.cover * 0.75;
    if (cloud > edge) {
      const which = Math.min(style.clouds.length - 1, Math.floor(noise(x, y + 3, 9) * 1.3 * style.clouds.length));
      c = mix(c, style.clouds[which], Math.min(0.9, (cloud - edge) * 4));
    }
    const here = onDome(x, y);
    for (const { l, at, glow } of lights) {
      const d = away(here, at).d / glow;
      if (d >= 1) continue;
      if (!l.crescent && d < 0.26) c = l.core; // the moon's shape is painted last
      else c = mix(c, l.halo, Math.min(0.92, (1 - d) * 1.25) * (0.78 + 0.22 * Math.sin(d * 22))); // rings of paint
    }
    // Below the horizon it dims, but not to black: it can be seen through the clearer walls.
    return y > HORIZON ? mix(c, mix([0, 0, 0], style.bands[0], 0.45), Math.min(1, (y - HORIZON) * 6)) : c;
  };

  /** Which way the paint runs, as it looks on the dome. */
  const angleAt = (x: number, y: number): number => {
    const here = onDome(x, y);
    const a = style.lean + (noise(x, y + 11, 4) - 0.5) * 2 * style.wander;
    let vx = Math.cos(a), vy = Math.sin(a);
    for (const { e, at, r } of eddies) {
      const to = away(here, at), pull = 3.2 * Math.exp(-((to.d / r) ** 2));
      vx += -to.dy * e.turn * pull; vy += to.dx * e.turn * pull;
    }
    for (const { at, glow } of lights) {
      const to = away(here, at), d = to.d / glow;
      if (d > 1.5) continue;
      const pull = 6 * Math.min(1, (1.5 - d) * 2); // round it, and nothing else, inside its glow
      vx += -to.dy * pull; vy += to.dx * pull;
    }
    return Math.atan2(vy, vx);
  };

  const stroke = (px: number, py: number, length: number, width: number, alpha: number) => {
    // A stroke that begins in a light's glow stays in it, or the light would trail off across the sky.
    const start = onDome(px / W, py / H);
    for (const { l, at, glow } of lights) {
      if (away(start, at).d / glow < 1.1) { length = Math.min(length, l.r * W * 0.55); width = Math.min(width, l.r * W * 0.16); }
    }
    const base = colourAt(px / W, py / H);
    const shift = rng.range(-style.broken, style.broken);
    const c: RGB = [base[0] + shift + rng.range(-8, 8), base[1] + shift + rng.range(-6, 6), base[2] + shift + rng.range(-8, 8)];
    // Follow the flow for a few short steps.
    const pts: [number, number][] = [];
    let x = px, y = py;
    for (let s = 0; s < 5; s++) {
      pts.push([x, y]);
      const a = angleAt((((x / W) % 1) + 1) % 1, y / H);
      x += (Math.cos(a) * length / 4) * across(y / H); y += Math.sin(a) * length / 4;
    }
    const draw = (dx: number, dy: number, w: number, colour: string) => {
      ctx.strokeStyle = colour; ctx.lineWidth = w;
      ctx.beginPath();
      pts.forEach(([ax, ay], i) => (i ? ctx.lineTo(ax + dx, ay + dy) : ctx.moveTo(ax + dx, ay + dy)));
      ctx.stroke();
    };
    const reach = length * across(Math.max(0, py - length) / H) + width;
    for (const wrap of px < reach ? [0, W] : px > W - reach ? [0, -W] : [0]) {
      draw(wrap, 0, width, css(c, 0, alpha));
      // The ridge of paint: lit on its upper edge, shadowed on its lower.
      draw(wrap, -width * 0.28, width * 0.2, css(c, 22, alpha * 0.7));
      draw(wrap, width * 0.32, width * 0.16, css(c, -20, alpha * 0.6));
    }
  };

  ctx.fillStyle = css(style.bands[1], 0, 1);
  ctx.fillRect(0, 0, W, H);
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  // From broad to fine, as a painter would.
  for (const [count, size, alpha] of [[2200, 2.4, 1], [6500, 1, 0.95], [4500, 0.6, 0.9]] as const) {
    for (let i = 0; i < count; i++) {
      stroke(rng.next() * W, rng.next() * H, style.long * size * scale * rng.range(0.7, 1.3), style.wide * size * scale * rng.range(0.7, 1.25), alpha);
    }
  }

  // Last, short strokes round each light, so that its rings read.
  for (const l of style.lights ?? []) {
    const reach = l.r * W, n = Math.round(90 + l.r * 5200);
    // Every stroke turns away from the middle, so the middle itself is laid in first, as one dab.
    // For the moon it is the colour of its glow: its own shape comes after.
    ctx.fillStyle = css(l.crescent ? mix(l.halo, colourAt(l.x, l.y), 0.5) : l.core, 0, 1);
    for (const wrap of [-W, 0, W]) {
      ctx.beginPath();
      for (let k = 0; k < 40; k++) { const [x, y] = round(l, (k / 40) * Math.PI * 2, glowOf(l) * 0.24); ctx.lineTo(x + wrap, y); }
      ctx.fill();
    }
    for (let i = 0; i < n; i++) {
      const a = rng.range(0, Math.PI * 2), r = Math.sqrt(rng.range(l.crescent ? 0 : 0.03, 1)) * glowOf(l);
      const [x, y] = round(l, a, r);
      stroke(((x % W) + W) % W, y, Math.min(reach * 0.5, style.long * 0.5 * scale), style.wide * 0.6 * scale, 0.95);
    }
  }

  // The moon's own shape goes on over everything. Only the crescent is painted: what
  // is inside its curve is the same glow as outside it.
  for (const l of style.lights ?? []) {
    if (!l.crescent) continue;
    const size = glowOf(l) * 0.46;
    /** Part of a circle, measured in moons from the moon's middle. */
    const arc = (cx: number, cy: number, r: number, a0: number, a1: number) => {
      const path = new Path2D();
      for (let k = 0; k <= 72; k++) {
        const a = a0 + ((a1 - a0) * k) / 72, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
        path.lineTo(...round(l, Math.atan2(y, x), Math.hypot(x, y) * size));
      }
      return path;
    };
    ctx.save();
    const outside = new Path2D();
    outside.rect(0, 0, W, H);
    outside.addPath(arc(-0.44, -0.16, 0.84, 0, Math.PI * 2));
    ctx.clip(outside, 'evenodd');
    const disc = arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fillStyle = css(l.core, 0, 1);
    ctx.fill(disc);
    ctx.clip(disc);
    // Curved touches along it, so that it is painted and not cut out.
    ctx.lineWidth = size * perRadian * 0.07;
    for (let k = 0; k < 9; k++) {
      ctx.strokeStyle = css(l.core, k % 2 ? 26 : -26, 0.8);
      ctx.stroke(arc(0, 0, 0.95 - k * 0.07, -1.9 + k * 0.05, 2.2 - k * 0.04));
    }
    ctx.restore();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  if (athome) home.set(key, texture); else kept = { depth: key, texture };
  return texture;
}

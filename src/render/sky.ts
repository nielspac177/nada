// Painted skies for the ruins. Each one is painted here, stroke by stroke, on
// a canvas when the dwelling is entered. No picture is loaded or copied.
//
// The painters named below are a manner of painting and carry no meaning (see
// "The symbols are the saints' own" in docs/design.md). For the same reason
// there is no sun, moon or star in these skies: in Teresa the light comes from
// the centre of the castle, not from above.

import * as THREE from 'three/webgpu';
import { makeRng } from '../sim/rng';

type RGB = readonly [number, number, number];
interface Vortex { x: number; y: number; r: number; turn: number }
interface SkyStyle {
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

const STYLES: Record<number, SkyStyle> = {
  // VII. Nothing but brightness, after Turner's last skies.
  7: { bands: [[246, 214, 158], [240, 218, 176], [222, 212, 190], [190, 198, 204]], clouds: [[255, 236, 190], [244, 206, 150], [212, 214, 214]], cover: 0.5,
    long: 90, wide: 26, lean: 0.1, wander: 0.8, eddies: [], broken: 8 },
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
  // V. Pearl and pale gold, small touches, after Monet's cathedral.
  5: { bands: [[222, 208, 190], [206, 206, 208], [178, 190, 206], [152, 168, 192]], clouds: [[236, 226, 206], [196, 186, 204], [206, 214, 218]], cover: 0.5,
    long: 44, wide: 14, lean: 0.5, wander: 0.7, eddies: [], broken: 18 },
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

/** The sky of one dwelling. Only the last one painted is kept: they are large. */
export function paintSky(depth: number): THREE.CanvasTexture {
  const key = STYLES[depth] ? depth : 1;
  if (kept?.depth === key) return kept.texture;
  kept?.texture.dispose();

  const style = STYLES[key];
  const W = Math.min(window.innerWidth, window.innerHeight) < 600 ? 2048 : 4096; // smaller on phones
  const H = Math.round(W * (SKY_SPAN / (Math.PI * 2)) * 1.1), scale = W / 4096;
  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d')!;
  const rng = makeRng(key * 7919), noise = makeNoise(key);

  const colourAt = (x: number, y: number): RGB => {
    const up = Math.min(1, Math.max(0, (HORIZON - y) / HORIZON)) * (style.bands.length - 1);
    const i = Math.min(style.bands.length - 2, Math.floor(up));
    let c = mix(style.bands[i], style.bands[i + 1], up - i);
    const cloud = noise(x, y, 5), edge = 1 - style.cover * 0.75;
    if (cloud > edge) {
      const which = Math.min(style.clouds.length - 1, Math.floor(noise(x, y + 3, 9) * 1.3 * style.clouds.length));
      c = mix(c, style.clouds[which], Math.min(0.9, (cloud - edge) * 4));
    }
    // Below the horizon it dims, but not to black: it can be seen through the clearer walls.
    return y > HORIZON ? mix(c, mix([0, 0, 0], style.bands[0], 0.45), Math.min(1, (y - HORIZON) * 6)) : c;
  };

  const angleAt = (x: number, y: number): number => {
    const a = style.lean + (noise(x, y + 11, 4) - 0.5) * 2 * style.wander;
    let vx = Math.cos(a), vy = Math.sin(a);
    for (const e of style.eddies) {
      let dx = x - e.x;
      if (dx > 0.5) dx -= 1; else if (dx < -0.5) dx += 1;
      dx *= W / H; // measure both ways in canvas heights, so the eddy is round
      const dy = y - e.y, r = e.r * (W / H), d = Math.hypot(dx, dy) || 1e-6;
      const pull = 3.2 * Math.exp(-((d / r) ** 2));
      vx += (-dy / d) * e.turn * pull; vy += (dx / d) * e.turn * pull;
    }
    return Math.atan2(vy, vx);
  };

  const stroke = (px: number, py: number, length: number, width: number, alpha: number) => {
    const base = colourAt(px / W, py / H);
    const shift = rng.range(-style.broken, style.broken);
    const c: RGB = [base[0] + shift + rng.range(-8, 8), base[1] + shift + rng.range(-6, 6), base[2] + shift + rng.range(-8, 8)];
    // Follow the flow for a few short steps.
    const pts: [number, number][] = [];
    let x = px, y = py;
    for (let s = 0; s < 5; s++) {
      pts.push([x, y]);
      const a = angleAt((((x / W) % 1) + 1) % 1, y / H);
      x += Math.cos(a) * length / 4; y += Math.sin(a) * length / 4;
    }
    const draw = (dx: number, dy: number, w: number, colour: string) => {
      ctx.strokeStyle = colour; ctx.lineWidth = w;
      ctx.beginPath();
      pts.forEach(([ax, ay], i) => (i ? ctx.lineTo(ax + dx, ay + dy) : ctx.moveTo(ax + dx, ay + dy)));
      ctx.stroke();
    };
    const reach = length + width;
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

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.wrapS = THREE.RepeatWrapping;
  texture.anisotropy = 4;
  kept = { depth: key, texture };
  return texture;
}

// The stuff the castle is made of: "todo de diamante ú muy claro cristal"
// (Moradas I.1). Every wall, arch and column of the ruins uses it.
//
// Where sin lies on it, it is covered with pitch: "quitar esta pez de este
// cristal" (I.2). The pitch is only a coat. The light inside is the same under
// it: the sun at the centre "no pierde su resplandor" (I.2).
//
// It is clearer in each dwelling, until it is almost like water. What is behind it
// is a copy of the picture so far, bent by each facet: floors, arches, creatures,
// the palace and the sky, but not other walls, which are drawn after the copy is
// made. That it clears by steps is the owner's wish and the game's, not Teresa's:
// she does not say how clear each dwelling is. The veins are worked out a little way behind the surface,
// along the line of sight, so they slide as the friar walks, as things inside
// glass do. The facets, the veins and the warmth of the light are the game's.

import * as THREE from 'three/webgpu';
import {
  acos, atan, cameraPosition, cameraViewMatrix, color, float, fract, fwidth, min, mix, mx_cell_noise_float, mx_noise_float,
  normalWorld, normalize, positionView, positionWorld, screenUV, smoothstep, texture, time, vec2, vec3, viewportSharedTexture,
} from 'three/tsl';
import type { Look } from './looks';
import { SKY_SPAN, paintSky } from './sky';

type Uniform = ReturnType<typeof import('three/tsl').uniform<'float', number>>;

export interface CrystalOptions {
  /** How much of the inner light is seen: 1 by day, almost none in the nights. */
  light: Uniform;
  /** How bright the painted sky is, for the reflections. */
  sky: Uniform;
  /** A glimpse of the castle as it is, from 0 to 1: the pitch no longer hides the light. */
  seen: Uniform;
  /** 1 for walls. Less is darker and quieter, for floors and hollows. */
  tone?: number;
  /** Size of the facets: larger numbers make smaller ones. */
  cut?: number;
  /** Whether the dwelling's pitch lies on this part too. */
  pitched?: boolean;
  /** Whether one can see through it, as far as the dwelling's crystal is clear. */
  through?: boolean;
  side?: THREE.Side;
}

export function crystalMaterial(look: Look, { light, sky, seen: glimpse, tone = 1, cut = 0.75, pitched = true, through = false, side = THREE.FrontSide }: CrystalOptions): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side });
  const p = positionWorld;
  const gaze = normalize(p.sub(cameraPosition));

  // Facets. Space is cut by six slanted families of planes, at two sizes that do not
  // match, so the pieces come out uneven. Each piece leans its own way.
  const slant = (at: typeof p) => vec3(at.dot(vec3(0.86, 0.42, 0.29)), at.dot(vec3(-0.47, 0.8, 0.37)), at.dot(vec3(0.21, -0.43, 0.88)));
  const slant2 = (at: typeof p) => vec3(at.dot(vec3(0.37, 0.91, -0.18)), at.dot(vec3(0.74, -0.33, 0.58)), at.dot(vec3(-0.55, 0.24, 0.8)));
  const cellA = slant(p).mul(cut), cellB = slant2(p).mul(cut * 1.83).add(5.1);
  const any = (c: typeof cellA, k: number) => vec3(mx_cell_noise_float(c.add(k)), mx_cell_noise_float(c.add(k + 17.3)), mx_cell_noise_float(c.add(k + 41.7))).sub(0.5);
  // The clearer it is, the less it is broken up inside, so that the cut of the stone
  // itself shows. The floor moves like water; the walls hardly do, or they look melted.
  const clear = look.clear, calm = through ? 1 - 0.85 * clear : 1 - 0.6 * clear;
  const ripple = clear > 0.4
    ? vec3(mx_noise_float(p.mul(1.1).add(vec3(0, time.mul(0.22), 0))), mx_noise_float(p.mul(1.1).add(vec3(31, time.mul(0.18), 7))), mx_noise_float(p.mul(1.1).add(vec3(5, 11, time.mul(0.2))))).mul((clear - 0.4) * (through ? 0.16 : 0.9))
    : vec3(0);
  const lean = any(cellA, 0).mul(0.75 * calm).add(any(cellB, 90).mul(0.55 * calm)).add(ripple);
  const facet = normalize(normalWorld.add(lean.mul(tone < 0.6 ? 0.45 : 0.85)));
  // The cut edges are always about a pixel wide, however near, and fade out far off.
  const edgeOf = (c: typeof cellA) => {
    const part = fract(c), near = min(part, part.oneMinus()), d = min(near.x, min(near.y, near.z));
    return smoothstep(0, fwidth(c.x).add(fwidth(c.y)).mul(0.6).max(1e-5), d).oneMinus();
  };
  const close = smoothstep(5, 22, positionView.z.negate()).oneMinus();
  const ridge = tone < 0.6 ? float(0) : edgeOf(cellA).add(edgeOf(cellB).mul(0.5)).mul(close);

  // What is seen inside, bent differently by each facet. Glass is dark within and bright on its faces.
  const bent = gaze.add(lean.mul(0.8));
  const veil = mx_noise_float(p.add(bent.mul(0.8)).mul(0.9)).mul(0.5).add(0.5);
  const depths = mx_cell_noise_float(slant(p.add(bent.mul(2))).mul(cut * 0.7));
  const body = mix(mix(color(0x17161a), color(look.air), 0.32), mix(color(0xd8cfc2), color(look.air), 0.4), veil.pow(2).mul(0.5).add(depths.pow(3).mul(0.4)));

  // The painted sky, a little blurred, seen in each facet.
  const facing = gaze.negate().dot(facet).clamp(0, 1);
  const bounce = gaze.sub(facet.mul(gaze.dot(facet).mul(2)));
  const skyAt = vec2(atan(bounce.z, bounce.x.negate()).div(Math.PI * 2), float(1).sub(acos(bounce.y.clamp(0, 1)).div(SKY_SPAN)));
  const shine = texture(paintSky(look.sky), skyAt).level(float(2.5)).rgb.mul(sky).mul(facing.oneMinus().pow(1.6).mul(1.25).add(0.22));

  const glow = color(look.crystal).mul(look.glow * tone).mul(light).mul(facing.pow(1.5).mul(0.75).add(0.1)).mul(veil.pow(3).mul(1.5).add(depths.pow(2).mul(0.55)).add(0.03));
  const edge = color(look.crystal).mul(ridge).mul(light).mul(0.22 * tone);

  // Pitch: a thick black coat with ragged edges, running downward.
  const cover = pitched ? look.pitch : 0;
  const tar = cover > 0
    ? smoothstep((0.5 - cover) * 0.75, (0.5 - cover) * 0.75 + 0.05,
      mx_noise_float(p.mul(vec3(0.42, 0.24, 0.42))).mul(0.75).add(mx_noise_float(p.mul(vec3(1.9, 0.9, 1.9))).mul(0.25)))
    : float(0);
  const bare = float(1).sub(tar.mul(float(1).sub(glimpse.mul(0.94))));

  // What is behind, bent by the facet. Glass takes a little of its colour from the air of the place.
  const seen = through && clear > 0.05;
  const turned = facet.transformDirection(cameraViewMatrix).xy.sub(normalWorld.transformDirection(cameraViewMatrix).xy);
  const behind = seen
    ? viewportSharedTexture(screenUV.add(turned.mul(0.09)).add(normalWorld.transformDirection(cameraViewMatrix).xy.mul(0.035)).clamp(0.002, 0.998)).rgb.mul(mix(color(0xffffff), color(look.air), 0.22)).mul(clear)
    : vec3(0);
  if (seen) mat.transparent = true; // only so that it is drawn after the copy; it still hides what is behind it

  // In a glimpse the cut of the stone shows where the pitch was, and not only its light.
  const coat = float(1).sub(bare);
  mat.normalNode = normalize(mix(facet, normalWorld, coat)).transformDirection(cameraViewMatrix);
  mat.colorNode = mix(body.mul(tone * 0.8 * (seen ? 1 - 0.85 * clear : 1)), color(0x0d0b0a), coat);
  mat.roughnessNode = mix(float(tone < 0.6 ? Math.max(0.5, look.wallRoughness) : look.wallRoughness), float(0.3), coat); // a polished floor flares
  mat.emissiveNode = glow.mul(glimpse.mul(1.5).add(seen ? 1 - 0.5 * clear : 1)).add(edge).add(shine.mul((0.35 + 0.65 * tone) * (seen ? 1 - 0.35 * clear : 1))).add(behind).mul(bare);
  return mat;
}

// How the creatures are drawn. A manner of drawing, and not a meaning (docs/design.md):
// - those that can be fought, after Martin Schongauer's engravings: ink lines that
//   follow the body, crossed in its shadows. Two of them bristle with spines;
// - the pale ones, after Goya's Black Paintings: ash, laid on with a broad brush, that
//   comes apart into black. They stay pale, because the game calls them that.
// The vipers are only drawn in ink. In Teresa the demons make use of them, and they are
// not demons (Moradas II.1). Nothing is copied from either artist.

import * as THREE from 'three/webgpu';
import { attribute, cameraPosition, color, dot, float, fwidth, mix, mx_noise_float, normalWorld, normalize, positionGeometry, positionWorld, sin, smoothstep, texture, uv, vec3 } from 'three/tsl';
import type { EnemyKind } from '../sim/game';

/** The ink, the paper it is on, and how much of the model's own colour is left. */
const INK: Record<Exclude<EnemyKind, 'shade'>, { ink: number; paper: number; own: number }> = {
  viper: { ink: 0x0b0f0b, paper: 0x8f9a72, own: 0.45 },
  toad: { ink: 0x120c05, paper: 0xb39a5c, own: 0.45 },
  glutton: { ink: 0x140708, paper: 0xa8705c, own: 0.4 },
  pride: { ink: 0x110c05, paper: 0xc2a468, own: 0.45 },
};

/** `size` is the creature's largest measure, so that the lines come out alike on all of them. */
export function creatureMaterial(kind: EnemyKind, map: THREE.Texture | null, size: number, spined: boolean): THREE.MeshStandardNodeMaterial {
  const mat = new THREE.MeshStandardNodeMaterial({ side: THREE.DoubleSide, roughness: 1, metalness: 0 });
  const own = map ? texture(map, uv()).rgb : vec3(0.5, 0.5, 0.5);
  const grey = dot(own, vec3(0.3, 0.59, 0.11));
  const p = positionGeometry.div(size);
  const gaze = normalize(cameraPosition.sub(positionWorld));
  const facing = dot(gaze, normalWorld).abs().clamp(0, 1);
  // As if lit from above and to one side. The lines answer to this; the game's own lights still fall on it.
  const lit = dot(normalWorld, normalize(vec3(0.45, 0.8, 0.4))).mul(0.5).add(0.5).mul(facing.mul(0.5).add(0.5));
  const outline = smoothstep(0.12, 0.34, facing).oneMinus();

  if (kind === 'shade') {
    const sweep = mx_noise_float(vec3(p.x.mul(16), p.y.mul(2.6), p.z.mul(16))).mul(0.6).add(mx_noise_float(vec3(p.x.mul(42), p.y.mul(5), p.z.mul(42))).mul(0.4)).mul(0.5).add(0.5);
    const tone = lit.mul(0.75).add(sweep.mul(0.65)).sub(0.22).clamp(0, 1);
    const ash = mix(color(0x15110f), mix(color(0x6f6a64), color(0xd3cdc0), tone), smoothstep(0.1, 0.55, tone));
    const hem = smoothstep(0.02, 0.4, p.y.sub(0).add(sweep.mul(0.22)));
    mat.colorNode = mix(color(0x060505), mix(ash, ash.mul(grey.add(0.55)), 0.7), hem);
    mat.emissiveNode = color(0x55585f).mul(tone.pow(2)).mul(hem).mul(0.12);
    return mat;
  }

  const { ink, paper, own: keep } = INK[kind];
  const body = mix(color(paper).mul(grey.mul(0.9).add(0.35)), own, keep);
  /** Ink lines, wider where it is darker. When they are too fine to draw they become an even shade. */
  const lines = (across: typeof grey, dark: typeof grey) => {
    const w = across.mul(Math.PI * 2);
    const drawn = smoothstep(float(0).sub(0.25), 0.25, sin(w).sub(float(1).sub(dark.mul(1.7))));
    return mix(drawn, dark.mul(0.75), smoothstep(0.9, 2.6, fwidth(w)));
  };
  const bend = mx_noise_float(p.mul(5)).mul(0.035);
  const shade = lit.oneMinus().sub(0.12).clamp(0, 1), deep = shade.sub(0.42).mul(1.6).clamp(0, 1);
  const along = lines(p.y.add(p.z.mul(0.55)).add(bend).mul(46), shade);
  const crossed = lines(p.y.sub(p.x.mul(0.8)).add(p.z.mul(0.2)).add(bend).mul(46), deep);
  const drawn = along.max(crossed).max(outline).clamp(0, 1).mul(0.88);
  const flesh = mix(body, color(ink), drawn);
  const spine = spined ? attribute<'float'>('spine', 'float') : float(0);
  mat.colorNode = spined ? mix(flesh, mix(color(0x1a1410), color(0xb6a582), spine), smoothstep(0, 0.02, spine)) : flesh;
  return mat;
}

/**
 * A copy of a model as it stands in the game: on the ground, facing +z, in metres.
 * (The files keep them lying down, in numbers of their own.) With `spines`, it also
 * gets spines over its back. Where they go is worked out from the model: places that
 * face back and up, as far from one another as can be. `spine` runs from just above 0
 * at the foot of a spine to 1 at its point, and is 0 on the body.
 */
export function standing(source: THREE.BufferGeometry, place: THREE.Matrix4, spines?: { count: number; length: number }): THREE.BufferGeometry {
  const pos = source.getAttribute('position'), nor = source.getAttribute('normal'), tex = source.getAttribute('uv');
  const turn = new THREE.Matrix3().getNormalMatrix(place);
  const at = new THREE.Vector3(), way = new THREE.Vector3(), box = new THREE.Box3();
  const P: number[] = [], N: number[] = [], U: number[] = [], S: number[] = [], index: number[] = [];
  for (let i = 0; i < pos.count; i++) {
    at.fromBufferAttribute(pos, i).applyMatrix4(place); way.fromBufferAttribute(nor, i).applyMatrix3(turn).normalize();
    box.expandByPoint(at);
    P.push(at.x, at.y, at.z); N.push(way.x, way.y, way.z); U.push(tex ? tex.getX(i) : 0, tex ? tex.getY(i) : 0); S.push(0);
  }
  if (source.index) for (let i = 0; i < source.index.count; i++) index.push(source.index.getX(i));
  else for (let i = 0; i < pos.count; i++) index.push(i);

  if (spines) {
    const tall = box.max.y - box.min.y, wide = box.max.x - box.min.x, middle = (box.max.x + box.min.x) / 2;
    const spots: { at: THREE.Vector3; way: THREE.Vector3 }[] = [];
    for (let i = 0; i < pos.count; i++) {
      const [x, y, z, nx, ny, nz] = [P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3], N[i * 3 + 1], N[i * 3 + 2]];
      const high = (y - box.min.y) / tall;
      // Down the middle of the back, and not on the wings, the face or the feet.
      if (nz < -0.25 && ny > -0.35 && high > 0.28 && high < 0.92 && Math.abs(x - middle) < wide * 0.17) spots.push({ at: new THREE.Vector3(x, y, z), way: new THREE.Vector3(nx, ny, nz) });
    }
    const gap = new Float32Array(spots.length).fill(Infinity), up = new THREE.Vector3(0, 1, 0), q = new THREE.Quaternion();
    for (let n = 0, next = 0; n < spines.count && spots.length; n++) {
      const c = spots[next], long = spines.length * (0.65 + 0.7 * (((n * 7) % 5) / 4));
      // They lean upward and back, as bristles do.
      const lean = c.way.clone().add(new THREE.Vector3(0, 0.55, -0.25)).normalize();
      const cone = new THREE.ConeGeometry(long * 0.16, long, 5).toNonIndexed();
      cone.translate(0, long * 0.42, 0).applyQuaternion(q.setFromUnitVectors(up, lean)).translate(c.at.x, c.at.y, c.at.z);
      cone.computeVertexNormals();
      const cp = cone.getAttribute('position'), cn = cone.getAttribute('normal');
      for (let k = 0; k < cp.count; k++) {
        at.fromBufferAttribute(cp, k); way.fromBufferAttribute(cn, k);
        index.push(P.length / 3);
        P.push(at.x, at.y, at.z); N.push(way.x, way.y, way.z); U.push(0, 0);
        S.push(Math.min(1, 0.03 + Math.max(0, at.sub(c.at).dot(lean)) / (long * 0.92)));
      }
      cone.dispose();
      next = 0;
      for (let i = 0; i < spots.length; i++) {
        gap[i] = Math.min(gap[i], spots[i].at.distanceToSquared(c.at));
        if (gap[i] > gap[next]) next = i;
      }
      if (gap[next] < 1e-6) break;
    }
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.Float32BufferAttribute(P, 3));
  out.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  out.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  if (spines) out.setAttribute('spine', new THREE.Float32BufferAttribute(S, 1));
  out.setIndex(index);
  return out;
}

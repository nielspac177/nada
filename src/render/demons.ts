// The creatures, sculpted from simple shapes and fused into one mesh each so
// a whole pack still draws in a single call. Every creature faces +z and
// stands on y = 0. Parts carry their own colour.

import * as THREE from 'three/webgpu';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import type { EnemyKind } from '../sim/game';
import { makeRng } from '../sim/rng';

type V3 = [number, number, number];
const BONE = 0x9a8c6c, MAW = 0x5a0c08;

function part(geo: THREE.BufferGeometry, color: number, pos: V3 = [0, 0, 0], rot: V3 = [0, 0, 0], scale: V3 | number = 1): THREE.BufferGeometry {
  const g = geo.index ? geo.toNonIndexed() : geo;
  const s: V3 = typeof scale === 'number' ? [scale, scale, scale] : scale;
  g.scale(s[0], s[1], s[2]);
  g.rotateX(rot[0]); g.rotateY(rot[1]); g.rotateZ(rot[2]);
  g.translate(pos[0], pos[1], pos[2]);
  g.deleteAttribute('uv');
  const c = new THREE.Color(color), n = g.attributes.position.count, cols = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) cols.set([c.r, c.g, c.b], i * 3);
  g.setAttribute('color', new THREE.BufferAttribute(cols, 3));
  return g;
}
const ball = (r = 0.5) => new THREE.SphereGeometry(r, 9, 7);
const cone = (r: number, h: number, seg = 5) => new THREE.ConeGeometry(r, h, seg);
const tube = (r1: number, r2: number, h: number) => new THREE.CylinderGeometry(r1, r2, h, 6);
const box = (x: number, y: number, z: number) => new THREE.BoxGeometry(x, y, z);
const sides = (fn: (s: number) => THREE.BufferGeometry[]) => [...fn(-1), ...fn(1)];

/** A horned lizard that crawls: Teresa's reptiles at the castle gate. */
function crawler(): THREE.BufferGeometry[] {
  const hide = 0x2a3b24, dark = 0x121a10, ember = 0xa8300e;
  const parts = [
    part(ball(), hide, [0, 0.32, 0], [0, 0, 0], [0.78, 0.6, 1.5]),
    part(ball(), hide, [0, 0.4, 0.48], [0, 0, 0], [0.62, 0.56, 0.8]),
    part(ball(), 0x3a4a2a, [0, 0.22, 0.1], [0, 0, 0], [0.6, 0.3, 1.3]),
    part(ball(), hide, [0, 0.43, 0.92], [0, 0, 0], [0.46, 0.36, 0.6]),
    part(cone(0.15, 0.42), hide, [0, 0.42, 1.2], [Math.PI / 2, 0, 0]),
    part(box(0.2, 0.04, 0.34), MAW, [0, 0.29, 1.12], [0.28, 0, 0]),
    part(cone(0.07, 0.28), ember, [0.1, 0.13, -1.62], [-Math.PI / 2, 0, 0]),
  ];
  for (let i = 0; i < 6; i++) parts.push(part(cone(0.05, 0.22 - i * 0.02, 4), dark, [0, 0.62 - i * 0.035, 0.5 - i * 0.22], [-0.4, 0, 0]));
  for (let i = 0; i < 5; i++) parts.push(part(ball(), hide, [Math.sin(i * 1.1) * 0.12, 0.26 - i * 0.035, -0.7 - i * 0.2], [0, 0, 0], [0.42 - i * 0.07, 0.36 - i * 0.06, 0.5]));
  parts.push(...sides((s) => [
    part(cone(0.045, 0.32, 4), BONE, [0.13 * s, 0.63, 0.8], [-0.7, 0, -0.25 * s]),
    part(tube(0.07, 0.05, 0.38), hide, [0.4 * s, 0.17, 0.4], [0, 0, 0.95 * s]),
    part(tube(0.07, 0.05, 0.38), hide, [0.4 * s, 0.17, -0.35], [0, 0, 0.95 * s]),
    part(cone(0.03, 0.14, 4), BONE, [0.57 * s, 0.04, 0.48], [Math.PI / 2, 0, 0]),
    part(cone(0.03, 0.14, 4), BONE, [0.57 * s, 0.04, -0.27], [Math.PI / 2, 0, 0]),
  ]));
  return parts;
}

/** Avarice: a bloated horned toad with a hoard stuck to its back. */
function hoarder(): THREE.BufferGeometry[] {
  const hide = 0x4f4018, belly = 0x8a7838, gold = 0xe0aa22;
  const rng = makeRng(11);
  const parts = [
    part(ball(), hide, [0, 0.46, -0.05], [0, 0, 0], [1.25, 0.95, 1.15]),
    part(ball(), belly, [0, 0.34, 0.22], [0, 0, 0], [1.0, 0.7, 0.9]),
    part(ball(), hide, [0, 0.74, 0.32], [0, 0, 0], [1.0, 0.6, 0.8]),
    part(box(0.72, 0.08, 0.22), MAW, [0, 0.62, 0.62], [0.1, 0, 0]),
  ];
  for (let i = 0; i < 6; i++) parts.push(part(cone(0.03, 0.09, 4), 0xddd6c0, [-0.28 + i * 0.112, 0.63, 0.72], [Math.PI, 0, 0]));
  for (let i = 0; i < 12; i++) {
    const a = rng.range(0, Math.PI * 2), r = rng.range(0, 0.42);
    parts.push(part(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 8), gold,
      [Math.sin(a) * r, 0.9 - r * 0.35 + rng.range(0, 0.04), -0.15 + Math.cos(a) * r * 0.8], [rng.range(-0.5, 0.5), 0, rng.range(-0.5, 0.5)]));
  }
  parts.push(...sides((s) => [
    part(cone(0.075, 0.38), BONE, [0.32 * s, 1.03, 0.2], [0, 0, -0.55 * s]),
    part(ball(0.11), hide, [0.25 * s, 0.93, 0.5]),
    part(tube(0.11, 0.09, 0.42), hide, [0.56 * s, 0.26, 0.4], [-0.5, 0, 0.5 * s]),
    part(cone(0.03, 0.15, 4), BONE, [0.6 * s, 0.07, 0.62], [Math.PI / 2, 0, 0]),
    part(cone(0.03, 0.15, 4), BONE, [0.7 * s, 0.07, 0.56], [Math.PI / 2, 0, 0]),
    part(ball(), hide, [0.5 * s, 0.2, -0.3], [0, 0, 0], [0.5, 0.4, 0.75]),
  ]));
  return parts;
}

/** Gluttony: a tall, hunched, horned demon with bat wings and long claws. */
function devourer(): THREE.BufferGeometry[] {
  const hide = 0x521a22, belly = 0x7a2a2c, dark = 0x1c080c, wing = 0x2e0c14;
  const outline = new THREE.Shape();
  outline.moveTo(0, 0);
  for (const [x, y] of [[0.95, 0.5], [1.15, -0.1], [0.8, -0.2], [0.85, -0.7], [0.5, -0.45], [0.4, -0.95], [0.15, -0.5]]) outline.lineTo(x, y);
  const parts = [
    part(ball(), belly, [0, 0.95, 0.1], [0, 0, 0], [0.86, 0.8, 0.8]),
    part(ball(), hide, [0, 1.3, 0], [0.25, 0, 0], [0.84, 0.7, 0.62]),
    part(ball(), hide, [0, 1.62, 0.2], [0, 0, 0], [0.42, 0.46, 0.5]),
    part(box(0.22, 0.09, 0.24), MAW, [0, 1.49, 0.32], [0.2, 0, 0]),
    part(cone(0.07, 0.3), dark, [0, 0.42, -0.95], [-Math.PI / 2, 0, 0]),
  ];
  for (let i = 0; i < 5; i++) parts.push(part(ball(), hide, [0, 0.72 - i * 0.07, -0.3 - i * 0.14], [0, 0, 0], [0.24 - i * 0.03, 0.22 - i * 0.03, 0.34]));
  parts.push(...sides((s) => [
    part(tube(0.13, 0.09, 0.52), hide, [0.2 * s, 0.56, 0], [0.35, 0, 0]),
    part(tube(0.08, 0.06, 0.5), hide, [0.2 * s, 0.24, 0.02], [-0.4, 0, 0]),
    part(box(0.13, 0.09, 0.22), dark, [0.2 * s, 0.045, 0.08]),
    part(ball(0.17), hide, [0.43 * s, 1.43, 0]),
    part(tube(0.085, 0.07, 0.5), hide, [0.52 * s, 1.16, 0.1], [-0.3, 0, 0.25 * s]),
    part(tube(0.07, 0.055, 0.52), hide, [0.58 * s, 0.8, 0.32], [-0.9, 0, 0]),
    ...[-1, 0, 1].map((f) => part(cone(0.025, 0.2, 4), BONE, [(0.58 + f * 0.05) * s, 0.6, 0.56], [2.2, 0, 0])),
    part(cone(0.03, 0.1, 4), BONE, [0.09 * s, 1.56, 0.42]),
    part(cone(0.075, 0.38), BONE, [0.24 * s, 1.84, 0.12], [0, 0, -1.0 * s]),
    part(cone(0.05, 0.34), BONE, [0.46 * s, 2.03, 0.12], [0, 0, -0.15 * s]),
    part(new THREE.ShapeGeometry(outline), wing, [0.2 * s, 1.5, -0.22], [0, s > 0 ? -0.5 : Math.PI + 0.5, 0], 1.25),
    part(tube(0.03, 0.02, 1.25), dark, [0.72 * s, 1.82, -0.5], [0, 0, -1.08 * s]),
  ]));
  return parts;
}

/** Pride: the same tall demon, crowned, in the colour of old gold. */
function proud(): THREE.BufferGeometry[] {
  const gold = 0xd9a520;
  const parts = devourer();
  for (const g of parts) {
    const c = g.attributes.color;
    for (let i = 0; i < c.count; i++) c.setXYZ(i, c.getX(i) * 0.55 + 0.16, c.getY(i) * 0.9 + 0.11, c.getZ(i) * 0.5 + 0.02);
  }
  parts.push(part(new THREE.TorusGeometry(0.2, 0.035, 5, 10), gold, [0, 1.84, 0.18], [Math.PI / 2, 0, 0]));
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    parts.push(part(cone(0.04, 0.2, 4), gold, [Math.sin(a) * 0.2, 1.95, 0.18 + Math.cos(a) * 0.2]));
  }
  return parts;
}

/** A hooded shape with nothing in the hood. */
function shade(): THREE.BufferGeometry[] {
  const cloth = 0x0d0d15;
  const robe = new THREE.ConeGeometry(0.52, 1.9, 11, 3, true);
  const pos = robe.attributes.position, rng = makeRng(5);
  for (let i = 0; i < pos.count; i++) if (pos.getY(i) < -0.9) pos.setY(i, pos.getY(i) + rng.range(-0.02, 0.3));
  const parts = [
    part(robe, cloth, [0, 0.95, 0]),
    part(ball(), cloth, [0, 1.58, 0], [0, 0, 0], [0.7, 0.42, 0.54]),
    part(ball(0.25), cloth, [0, 1.82, 0.02], [0, 0, 0], [1, 1.1, 1.05]),
    part(ball(0.18), 0x000000, [0, 1.8, 0.11]),
  ];
  parts.push(...sides((s) => [
    part(tube(0.05, 0.03, 0.85), cloth, [0.3 * s, 1.32, 0.4], [-1.2, 0, 0]),
    ...[-1, 0, 1].map((f) => part(cone(0.012, 0.2, 4), 0x24242e, [(0.3 + f * 0.03) * s, 1.16, 0.86], [1.4, 0, 0])),
  ]));
  return parts;
}

export interface CreatureModel { geometry: THREE.BufferGeometry; eye: V3; eyeSize: number }

export function buildCreatures(): Record<EnemyKind, CreatureModel> {
  const fuse = (parts: THREE.BufferGeometry[]) => {
    const g = mergeGeometries(parts);
    g.computeVertexNormals();
    return g;
  };
  return {
    viper: { geometry: fuse(crawler()), eye: [0.1, 0.5, 1.02], eyeSize: 0.035 },
    toad: { geometry: fuse(hoarder()), eye: [0.25, 0.96, 0.58], eyeSize: 0.05 },
    glutton: { geometry: fuse(devourer()), eye: [0.08, 1.67, 0.42], eyeSize: 0.035 },
    shade: { geometry: fuse(shade()), eye: [0.06, 1.82, 0.26], eyeSize: 0.022 },
    pride: { geometry: fuse(proud()), eye: [0.08, 1.67, 0.42], eyeSize: 0.04 },
  };
}

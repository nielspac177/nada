// Turns a level grid into things to look at. Floors, walls and candles are
// each drawn as many copies of one shape, which is what keeps it fast.

import * as THREE from 'three/webgpu';
import { color, mx_noise_float, mix, normalView, positionViewDirection, positionWorld, sin, texture, time, uniform, uv as uvNode, vec2, vec3 } from 'three/tsl';
import { CELL, FLOOR, WALL, cellAt, roomCentre, type Level } from '../sim/dungeon';
import { makeRng } from '../sim/rng';
import type { Look } from './looks';
import { SKY_SPAN, paintSky } from './sky';

export interface World {
  group: THREE.Group;
  candles: THREE.Vector3[];
  crucifix: THREE.Vector3 | null;
  sky: THREE.Mesh | null;
  /** Blend the painted sky from dusk (0) to morning (1). */
  setSky(morning: number, level: number, tint: THREE.Color): void;
  gateLight: THREE.Mesh | null;
  setRecord(lit: number): void;
  setGarden(waterings: number): void;
  /** How much of the crystal's light is seen: 1 by day, almost none in the nights. */
  setCrystal(level: number): void;
  /** The fountain that can be heard, if there is one here. */
  noisy: THREE.Vector3 | null;
  /** Moves the smoke of the unseen brazier. `quiet` runs from 0 to 1. */
  drift(t: number, quiet: number, x: number, z: number): void;
  dispose(): void;
}

const FLAME = new THREE.Color(3.2, 1.7, 0.5);

// Photographed stone, plaster and tile from Poly Haven (CC0), loaded once.
const loader = new THREE.TextureLoader();
const cache = new Map<string, THREE.Texture>();
function tex(name: string, colour: boolean): THREE.Texture {
  let t = cache.get(name);
  if (!t) {
    t = loader.load(`${import.meta.env.BASE_URL}textures/${name}.jpg`);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.anisotropy = 4;
    if (colour) t.colorSpace = THREE.SRGBColorSpace;
    cache.set(name, t);
  }
  return t;
}
const surface = (name: string, extra: THREE.MeshStandardMaterialParameters = {}) =>
  new THREE.MeshStandardMaterial({ map: tex(`${name}_diff`, true), normalMap: tex(`${name}_nor_gl`, false), roughness: 0.92, ...extra });
const COURSE = 1.5; // height of one course of wall blocks

let puff: THREE.CanvasTexture | null = null;
/** A soft round smudge, for smoke. */
function puffTexture(): THREE.CanvasTexture {
  if (puff) return puff;
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const x = c.getContext('2d')!, g = x.createRadialGradient(32, 32, 2, 32, 32, 32);
  g.addColorStop(0, 'rgba(255,255,255,0.9)'); g.addColorStop(0.5, 'rgba(255,255,255,0.3)'); g.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = g; x.fillRect(0, 0, 64, 64);
  return (puff = new THREE.CanvasTexture(c));
}

export function buildWorld(level: Level, seed: number, look: Look): World {
  const rng = makeRng(seed);
  const group = new THREE.Group();
  const candles: THREE.Vector3[] = [];
  const dummy = new THREE.Object3D();
  const colour = new THREE.Color();
  const carmel = level.kind === 'carmel';

  const std = (color: number, extra: THREE.MeshStandardMaterialParameters = {}) =>
    new THREE.MeshStandardMaterial({ color, roughness: 0.95, ...extra });
  const glow = (c: THREE.Color) => new THREE.MeshBasicMaterial({ color: c });
  const put = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number, shadow = true) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    m.castShadow = shadow; m.receiveShadow = true;
    group.add(m);
    return m;
  };

  // Floor and walls
  const floors: [number, number][] = [], walls: [number, number][] = [];
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    if (cellAt(level, x, y) === FLOOR) { floors.push([x, y]); continue; }
    let touches = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (cellAt(level, x + dx, y + dy) === FLOOR) touches = true;
    if (touches) walls.push([x, y]);
  }
  const floorMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL, 0.3, CELL), surface('monastery_stone_floor'), floors.length);
  floors.forEach(([x, y], i) => {
    dummy.position.set((x + 0.5) * CELL, -0.15, (y + 0.5) * CELL);
    dummy.rotation.set(0, (rng.int(4) * Math.PI) / 2, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    floorMesh.setMatrixAt(i, dummy.matrix);
    const shade = rng.range(0.75, 1.1);
    floorMesh.setColorAt(i, colour.setRGB(look.floor[0] * shade, look.floor[1] * shade, look.floor[2] * shade));
  });
  floorMesh.receiveShadow = true;
  group.add(floorMesh);

  // Walls are stacked courses of one block, so the stone keeps its true
  // scale however tall the wall is.
  const blockGeo = new THREE.BoxGeometry(CELL, COURSE, CELL);
  const uv = blockGeo.attributes.uv;
  for (let i = 0; i < uv.count; i++) if (i < 8 || i >= 16) uv.setY(i, uv.getY(i) * (COURSE / CELL));
  const heights: number[] = [];
  const courses = walls.map(([x, y]) => {
    const edge = x === 0 || y === 0 || x === level.w - 1 || y === level.h - 1;
    const n = carmel ? (edge ? 4 : 3) : look.ordered ? 4 : 3 + rng.int(3);
    heights.push(n * COURSE);
    return n;
  });
  // Where a look has pitch, most blocks are covered and a few are left bare:
  // those are crystal, with their own light. Smooth noise makes patches of it
  // instead of a chequer.
  const grain = (a: number, b: number) => { const s = Math.sin(a * 127.1 + b * 311.7 + seed * 0.013) * 43758.5453; return s - Math.floor(s); };
  const patch = (x: number, y: number, k: number) => {
    const fx = x / 1.7, fy = y / 1.7 + k * 0.55, ix = Math.floor(fx), iy = Math.floor(fy);
    const tx = fx - ix, ty = fy - iy, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
    const top = grain(ix, iy) + (grain(ix + 1, iy) - grain(ix, iy)) * sx;
    const bottom = grain(ix, iy + 1) + (grain(ix + 1, iy + 1) - grain(ix, iy + 1)) * sx;
    return top + (bottom - top) * sy;
  };
  const bare: boolean[] = [];
  walls.forEach(([x, y], i) => { for (let k = 0; k < courses[i]; k++) bare.push(look.pitch > 0 && patch(x, y, k) > look.pitch); });
  const bareCount = bare.filter(Boolean).length;
  const wallMesh = new THREE.InstancedMesh(blockGeo, surface(look.wallSurface, { roughness: look.wallRoughness }), bare.length - bareCount);
  // The crystal's light is inside it: strongest where you look straight in,
  // fading toward the edges, with slow veins through it. So it changes as the
  // friar walks past, which a flat glowing slab does not.
  const crystalLevel = uniform(1);
  let crystalMesh: THREE.InstancedMesh | null = null;
  if (bareCount > 0) {
    const mat = new THREE.MeshStandardNodeMaterial({ color: 0x2c2822, roughness: 0.06 });
    const straightIn = normalView.dot(positionViewDirection).clamp(0, 1).pow(1.6).mul(0.8).add(0.2);
    const veins = mx_noise_float(positionWorld.mul(1.4)).mul(0.5).add(0.5).mul(0.85).add(0.3);
    mat.emissiveNode = color(look.crystal).mul(look.glow).mul(crystalLevel).mul(straightIn).mul(veins);
    crystalMesh = new THREE.InstancedMesh(blockGeo, mat, bareCount);
  }
  let block = 0, covered = 0, clear = 0;
  walls.forEach(([x, y], i) => {
    for (let k = 0; k < courses[i]; k++) {
      dummy.position.set((x + 0.5) * CELL, -0.2 + (k + 0.5) * COURSE, (y + 0.5) * CELL);
      dummy.rotation.set(0, ((k + x + y) % 2) * Math.PI, 0);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      const shade = rng.range(0.85, 1.05);
      if (bare[block] && crystalMesh) crystalMesh.setMatrixAt(clear++, dummy.matrix);
      else {
        wallMesh.setMatrixAt(covered, dummy.matrix);
        wallMesh.setColorAt(covered++, colour.setRGB(look.wall[0] * shade, look.wall[1] * shade, look.wall[2] * shade));
      }
      block++;
    }
  });
  wallMesh.castShadow = true; wallMesh.receiveShadow = true;
  group.add(wallMesh);
  if (crystalMesh) { crystalMesh.receiveShadow = true; group.add(crystalMesh); }

  // Blind arcade: every wall face that looks onto floor gets two pilasters,
  // a round arch and a shadowed niche. This is what makes it read as a cloister.
  const faces: { x: number; z: number; rot: number; nx: number; nz: number }[] = [];
  for (const [x, y] of walls) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (cellAt(level, x + dx, y + dy) !== FLOOR) continue;
    faces.push({ x: (x + 0.5 + dx * 0.5) * CELL, z: (y + 0.5 + dy * 0.5) * CELL, rot: dx ? Math.PI / 2 : 0, nx: dx, nz: dy });
  }
  const trimMat = surface('white_rough_plaster', { color: look.trim });
  const nicheMat = std(look.niche, { side: THREE.DoubleSide });
  const pilasters = new THREE.InstancedMesh(new THREE.BoxGeometry(0.32, 2.7, 0.22), trimMat, faces.length * 2);
  const arches = new THREE.InstancedMesh(new THREE.TorusGeometry(1.2, 0.15, 5, 10, Math.PI), trimMat, faces.length);
  const niches = new THREE.InstancedMesh(new THREE.BoxGeometry(2.1, 2.7, 0.05), nicheMat, faces.length);
  const nicheTops = new THREE.InstancedMesh(new THREE.CircleGeometry(1.06, 10, 0, Math.PI), nicheMat, faces.length);
  faces.forEach((f, i) => {
    const tx = f.nz, tz = f.nx; // along the wall
    dummy.scale.set(1, 1, 1);
    dummy.rotation.set(0, f.rot, 0);
    for (const side of [-1, 1]) {
      dummy.position.set(f.x + tx * 1.2 * side + f.nx * 0.09, 1.15, f.z + tz * 1.2 * side + f.nz * 0.09);
      dummy.updateMatrix();
      pilasters.setMatrixAt(i * 2 + (side > 0 ? 1 : 0), dummy.matrix);
    }
    dummy.position.set(f.x + f.nx * 0.09, 2.5, f.z + f.nz * 0.09); dummy.updateMatrix();
    arches.setMatrixAt(i, dummy.matrix);
    dummy.position.set(f.x + f.nx * 0.02, 1.15, f.z + f.nz * 0.02); dummy.updateMatrix();
    niches.setMatrixAt(i, dummy.matrix);
    dummy.position.set(f.x + f.nx * 0.045, 2.5, f.z + f.nz * 0.045); dummy.updateMatrix();
    nicheTops.setMatrixAt(i, dummy.matrix);
  });
  for (const m of [pilasters, arches, niches, nicheTops]) { m.receiveShadow = true; group.add(m); }

  if (carmel) {
    // Terracotta along the tops of the walls.
    const caps = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL + 0.4, 0.22, CELL + 0.4), surface('clay_roof_tiles_02'), walls.length);
    walls.forEach(([x, y], i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set((x + 0.5) * CELL, heights[i] - 0.1, (y + 0.5) * CELL); dummy.updateMatrix();
      caps.setMatrixAt(i, dummy.matrix);
    });
    caps.castShadow = true;
    group.add(caps);
  }

  const candleAt = (x: number, y: number, z: number) => candles.push(new THREE.Vector3(x, y, z));
  let crucifix: THREE.Vector3 | null = null;
  let sky: THREE.Mesh | null = null, morningSky: THREE.Mesh | null = null;
  let gateLight: THREE.Mesh | null = null, noisy: THREE.Vector3 | null = null;
  const ruinSky = uniform(0), smoke: THREE.Sprite[] = [];
  const recordFlames: THREE.Mesh[] = [];
  const leaves: THREE.Mesh[] = [];
  const wood = std(0x5a3d24), darkWood = std(0x2e1f14), stone = std(0x57504a), cream = std(0xd9cfb8);

  if (carmel) {
    const s = level.spots;
    // Oratory: altar, two candles, crucifix on the wall behind.
    const o = s.oratory;
    put(new THREE.BoxGeometry(1.7, 0.95, 0.7), stone, o.x, 0.47, o.z - 0.85);
    put(new THREE.BoxGeometry(1.8, 0.04, 0.8), cream, o.x, 0.96, o.z - 0.85, false);
    candleAt(o.x - 0.6, 0.98, o.z - 0.85); candleAt(o.x + 0.6, 0.98, o.z - 0.85);
    const cz = o.z - 1.38;
    put(new THREE.BoxGeometry(0.12, 1.6, 0.08), darkWood, o.x, 2.3, cz, false);
    put(new THREE.BoxGeometry(0.95, 0.12, 0.08), darkWood, o.x, 2.75, cz, false);
    const pale = std(0xc9b79a);
    put(new THREE.BoxGeometry(0.15, 0.62, 0.07), pale, o.x, 2.42, cz + 0.07, false);
    put(new THREE.BoxGeometry(0.74, 0.07, 0.06), pale, o.x, 2.74, cz + 0.07, false).rotation.z = 0;
    put(new THREE.SphereGeometry(0.085, 10, 8), pale, o.x, 2.84, cz + 0.1, false);
    crucifix = new THREE.Vector3(o.x, 2.5, cz);

    // The sick brother, and the candles that are the only record kept.
    const b = s.brother;
    put(new THREE.BoxGeometry(1.1, 0.4, 2.2), wood, b.x - 0.6, 0.2, b.z);
    put(new THREE.BoxGeometry(1.0, 0.16, 1.5), cream, b.x - 0.6, 0.5, b.z + 0.3, false);
    const lying = put(new THREE.CapsuleGeometry(0.2, 1.1, 4, 8), std(0x4a3120), b.x - 0.6, 0.55, b.z + 0.1, false);
    lying.rotation.x = Math.PI / 2;
    put(new THREE.SphereGeometry(0.15, 10, 8), std(0xc49a78), b.x - 0.6, 0.62, b.z - 0.85, false);
    put(new THREE.BoxGeometry(0.3, 0.9, 2.2), wood, b.x - 1.25, 0.45, b.z, false);
    for (let i = 0; i < 7; i++) {
      const z = b.z - 0.9 + i * 0.3;
      put(new THREE.CylinderGeometry(0.035, 0.035, 0.22, 6), cream, b.x - 1.25, 1.01, z, false);
      const flame = put(new THREE.SphereGeometry(0.045, 8, 6), glow(FLAME), b.x - 1.25, 1.17, z, false);
      flame.scale.y = 1.7; flame.visible = false;
      recordFlames.push(flame);
    }
    candleAt(b.x + 0.5, 0, b.z - 1);

    put(new THREE.BoxGeometry(1.6, 0.12, 0.5), wood, s.bench.x, 0.5, s.bench.z - 0.5);
    put(new THREE.BoxGeometry(0.12, 0.5, 0.45), wood, s.bench.x - 0.65, 0.25, s.bench.z - 0.5);
    put(new THREE.BoxGeometry(0.12, 0.5, 0.45), wood, s.bench.x + 0.65, 0.25, s.bench.z - 0.5);
    // The lectern: a stand, an open book, a candle to read by.
    put(new THREE.BoxGeometry(0.16, 1.1, 0.16), darkWood, s.lectern.x, 0.55, s.lectern.z);
    put(new THREE.BoxGeometry(0.7, 0.06, 0.5), wood, s.lectern.x, 1.14, s.lectern.z, false).rotation.x = 0.35;
    put(new THREE.BoxGeometry(0.56, 0.05, 0.38), cream, s.lectern.x, 1.19, s.lectern.z + 0.01, false).rotation.x = 0.35;
    candleAt(s.lectern.x + 0.6, 0, s.lectern.z);
    // Common store, the friar's own cell, the well, the tree, the gate out.
    put(new THREE.BoxGeometry(1.3, 0.7, 0.8), wood, s.store.x, 0.35, s.store.z - 0.6);
    put(new THREE.BoxGeometry(1.36, 0.14, 0.86), darkWood, s.store.x, 0.77, s.store.z - 0.6, false);
    candleAt(s.store.x + 0.9, 0, s.store.z - 0.6);
    put(new THREE.BoxGeometry(0.9, 0.08, 2), std(0x8a7a52), s.cell.x - 0.5, 0.04, s.cell.z, false);
    put(new THREE.BoxGeometry(0.06, 0.5, 0.06), darkWood, s.cell.x - 1.42, 2, s.cell.z, false);
    put(new THREE.BoxGeometry(0.06, 0.06, 0.3), darkWood, s.cell.x - 1.42, 2.1, s.cell.z, false);
    candleAt(s.cell.x - 0.5, 0, s.cell.z - 1.1);
    put(new THREE.CylinderGeometry(0.8, 0.85, 0.75, 14, 1, true), new THREE.MeshStandardMaterial({ color: 0x57504a, side: THREE.DoubleSide, roughness: 1 }), s.well.x, 0.37, s.well.z);
    put(new THREE.CircleGeometry(0.78, 14), std(0x05080c, { roughness: 0.2 }), s.well.x, 0.5, s.well.z, false).rotation.x = -Math.PI / 2;
    put(new THREE.CylinderGeometry(0.16, 0.24, 2.4, 7), darkWood, s.tree.x, 1.2, s.tree.z);
    for (const [dx, dy, dz, r] of [[0, 2.9, 0, 1.2], [0.8, 2.5, 0.3, 0.85], [-0.7, 2.6, -0.4, 0.9]]) {
      leaves.push(put(new THREE.IcosahedronGeometry(r, 0), std(0x26331c), s.tree.x + dx, dy, s.tree.z + dz));
    }
    const g = s.gate, gz = g.z - 1.42;
    put(new THREE.BoxGeometry(0.4, 3.4, 0.3), stone, g.x - 1.1, 1.7, gz);
    put(new THREE.BoxGeometry(0.4, 3.4, 0.3), stone, g.x + 1.1, 1.7, gz);
    put(new THREE.BoxGeometry(2.6, 0.4, 0.3), stone, g.x, 3.5, gz);
    put(new THREE.PlaneGeometry(1.8, 3.3), new THREE.MeshBasicMaterial({ color: 0x010102 }), g.x, 1.65, gz + 0.02, false);
    candleAt(g.x - 1.6, 0, g.z - 1); candleAt(g.x + 1.6, 0, g.z - 1);

    // Bell gable over the gate, and cypresses beyond the walls.
    const gableZ = 1.5;
    put(new THREE.BoxGeometry(2.6, 2.4, 0.7), surface('white_rough_plaster', { color: 0xe8d8c0 }), g.x, 7.2, gableZ);
    put(new THREE.BoxGeometry(1.0, 1.3, 0.74), new THREE.MeshBasicMaterial({ color: 0x020203 }), g.x, 7.1, gableZ, false);
    put(new THREE.CylinderGeometry(0.16, 0.34, 0.5, 10), std(0x6a5320, { roughness: 0.4, metalness: 0.6 }), g.x, 7.25, gableZ, false);
    put(new THREE.BoxGeometry(3.0, 0.22, 1.0), surface('clay_roof_tiles_02'), g.x, 8.5, gableZ);
    put(new THREE.BoxGeometry(0.1, 0.9, 0.1), darkWood, g.x, 9.05, gableZ, false);
    put(new THREE.BoxGeometry(0.5, 0.1, 0.1), darkWood, g.x, 9.2, gableZ, false);
    const spanX = level.w * CELL, spanZ = level.h * CELL;
    const cypress = std(0x121c12);
    for (let i = 0; i < 14; i++) {
      const along = rng.next(), far = rng.range(2.5, 7), h = rng.range(8, 13);
      const where = i % 4;
      const px = where === 0 ? -far : where === 1 ? spanX + far : along * spanX;
      const pz = where === 2 ? -far : where === 3 ? spanZ + far : along * spanZ;
      put(new THREE.ConeGeometry(rng.range(0.9, 1.3), h, 7), cypress, px, h / 2, pz);
    }
    // First stars, and the last of the sun behind the western ridge.
    const stars = new THREE.InstancedMesh(new THREE.SphereGeometry(0.45, 4, 3), new THREE.MeshBasicMaterial({ color: new THREE.Color(1.8, 1.7, 1.5), fog: false }), 260);
    for (let i = 0; i < 260; i++) {
      const a = rng.range(0, Math.PI * 2), e = rng.range(0.25, 1.5);
      dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(rng.range(0.5, 1.3));
      dummy.position.set(spanX / 2 + Math.cos(e) * Math.sin(a) * 280, Math.sin(e) * 280, spanZ / 2 + Math.cos(e) * Math.cos(a) * 280);
      dummy.updateMatrix();
      stars.setMatrixAt(i, dummy.matrix);
    }
    stars.frustumCulled = false;
    group.add(stars);
    put(new THREE.SphereGeometry(16, 16, 10), new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 1.1, 0.35), fog: false }), -260, 4, spanZ / 2 - 40, false);

    // Dusk sky and the mountain around the house.
    const skyGeo = new THREE.SphereGeometry(300, 24, 12);
    const pos = skyGeo.attributes.position, cols: number[] = [];
    for (let i = 0; i < pos.count; i++) {
      const t = Math.max(0, pos.getY(i) / 300);
      const k = Math.pow(1 - t, 3);
      cols.push(0.03 + 0.42 * k, 0.03 + 0.17 * k, 0.08 + 0.07 * k);
    }
    skyGeo.setAttribute('color', new THREE.Float32BufferAttribute(cols, 3));
    // Two painted skies, one inside the other: dusk, and the morning that fades in over it.
    // Each is mirrored around the dome so that no seam shows where the picture's edges meet.
    const painted = (file: string, radius: number) => {
      // Loaded once and shared: the Carmel is rebuilt on every return home.
      let t = cache.get(`sky/${file}`);
      if (!t) {
        t = loader.load(`${import.meta.env.BASE_URL}sky/${file}.jpg`);
        t.colorSpace = THREE.SRGBColorSpace;
        t.wrapS = THREE.MirroredRepeatWrapping; t.repeat.set(2, 1);
        cache.set(`sky/${file}`, t);
      }
      const m = new THREE.Mesh(new THREE.SphereGeometry(radius, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.62),
        new THREE.MeshBasicMaterial({ map: t, side: THREE.BackSide, fog: false, transparent: true, depthWrite: false }));
      m.position.set((level.w * CELL) / 2, -40, (level.h * CELL) / 2);
      group.add(m);
      return m;
    };
    sky = painted('dusk', 300);
    morningSky = painted('morning', 296);
    sky.renderOrder = -2; morningSky.renderOrder = -1; // dusk first, morning over it
    (morningSky.material as THREE.MeshBasicMaterial).opacity = 0;
    skyGeo.dispose();
    const cx = (level.w * CELL) / 2, cz2 = (level.h * CELL) / 2;
    const peak = new THREE.MeshBasicMaterial({ color: 0x0a0810, fog: false });
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * Math.PI * 2 + rng.range(-0.2, 0.2), r = rng.range(110, 170), h = rng.range(35, i % 3 === 0 ? 120 : 70);
      const m = new THREE.Mesh(new THREE.ConeGeometry(h * rng.range(0.8, 1.3), h, 5), peak);
      m.position.set(cx + Math.sin(a) * r, h / 2 - 6, cz2 + Math.cos(a) * r);
      m.rotation.y = rng.range(0, 3);
      group.add(m);
    }
  } else {
    const columns: [number, number, number][] = [];
    for (const room of level.rooms) {
      const x0 = room.x * CELL + 0.7, x1 = (room.x + room.w) * CELL - 0.7;
      const z0 = room.y * CELL + 0.7, z1 = (room.y + room.h) * CELL - 0.7;
      candleAt(x0 + 0.9, 1.15, z0 + 0.9); candleAt(x1 - 0.9, 1.15, z1 - 0.9);
      if (rng.chance(0.5)) candleAt(x1 - 0.9, 1.15, z0 + 0.9);
      for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) columns.push([cx, cz, !look.ordered && rng.chance(0.45) ? rng.range(1, 3.4) : 5.2]);
    }
    // Iron stands under the candles, and columns in the corners, many broken.
    const stands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.09, 1.15, 6), std(0x0c0c0e, { roughness: 0.5 }), candles.length);
    candles.forEach((c, i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set(c.x, 0.575, c.z); dummy.updateMatrix();
      stands.setMatrixAt(i, dummy.matrix);
    });
    const colMat = std(look.ordered ? look.trim : 0x34363f);
    const shafts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.3, 0.34, 1, 9), colMat, columns.length);
    const blocks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.9, 0.3, 0.9), colMat, columns.length * 2);
    columns.forEach(([cx, cz, h], i) => {
      dummy.rotation.set(0, 0, 0);
      dummy.position.set(cx, h / 2, cz); dummy.scale.set(1, h, 1); dummy.updateMatrix();
      shafts.setMatrixAt(i, dummy.matrix);
      dummy.scale.set(1, 1, 1);
      dummy.position.set(cx, 0.15, cz); dummy.updateMatrix();
      blocks.setMatrixAt(i * 2, dummy.matrix);
      // Whole columns keep their capital; broken ones have it lying beside them.
      if (h > 5) dummy.position.set(cx, h + 0.15, cz);
      else { dummy.position.set(cx + 0.9, 0.2, cz + 0.5); dummy.rotation.set(0.4, 0.7, 0.2); }
      dummy.updateMatrix();
      blocks.setMatrixAt(i * 2 + 1, dummy.matrix);
    });
    for (const m of [stands, shafts, blocks]) { m.castShadow = true; m.receiveShadow = true; group.add(m); }
    // Rubble
    const scraps = look.ordered ? 1 : 160;
    const rubble = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), std(0x1a1b20), scraps);
    rubble.visible = !look.ordered;
    for (let i = 0; i < scraps; i++) {
      const [fx, fy] = floors[rng.int(floors.length)];
      dummy.position.set((fx + rng.next()) * CELL, 0.05, (fy + rng.next()) * CELL);
      dummy.rotation.set(rng.range(-0.4, 0.4), rng.range(0, 3), rng.range(-0.4, 0.4));
      dummy.scale.set(rng.range(0.2, 0.7), rng.range(0.1, 0.3), rng.range(0.2, 0.6));
      dummy.updateMatrix();
      rubble.setMatrixAt(i, dummy.matrix);
    }
    rubble.receiveShadow = true;
    group.add(rubble);

    // The painted sky. The paint stirs a little; nothing in it shines.
    if (look.sky > 0) {
      const mat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false });
      mat.fog = false;
      const at = uvNode(), turn = at.x.mul(Math.PI * 2);
      const stir = vec2(sin(at.y.mul(23).add(time.mul(0.23))).mul(0.0016), sin(turn.mul(9).add(time.mul(0.19))).mul(0.004));
      mat.colorNode = texture(paintSky(look.sky), at.add(stir)).rgb.mul(ruinSky);
      const dome = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24, 0, Math.PI * 2, 0, SKY_SPAN), mat);
      dome.position.set((level.w * CELL) / 2, -40, (level.h * CELL) / 2);
      dome.renderOrder = -2; dome.frustumCulled = false;
      group.add(dome);
    }

    // The two fountains, in a room half way along the road.
    if (look.fountains) {
      const room = level.rooms[Math.floor(level.rooms.length / 2)], c = roomCentre(room);
      const aside = Math.min(6, (room.w * CELL) / 2 - 2.6), z0 = room.y * CELL;
      const pale = surface('white_rough_plaster', { color: 0xb9bdb4 });
      const water = (speed: number, scale: number, rough: number) => {
        const m = new THREE.MeshStandardNodeMaterial({ roughness: rough });
        const ripple = mx_noise_float(vec3(positionWorld.x.mul(scale), positionWorld.y.mul(scale).add(time.mul(speed)), positionWorld.z.mul(scale).add(time.mul(speed * 0.6)))).mul(0.5).add(0.5);
        m.colorNode = mix(color(0x1d4a50), color(0xb9d8d2), ripple.pow(2.5));
        m.emissiveNode = color(0x7fb0b0).mul(ripple.pow(3)).mul(0.25).mul(crystalLevel);
        return m;
      };
      const flat = (geo: THREE.BufferGeometry, mat: THREE.Material, x: number, y: number, z: number) => {
        put(geo, mat, x, y, z, false).rotation.x = -Math.PI / 2;
      };
      const basin = (x: number, z: number, r: number, h: number) => {
        put(new THREE.CylinderGeometry(r, r * 1.06, h, 20, 1, true), new THREE.MeshStandardMaterial({ color: 0xa7aca2, side: THREE.DoubleSide, roughness: 0.9 }), x, h / 2, z);
        flat(new THREE.RingGeometry(r - 0.26, r + 0.06, 20), pale, x, h + 0.01, z);
      };

      // One comes from far off, "por muchos arcaduces y artificio", and makes a noise.
      const ax = c.x - aside, az = c.z, far = z0 + 0.6, near = az - 1.1, run = Math.max(1, near - far);
      const busy = water(2.6, 2.4, 0.6);
      basin(ax, az, 1.5, 0.95);
      flat(new THREE.CircleGeometry(1.28, 20), busy, ax, 0.8, az);
      for (const side of [-0.3, 0.3]) put(new THREE.BoxGeometry(0.12, 0.34, run), pale, ax + side, 2.75, (far + near) / 2);
      put(new THREE.BoxGeometry(0.72, 0.12, run), pale, ax, 2.56, (far + near) / 2);
      put(new THREE.BoxGeometry(0.48, 0.04, run), busy, ax, 2.74, (far + near) / 2, false);
      for (let z = far + 0.4; z < near; z += 2.4) put(new THREE.BoxGeometry(0.5, 2.5, 0.4), pale, ax, 1.25, z);
      put(new THREE.BoxGeometry(0.4, 1.95, 0.09), busy, ax, 1.76, near + 0.06, false);
      noisy = new THREE.Vector3(ax, 1, az);

      // The other is built where the water rises. It is always full, and runs over without a sound.
      const bx = c.x + aside, bz = c.z, still = water(0.12, 0.7, 0.55);
      basin(bx, bz, 1.9, 0.5);
      flat(new THREE.CircleGeometry(1.94, 24), still, bx, 0.53, bz);
      const down = Math.max(2, (room.y + room.h) * CELL - bz - 2.6);
      put(new THREE.BoxGeometry(0.9, 0.5, 0.06), still, bx, 0.27, bz + 2.0, false);
      flat(new THREE.PlaneGeometry(0.9, down), still, bx, 0.03, bz + 2 + down / 2);

      // Smoke with no fire under it. It is seen only while the quiet lasts.
      for (let i = 0; i < 14; i++) {
        const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puffTexture(), color: 0xffe6c4, transparent: true, opacity: 0, depthWrite: false }));
        s.visible = false;
        smoke.push(s); group.add(s);
      }
    }

    // The way back: a plain doorway with the Carmel's warm light in it.
    const w = level.spots.wayBack;
    put(new THREE.BoxGeometry(0.35, 3, 0.35), stone, w.x - 1, 1.5, w.z - 1.6);
    put(new THREE.BoxGeometry(0.35, 3, 0.35), stone, w.x + 1, 1.5, w.z - 1.6);
    put(new THREE.BoxGeometry(2.4, 0.35, 0.35), stone, w.x, 3.1, w.z - 1.6);
    put(new THREE.PlaneGeometry(1.65, 2.9), glow(new THREE.Color(1.5, 0.8, 0.35)), w.x, 1.45, w.z - 1.6, false);

    // The narrow gate: two great piers and a slit of light between them.
    const n = level.spots.narrowGate;
    const last = roomCentre(level.rooms[level.rooms.length - 1]);
    put(new THREE.BoxGeometry(1.6, 9, 1.2), std(0x101116), last.x - 1.15, 4.5, n.z - 2.2);
    put(new THREE.BoxGeometry(1.6, 9, 1.2), std(0x101116), last.x + 1.15, 4.5, n.z - 2.2);
    gateLight = put(new THREE.PlaneGeometry(0.7, 8.6), glow(new THREE.Color(4, 3.3, 2.2)), n.x, 4.3, n.z - 2.2, false);
  }

  // Candles: wax and flame, all in two draw calls.
  const wax = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.06, 0.07, 0.4, 7), std(0xd8cdb4), Math.max(1, candles.length));
  const flames = new THREE.InstancedMesh(new THREE.SphereGeometry(0.07, 8, 6), glow(FLAME), Math.max(1, candles.length));
  wax.count = flames.count = candles.length;
  candles.forEach((c, i) => {
    dummy.rotation.set(0, 0, 0);
    dummy.position.set(c.x, c.y + 0.2, c.z); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    wax.setMatrixAt(i, dummy.matrix);
    dummy.position.set(c.x, c.y + 0.5, c.z); dummy.scale.set(1, 1.8, 1); dummy.updateMatrix();
    flames.setMatrixAt(i, dummy.matrix);
    c.y += 0.6;
  });
  group.add(wax, flames);
  void WALL;

  return {
    group, candles, crucifix, sky, gateLight, noisy,
    setSky(morning, lvl, tint) {
      ruinSky.value = Math.max(0, lvl - 0.045); // in the nights (0.05) it all but goes out
      if (!sky || !morningSky) return;
      (sky.material as THREE.MeshBasicMaterial).color.copy(tint).multiplyScalar(Math.min(1.4, lvl));
      (morningSky.material as THREE.MeshBasicMaterial).opacity = morning;
    },
    setRecord(lit) { recordFlames.forEach((f, i) => { f.visible = i < lit; }); },
    // The only thing work earns: the tree fills out, slowly.
    setGarden(n) { leaves.forEach((m) => m.scale.setScalar(Math.min(1.45, 0.8 + 0.08 * n))); },
    setCrystal(level) { crystalLevel.value = level; },
    drift(t, quiet, x, z) {
      smoke.forEach((s, i) => {
        s.visible = quiet > 0.01;
        if (!s.visible) return;
        const life = (t * 0.09 + i / smoke.length) % 1, a = i * 2.4 + t * 0.12;
        s.position.set(x + Math.cos(a) * (0.9 + life * 1.6), 0.2 + life * 3.4, z + Math.sin(a) * (0.9 + life * 1.6));
        s.scale.setScalar(0.8 + life * 2.2);
        s.material.opacity = quiet * 0.22 * Math.sin(Math.PI * life);
      });
    },
    dispose() {
      group.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        if (m.material) (Array.isArray(m.material) ? m.material : [m.material]).forEach((x) => x.dispose());
      });
      group.removeFromParent();
    },
  };
}

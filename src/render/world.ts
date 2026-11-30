// Turns a level grid into things to look at. Floors, walls and candles are
// each drawn as many copies of one shape, which is what keeps it fast.

import * as THREE from 'three/webgpu';
import { color, float, mx_noise_float, mix, normalView, normalWorld, positionView, positionViewDirection, positionWorld, sin, smoothstep, texture, time, uniform, uv as uvNode, vec2, vec3 } from 'three/tsl';
import { CELL, FLOOR, WALL, cellAt, roomCentre, type Level } from '../sim/dungeon';
import { makeRng } from '../sim/rng';
import { crystalMaterial, farCrystalMaterial, type CrystalOptions } from './crystal';
import type { Look } from './looks';
import { buildMirrors, type Mirrors } from './mirror';
import { HOME_SKY, SKY_SPAN, paintSky } from './sky';

export interface World {
  group: THREE.Group;
  candles: THREE.Vector3[];
  crucifix: THREE.Vector3 | null;
  sky: THREE.Mesh | null;
  /** The sky of the dark nights over the Carmel, from 0 to 1. */
  setDread(amount: number): void;
  /** Blend the Carmel's sky from the starry night (0) to sunrise (1). */
  setSky(morning: number, level: number, tint: THREE.Color): void;
  gateLight: THREE.Mesh | null;
  setRecord(lit: number): void;
  setGarden(waterings: number): void;
  /** How much of the crystal's light is seen: 1 by day, almost none in the nights. */
  setCrystal(level: number): void;
  /** How far he sees the castle as it is, from 0 to 1. */
  setGlimpse(amount: number): void;
  /** The fountain that can be heard, if there is one here. */
  noisy: THREE.Vector3 | null;
  /** Where the King's palace stands, if it is in sight from here. */
  palaceAt: THREE.Vector3 | null;
  /** The log of the second night: 0 is green wood, 1 is fire. Null when there is none to see. */
  setLog(stage: number | null, t: number): void;
  /** Moves the smoke of the unseen brazier. `quiet` runs from 0 to 1. */
  drift(t: number, quiet: number, x: number, z: number): void;
  mirrors: Mirrors | null;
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

/** `trace` is the last dwelling passed through. Only the Carmel uses it. */
export function buildWorld(level: Level, seed: number, look: Look, trace = 0): World {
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

  // The ruins are crystal throughout. In the first two dwellings the floor is earth,
  // brought in with everything else; after that it is crystal too, and quieter than
  // the walls, so that the creatures on it can be told apart.
  const crystalLevel = uniform(1), ruinSky = uniform(0), glimpsed = uniform(0);
  const crystal = (options: Partial<CrystalOptions> = {}) => crystalMaterial(look, { light: crystalLevel, sky: ruinSky, seen: glimpsed, ...options });
  const glassy = look.sky > 0, earthen = look.pitch > 0;
  const wallCrystal = glassy ? crystal({ through: true }) : null;
  /** Cut like a stone: every face flat. */
  const facets = (geo: THREE.BufferGeometry) => { const g = geo.toNonIndexed(); g.computeVertexNormals(); return g; };

  // Floor and walls
  const floors: [number, number][] = [], walls: [number, number][] = [];
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    if (cellAt(level, x, y) === FLOOR) { floors.push([x, y]); continue; }
    let touches = false;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if (cellAt(level, x + dx, y + dy) === FLOOR) touches = true;
    if (touches) walls.push([x, y]);
  }
  const floorMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(CELL, 0.3, CELL), glassy && !earthen ? crystal({ tone: 0.5, cut: 0.4 }) : surface('monastery_stone_floor'), floors.length);
  floors.forEach(([x, y], i) => {
    dummy.position.set((x + 0.5) * CELL, -0.15, (y + 0.5) * CELL);
    dummy.rotation.set(0, (rng.int(4) * Math.PI) / 2, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
    floorMesh.setMatrixAt(i, dummy.matrix);
    const shade = rng.range(0.75, 1.1);
    if (glassy && !earthen) floorMesh.setColorAt(i, colour.setScalar(shade));
    else floorMesh.setColorAt(i, colour.setRGB(look.floor[0] * shade, look.floor[1] * shade, look.floor[2] * shade));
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
    const n = carmel ? (edge ? 4 : 3) : look.courses[0] + rng.int(look.courses[1]);
    heights.push(n * COURSE);
    return n;
  });
  // A breach is one block gone, above the arches and under the top course.
  const grain = (a: number, b: number) => { const v = Math.sin(a * 127.1 + b * 311.7 + seed * 0.013) * 43758.5453; return v - Math.floor(v); };
  const gone = (x: number, y: number, k: number, n: number) => look.breaches && n >= 5 && k === n - 2 && grain(x + 31, y + 17) > 0.45;
  const wallMesh = new THREE.InstancedMesh(blockGeo, glassy ? wallCrystal! : surface(look.wallSurface, { roughness: look.wallRoughness }), courses.reduce((a, n) => a + n, 0));
  let block = 0;
  walls.forEach(([x, y], i) => {
    for (let k = 0; k < courses[i]; k++) {
      if (gone(x, y, k, courses[i])) continue;
      dummy.position.set((x + 0.5) * CELL, -0.2 + (k + 0.5) * COURSE, (y + 0.5) * CELL);
      dummy.rotation.set(0, ((k + x + y) % 2) * Math.PI, 0);
      dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      wallMesh.setMatrixAt(block, dummy.matrix);
      const shade = rng.range(0.85, 1.05);
      wallMesh.setColorAt(block++, glassy ? colour.setScalar(shade) : colour.setRGB(look.wall[0] * shade, look.wall[1] * shade, look.wall[2] * shade));
    }
  });
  wallMesh.count = block;
  if (glassy) {
    // Each stretch of wall ends in a cut crown, broad and low, like the top of a set stone.
    // No spires: it is not a castle of ice.
    const crowns = new THREE.InstancedMesh(facets(new THREE.CylinderGeometry(CELL * 0.36, CELL * Math.SQRT1_2, 0.75, 4).rotateY(Math.PI / 4)), wallCrystal!, walls.length);
    walls.forEach(([x, y], i) => {
      dummy.position.set((x + 0.5) * CELL, heights[i] - 0.2 + 0.375, (y + 0.5) * CELL);
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
      crowns.setMatrixAt(i, dummy.matrix);
    });
    crowns.castShadow = true; crowns.renderOrder = -1;
    group.add(crowns);
    // Above the arches the blocks are dressed in diamond points, as on some old Castilian fronts.
    const points: [number, number, number, number][] = [];
    walls.forEach(([x, y], i) => {
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        if (cellAt(level, x + dx, y + dy) !== FLOOR) continue;
        for (let k = 3; k < courses[i]; k++) {
          if (gone(x, y, k, courses[i])) continue;
          for (const side of [-1, 1]) points.push([
            (x + 0.5 + dx * 0.5) * CELL + dy * side * CELL * 0.25, -0.2 + (k + 0.5) * COURSE,
            (y + 0.5 + dy * 0.5) * CELL + dx * side * CELL * 0.25, Math.atan2(dx, dy)]);
        }
      }
    });
    if (points.length) {
      const cone = facets(new THREE.ConeGeometry(COURSE * Math.SQRT1_2 * 0.97, 0.5, 4).rotateY(Math.PI / 4).rotateX(Math.PI / 2).translate(0, 0, 0.25));
      const pointed = new THREE.InstancedMesh(cone, wallCrystal!, points.length);
      points.forEach(([x, y, z, turn], i) => {
        dummy.position.set(x, y, z); dummy.rotation.set(0, turn, 0); dummy.updateMatrix();
        pointed.setMatrixAt(i, dummy.matrix);
      });
      pointed.renderOrder = -1;
      group.add(pointed);
    }
    wallMesh.renderOrder = -1; // before the silk, the smoke and the sparks, which may be in front of it
  }
  wallMesh.castShadow = true; wallMesh.receiveShadow = true;
  group.add(wallMesh);

  // Blind arcade: every wall face that looks onto floor gets two pilasters,
  // a round arch and a shadowed niche. This is what makes it read as a cloister.
  const faces: { x: number; z: number; rot: number; nx: number; nz: number }[] = [];
  for (const [x, y] of walls) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
    if (cellAt(level, x + dx, y + dy) !== FLOOR) continue;
    faces.push({ x: (x + 0.5 + dx * 0.5) * CELL, z: (y + 0.5 + dy * 0.5) * CELL, rot: dx ? Math.PI / 2 : 0, nx: dx, nz: dy });
  }
  const trimMat = glassy ? crystal({ cut: 2.4 }) : surface('white_rough_plaster', { color: look.trim });
  const nicheMat = glassy ? crystal({ tone: 0.3, cut: 0.6, through: true, side: THREE.DoubleSide }) : std(look.niche, { side: THREE.DoubleSide });
  const pilasters = new THREE.InstancedMesh(glassy ? facets(new THREE.CylinderGeometry(0.19, 0.19, 2.7, 6)) : new THREE.BoxGeometry(0.32, 2.7, 0.22), trimMat, faces.length * 2);
  const arches = new THREE.InstancedMesh(glassy ? facets(new THREE.TorusGeometry(1.2, 0.18, 4, 7, Math.PI)) : new THREE.TorusGeometry(1.2, 0.15, 5, 10, Math.PI), trimMat, faces.length);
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
  if (glassy) niches.renderOrder = nicheTops.renderOrder = -1;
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
  let sky: THREE.Mesh | null = null;
  const homeMorning = uniform(0), homeDread = uniform(0), homeTint = uniform(new THREE.Color(1, 1, 1));
  let gateLight: THREE.Mesh | null = null, noisy: THREE.Vector3 | null = null;
  let palace: THREE.Group | null = null, log: THREE.Group | null = null, spark: THREE.Mesh | null = null;
  let rain: THREE.InstancedMesh | null = null;
  const logStage = uniform(0), drops: THREE.Mesh[] = [];
  const butterflies: THREE.Group[] = [];
  const smoke: THREE.Sprite[] = [];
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
    // One plain trace of the last dwelling he came through. The next takes its place:
    // they are not kept, so they cannot be collected. None of them does anything.
    if (trace === 1) { // a broom by his cell door: the game's own
      put(new THREE.CylinderGeometry(0.025, 0.025, 1.5, 6), wood, s.cell.x + 1.1, 0.8, s.cell.z - 1.1).rotation.z = 0.16;
      put(new THREE.ConeGeometry(0.17, 0.42, 8), std(0xa08a4c), s.cell.x + 1.22, 0.2, s.cell.z - 1.1).rotation.z = 0.16;
    } else if (trace === 2) { // "con lo que leen en buenos libros" (Moradas II.1)
      for (const side of [-1, 1]) put(new THREE.BoxGeometry(0.26, 0.04, 0.34), cream, s.bench.x + 0.35 + side * 0.13, 0.6, s.bench.z - 0.5, false).rotation.z = side * 0.14;
    } else if (trace === 3) { // the rich young man (Moradas III.1): an open chest with nothing in it
      put(new THREE.BoxGeometry(0.9, 0.06, 0.5), wood, s.store.x - 1.5, 0.05, s.store.z - 0.6);
      for (const side of [-1, 1]) {
        put(new THREE.BoxGeometry(0.9, 0.42, 0.05), wood, s.store.x - 1.5, 0.23, s.store.z - 0.6 + side * 0.23);
        put(new THREE.BoxGeometry(0.05, 0.42, 0.5), wood, s.store.x - 1.5 + side * 0.43, 0.23, s.store.z - 0.6);
      }
      put(new THREE.BoxGeometry(0.92, 0.5, 0.05), darkWood, s.store.x - 1.5, 0.66, s.store.z - 0.92).rotation.x = -0.25;
    } else if (trace === 4) { // a bowl filled to the brim (Moradas IV.2)
      put(new THREE.CylinderGeometry(0.34, 0.22, 0.2, 16), stone, s.tree.x + 1.5, 0.1, s.tree.z + 0.9);
      put(new THREE.CircleGeometry(0.32, 16), std(0x9fc4c6, { roughness: 0.35 }), s.tree.x + 1.5, 0.205, s.tree.z + 0.9, false).rotation.x = -Math.PI / 2;
    } else if (trace === 5) { // "una mariposica blanca muy graciosa" (Moradas V.2)
      for (let i = 0; i < 3; i++) {
        const b = new THREE.Group();
        for (const side of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.PlaneGeometry(0.13, 0.16).translate(side * 0.065, 0, 0).rotateX(-Math.PI / 2),
            new THREE.MeshBasicMaterial({ color: 0xf4f0e6, side: THREE.DoubleSide }));
          b.add(wing);
        }
        butterflies.push(b); group.add(b);
      }
    }
    if (trace >= 6) { // "como si cayendo agua del cielo en un río ú fuente, adonde queda hecho todo agua" (Moradas VII.2)
      rain = new THREE.InstancedMesh(new THREE.BoxGeometry(0.012, 0.26, 0.012), new THREE.MeshBasicMaterial({ color: 0xdfeaf0, transparent: true, opacity: 0.55, depthWrite: false }), 90);
      rain.frustumCulled = false;
      group.add(rain);
      put(new THREE.CircleGeometry(0.76, 18), std(0x8fb4bc, { roughness: 0.2 }), s.well.x, 0.68, s.well.z, false).rotation.x = -Math.PI / 2;
    }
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
    // One painted dome: the starry night, the sunrise that comes after each dark night,
    // and the dark nights themselves. The paint stirs; in the dark nights it turns faster.
    const domeMat = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide, depthWrite: false });
    domeMat.fog = false;
    const at = uvNode(), turn = at.x.mul(Math.PI * 2);
    const stirred = (speed: number, much: number) => at.add(vec2(sin(at.y.mul(23).add(time.mul(0.23 * speed))).mul(0.0016 * much), sin(turn.mul(9).add(time.mul(0.19 * speed))).mul(0.004 * much)));
    const clear = mix(texture(paintSky(HOME_SKY.starry), stirred(1.4, 1.2)).rgb, texture(paintSky(HOME_SKY.sunrise), stirred(1, 1)).rgb, homeMorning).mul(homeTint);
    domeMat.colorNode = mix(clear, texture(paintSky(HOME_SKY.dread), stirred(4, 2.6)).rgb.mul(0.5), homeDread);
    sky = new THREE.Mesh(new THREE.SphereGeometry(300, 48, 24, 0, Math.PI * 2, 0, SKY_SPAN), domeMat);
    sky.position.set((level.w * CELL) / 2, -40, (level.h * CELL) / 2);
    sky.renderOrder = -2; sky.frustumCulled = false;
    group.add(sky);
    const cx = (level.w * CELL) / 2, cz2 = (level.h * CELL) / 2;
    // Two ranges of hills round the house, in the same paint as the sky, only darker.
    for (const [far, low, high, dim] of [[190, 34, 34, 0.34], [135, 16, 16, 0.2]]) {
      const ridge = new THREE.CylinderGeometry(far, far, 1, 160, 1, true), at3 = ridge.attributes.position;
      const p1 = rng.range(0, 6), p2 = rng.range(0, 6), p3 = rng.range(0, 6);
      for (let k = 0; k < at3.count; k++) {
        const a = Math.atan2(at3.getX(k), at3.getZ(k));
        // Whole numbers of waves, so that the range meets itself.
        const rise = low + high * (0.5 * Math.sin(a * 3 + p1) + 0.32 * Math.sin(a * 7 + p2) + 0.18 * Math.sin(a * 13 + p3));
        at3.setY(k, at3.getY(k) > 0 ? rise : -20);
      }
      const hill = new THREE.MeshBasicNodeMaterial({ side: THREE.BackSide });
      hill.fog = false;
      const on = vec2(uvNode().x.mul(3), uvNode().y.mul(0.22).add(0.34));
      const lit = mix(texture(paintSky(HOME_SKY.starry), on).rgb, texture(paintSky(HOME_SKY.sunrise), on).rgb, homeMorning).mul(homeTint);
      hill.colorNode = mix(lit, texture(paintSky(HOME_SKY.dread), on).rgb.mul(0.3), homeDread).mul(dim);
      const range = new THREE.Mesh(ridge, hill);
      range.position.set(cx, 0, cz2);
      range.frustumCulled = false;
      group.add(range);
    }
  } else {
    const columns: [number, number, number][] = [];
    for (const room of level.rooms) {
      const x0 = room.x * CELL + 0.7, x1 = (room.x + room.w) * CELL - 0.7;
      const z0 = room.y * CELL + 0.7, z1 = (room.y + room.h) * CELL - 0.7;
      if (!look.innermost) { candleAt(x0 + 0.9, 1.15, z0 + 0.9); candleAt(x1 - 0.9, 1.15, z1 - 0.9); }
      if (!look.innermost && rng.chance(0.5)) candleAt(x1 - 0.9, 1.15, z0 + 0.9);
      for (const [cx, cz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) columns.push([cx, cz, !look.ordered && rng.chance(0.45) ? rng.range(1, 3.4) : 5.2]);
    }
    // Iron stands under the candles, and columns in the corners, many broken.
    const stands = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.03, 0.09, 1.15, 6), std(0x0c0c0e, { roughness: 0.5 }), candles.length);
    candles.forEach((c, i) => {
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
      dummy.position.set(c.x, 0.575, c.z); dummy.updateMatrix();
      stands.setMatrixAt(i, dummy.matrix);
    });
    const colMat = glassy ? crystal({ cut: 1.8 }) : std(0x34363f);
    const shafts = new THREE.InstancedMesh(facets(new THREE.CylinderGeometry(0.3, 0.36, 1, 6)), colMat, columns.length);
    const blocks = new THREE.InstancedMesh(facets(new THREE.CylinderGeometry(0.66, 0.46, 0.34, 6)), colMat, columns.length * 2);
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
    const rubble = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), glassy ? crystal({ cut: 2.4 }) : std(0x1a1b20), scraps);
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

    // The walled-up arch: rough blocks laid across a wide frame. When he comes back it is
    // open, and only the frame is left.
    if (level.sealed) {
      const { arch, dx, dz, cells } = level.sealed, across = dx ? 1 : 0;
      const shut = level.cells[cells[0]] !== FLOOR, framing = glassy ? crystal({ cut: 1.8 }) : stone;
      const block = (along: number, y: number, out: number, w: number, h: number, d: number, mat: THREE.Material) => {
        const m = put(new THREE.BoxGeometry(w, h, d), mat, arch.x + (across ? 0 : along) + dx * out, y, arch.z + (across ? along : 0) + dz * out);
        m.rotation.y = across ? Math.PI / 2 : 0;
        return m;
      };
      for (const side of [-1, 1]) block(side * 2.75, 1.9, 0.3, 0.45, 3.8, 0.5, framing);
      block(0, 3.95, 0.3, 5.95, 0.5, 0.55, framing);
      if (shut) {
        const fill = std(0x3d3833);
        for (let row = 0; row < 5; row++) for (let i = 0; i < 4; i++) {
          const b = block(-1.92 + i * 1.28 + (row % 2 ? 0.14 : -0.14), 0.37 + row * 0.74, 0.28 + rng.range(-0.07, 0.07), 1.2, 0.68, 0.4, fill);
          b.rotation.z = rng.range(-0.04, 0.04);
        }
      }
    }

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

    // The King's palace, on the skyline beyond the narrow gate: the same in every
    // dwelling, and nearer in each. It is built in rinds, "como un palmito", the
    // inmost the highest (Moradas I.2). Nothing on screen says how far it is, and it
    // cannot be reached on foot. In the nights it is not seen.
    if (look.palace > 0) {
      const from = level.spots.wayBack, to = level.spots.narrowGate, off = Math.hypot(to.x - from.x, to.z - from.z) || 1;
      const px = (level.w * CELL) / 2 + ((to.x - from.x) / off) * look.palace, pz = (level.h * CELL) / 2 + ((to.z - from.z) / off) * look.palace;
      // Crystal seen through a great deal of air, and more of it near the ground.
      const mat = farCrystalMaterial(look, ruinSky, 0.55 + 0.45 * Math.min(1, 118 / look.palace));
      palace = new THREE.Group();
      // The great keep in the middle, and three rings of towers round it, lower as
      // they go out. Each tower is eight-sided, like a cut stone, with battlements.
      const towers: [number, number, number, number][] = [[0, 0, 11, 80]]; // x, z, radius, height
      for (const [count, ring, radius, height, vary] of [[6, 17, 5, 56, 8], [10, 29, 4.4, 38, 7], [16, 42, 4, 22, 5]]) {
        for (let i = 0; i < count; i++) {
          const a = ((i + (count === 10 ? 0.5 : 0)) / count) * Math.PI * 2;
          // These do not come from the level's own dice: the palace is the same everywhere.
          towers.push([Math.cos(a) * ring, Math.sin(a) * ring, radius, height + (((i * 7) % 5) / 4 - 0.5) * vary]);
        }
      }
      const shafts = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.92, 1, 1, 8).toNonIndexed(), mat, towers.length * 2);
      shafts.geometry.computeVertexNormals(); // flat faces
      const teeth = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat, towers.length * 8);
      const walls8 = [[17, 30], [29, 20], [42, 11]]; // a curtain wall round each ring
      towers.forEach(([x, z, r, h], i) => {
        dummy.rotation.set(0, Math.PI / 8, 0);
        dummy.position.set(x, h / 2, z); dummy.scale.set(r, h, r); dummy.updateMatrix();
        shafts.setMatrixAt(i * 2, dummy.matrix);
        dummy.position.set(x, h, z); dummy.scale.set(r * 1.14, r * 0.5, r * 1.14); dummy.updateMatrix();
        shafts.setMatrixAt(i * 2 + 1, dummy.matrix);
        for (let k = 0; k < 8; k++) {
          const a = (k / 8) * Math.PI * 2;
          dummy.rotation.set(0, -a, 0);
          dummy.position.set(x + Math.cos(a) * r * 0.94, h + r * 0.42, z + Math.sin(a) * r * 0.94);
          dummy.scale.set(r * 0.22, r * 0.4, r * 0.42); dummy.updateMatrix();
          teeth.setMatrixAt(i * 8 + k, dummy.matrix);
        }
      });
      for (const m of [shafts, teeth]) { m.frustumCulled = false; palace.add(m); }
      for (const [radius, height] of walls8) {
        const rind = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, height, 24).toNonIndexed(), mat);
        rind.geometry.computeVertexNormals();
        rind.position.y = height / 2;
        palace.add(rind);
      }
      palace.position.set(px, 0, pz);
      group.add(palace);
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

    // Silk: threads hung across the rooms, more of them further in, and a cocoon
    // round the last room. Light catches it; it has none of its own.
    if (look.silk) {
      const thread = new THREE.MeshStandardNodeMaterial({ color: 0xf6efdf, roughness: 0.35, emissive: 0x8a7f68, emissiveIntensity: 0.25, transparent: true, depthWrite: false });
      // Threads near the eye fade out: the camera passes through them, and they must never hide the friar.
      thread.opacityNode = smoothstep(7, 13, positionView.z.negate());
      const up = new THREE.Vector3(0, 1, 0), a = new THREE.Vector3(), b = new THREE.Vector3(), mid = new THREE.Vector3(), along = new THREE.Vector3();
      const strands: THREE.Matrix4[] = [];
      const strand = (from: THREE.Vector3, to: THREE.Vector3, thick: number) => {
        along.subVectors(to, from);
        const length = along.length();
        dummy.position.addVectors(from, to).multiplyScalar(0.5);
        dummy.quaternion.setFromUnitVectors(up, along.divideScalar(length));
        dummy.scale.set(thick, length, thick); dummy.updateMatrix();
        strands.push(dummy.matrix.clone());
      };
      level.rooms.slice(0, -1).forEach((room, index) => {
        const c = roomCentre(room), half = (room.w * CELL) / 2;
        const onEdge = (out: THREE.Vector3) => {
          const t = rng.range(-half, half), side = rng.int(4), h = rng.range(3.4, 4.6);
          out.set(c.x + (side < 2 ? t : side === 2 ? half : -half), h, c.z + (side === 0 ? half : side === 1 ? -half : t));
        };
        for (let i = 0; i < 5 + index * 6; i++) {
          onEdge(a); onEdge(b);
          if (a.distanceTo(b) < 3) continue;
          // It hangs a little, but never low enough to cross the friar's face.
          mid.addVectors(a, b).multiplyScalar(0.5); mid.y -= Math.min(0.9, a.distanceTo(b) * 0.09);
          strand(a, mid, 0.018); strand(mid, b, 0.018);
        }
      });
      const threads = new THREE.InstancedMesh(new THREE.CylinderGeometry(1, 1, 1, 4, 1, true), thread, Math.max(1, strands.length));
      threads.count = strands.length;
      strands.forEach((m, i) => threads.setMatrixAt(i, m));
      threads.frustumCulled = false;
      group.add(threads);

      // The cocoon: loops of thread wound every way round one shape, open enough to see through.
      const c = roomCentre(level.rooms[level.rooms.length - 1]), turns = 90;
      const cocoon = new THREE.Group();
      const loops = new THREE.InstancedMesh(new THREE.TorusGeometry(1, 0.0036, 4, 72), thread, turns);
      for (let i = 0; i < turns; i++) {
        dummy.position.set(0, 0, 0);
        dummy.scale.setScalar(rng.range(0.96, 1.04));
        dummy.rotation.set(rng.range(0, Math.PI), rng.range(0, Math.PI * 2), rng.range(0, Math.PI)); dummy.updateMatrix();
        loops.setMatrixAt(i, dummy.matrix);
      }
      loops.frustumCulled = false;
      cocoon.add(loops);
      // Wider than the room and higher than the gate's piers, and half of it under the floor.
      cocoon.scale.set(6.4, 10.5, 6.4);
      cocoon.position.set(c.x, 0.5, c.z);
      group.add(cocoon);
      dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1);
    }

    if (look.sparks) {
      spark = new THREE.Mesh(new THREE.SphereGeometry(0.05, 6, 5), glow(new THREE.Color(5, 3, 1.2)));
      spark.visible = false;
      group.add(spark);

      // The log in the fire (Dark Night II.10.1), seen only in the second night. The
      // fire "begins to dry it", and it sheds its water; makes it "black, dark and
      // unsightly"; "begins to kindle it externally"; and "at last transforms it
      // into itself". There is no smoke in that passage, so there is none here.
      const at = level.spots.narrowGate, mat = new THREE.MeshStandardNodeMaterial();
      const grainy = mx_noise_float(positionWorld.mul(vec3(1.2, 9, 9))).mul(0.5).add(0.5);
      const licking = mx_noise_float(positionWorld.mul(5).sub(vec3(0, time.mul(1.6), 0))).mul(0.5).add(0.5);
      const black = smoothstep(0.28, 0.58, logStage), kindled = smoothstep(0.6, 0.78, logStage), fire = smoothstep(0.78, 1, logStage);
      mat.colorNode = mix(mix(color(0x4a3524), color(0x7a5a3a), grainy), color(0x060505), black);
      mat.roughnessNode = mix(float(0.25), float(0.95), smoothstep(0, 0.3, logStage)); // wet, then dry
      const embers = smoothstep(mix(float(1), float(0.45), kindled), 1, licking).mul(kindled);
      mat.emissiveNode = mix(color(0xff4a10).mul(embers.mul(5)), mix(color(0xff6a1a), color(0xffe2a0), licking).mul(7), fire);
      log = new THREE.Group();
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.34, 2.2, 14), mat);
      trunk.rotation.z = Math.PI / 2; trunk.position.y = 0.34; trunk.castShadow = true;
      log.add(trunk);
      for (let i = 0; i < 5; i++) {
        const drop = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 5), std(0xa8c8d8, { roughness: 0.1 }));
        drop.position.set(-0.8 + i * 0.4, 0, 0.3);
        drops.push(drop); log.add(drop);
      }
      log.position.set(at.x + 1.9, 0, at.z + 0.6);
      log.rotation.y = 0.35;
      log.visible = false;
      group.add(log);
    }

    if (look.innermost) {
      // Two windows, and one light on the floor: "anque entra dividida, se hace todo una luz" (Moradas VII.2).
      const room = level.rooms[0], c = roomCentre(room), wall = room.y * CELL;
      const down = new THREE.Vector3(0, -1, 0), run = new THREE.Vector3();
      const beam = new THREE.MeshBasicNodeMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending });
      beam.fog = false;
      // Brightest along its middle, and one with the pool at its foot.
      const through = normalView.dot(positionViewDirection).abs().clamp(0, 1).pow(1.5);
      beam.colorNode = color(0xffe9b8).mul(through).mul(mx_noise_float(positionWorld.mul(0.7).add(vec3(0, time.mul(0.1), 0))).mul(0.25).add(0.85)).mul(1.0);
      for (const side of [-1, 1]) {
        const x = c.x + side * 6, sill = wall + 0.6; // high in the wall, clear of the diamond points
        put(new THREE.PlaneGeometry(2.05, 2.7), glow(new THREE.Color(2.6, 2.3, 1.7)), x, 5.2, sill, false);
        put(new THREE.CircleGeometry(1.03, 20, 0, Math.PI), glow(new THREE.Color(2.6, 2.3, 1.7)), x, 6.54, sill, false);
        const from = new THREE.Vector3(x, 5.8, sill), to = new THREE.Vector3(c.x, 0.02, c.z);
        run.subVectors(to, from);
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 2.1, run.length(), 28, 1, true), beam);
        shaft.position.addVectors(from, to).multiplyScalar(0.5);
        shaft.quaternion.setFromUnitVectors(down, run.normalize());
        group.add(shaft);
      }
      const pool = new THREE.Mesh(new THREE.PlaneGeometry(9, 9),
        new THREE.MeshBasicMaterial({ map: puffTexture(), color: new THREE.Color(1.9, 1.6, 1.05), transparent: true, depthWrite: false, fog: false, blending: THREE.AdditiveBlending }));
      pool.rotation.x = -Math.PI / 2;
      pool.position.set(c.x, 0.06, c.z);
      group.add(pool);
    } else {
    // The way back: a plain doorway with the Carmel's warm light in it.
    const w = level.spots.wayBack, frame = glassy ? crystal({ cut: 1.6 }) : stone;
    put(new THREE.BoxGeometry(0.35, 3, 0.35), frame, w.x - 1, 1.5, w.z - 1.6);
    put(new THREE.BoxGeometry(0.35, 3, 0.35), frame, w.x + 1, 1.5, w.z - 1.6);
    put(new THREE.BoxGeometry(2.4, 0.35, 0.35), frame, w.x, 3.1, w.z - 1.6);
    put(new THREE.PlaneGeometry(1.65, 2.9), glow(new THREE.Color(1.5, 0.8, 0.35)), w.x, 1.45, w.z - 1.6, false);
    // From behind it is a veil of the same light and not a wall of it: when the friar
    // arrives, the camera looks at him through this doorway.
    const veil = put(new THREE.PlaneGeometry(1.65, 2.9),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(0.085, 0.045, 0.018), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }),
      w.x, 1.45, w.z - 1.61, false);
    veil.rotation.y = Math.PI;

    // The narrow gate: two great piers and a slit of light between them.
    const n = level.spots.narrowGate;
    const last = roomCentre(level.rooms[level.rooms.length - 1]);
    const pier = glassy ? crystal({ tone: 0.65, cut: 0.9 }) : std(0x101116);
    put(new THREE.BoxGeometry(1.6, 9, 1.2), pier, last.x - 1.15, 4.5, n.z - 2.2);
    put(new THREE.BoxGeometry(1.6, 9, 1.2), pier, last.x + 1.15, 4.5, n.z - 2.2);
    gateLight = put(new THREE.PlaneGeometry(0.7, 8.6), glow(new THREE.Color(4, 3.3, 2.2)), n.x, 4.3, n.z - 2.2, false);
    }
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

  const mirrors = level.mirrors.length ? buildMirrors(level.mirrors, look, crystalLevel, glimpsed) : null;
  if (mirrors) group.add(mirrors.group);

  return {
    group, candles, crucifix, sky, gateLight, noisy, mirrors,
    palaceAt: palace ? palace.position.clone() : null,
    setSky(morning, lvl, tint) {
      ruinSky.value = Math.max(0, lvl - 0.045); // in the nights (0.05) it all but goes out
      if (palace) palace.visible = lvl > 0.2;
      homeMorning.value = morning;
      homeTint.value.copy(tint).multiplyScalar(Math.min(1.4, lvl));
    },
    setDread(amount) { homeDread.value = amount; },
    setRecord(lit) { recordFlames.forEach((f, i) => { f.visible = i < lit; }); },
    // The only thing work earns: the tree fills out, slowly.
    setGarden(n) { leaves.forEach((m) => m.scale.setScalar(Math.min(1.45, 0.8 + 0.08 * n))); },
    setCrystal(level) { crystalLevel.value = level; },
    setGlimpse(amount) { glimpsed.value = amount; },
    setLog(stage, t) {
      if (!log) return;
      log.visible = stage !== null;
      if (stage === null) return;
      logStage.value = stage;
      const wet = Math.max(0, 1 - stage / 0.3);
      drops.forEach((d, i) => {
        const fall = (t * 0.45 + i * 0.37) % 1;
        d.visible = wet > 0 && fall < 0.6;
        d.position.y = 0.3 - 0.8 * fall * fall;
        d.scale.setScalar(0.4 + 0.6 * wet);
      });
    },
    drift(t, quiet, x, z) {
      if (rain) {
        const w = level.spots.well;
        for (let i = 0; i < rain.count; i++) {
          // Only over the well, and it ends where the water begins.
          const a = i * 2.39996, r = 0.7 * Math.sqrt((i + 0.5) / rain.count), when = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1, fall = (t * (0.65 + when * 0.2) + when * 7) % 1;
          dummy.position.set(w.x + Math.cos(a) * r, 0.8 + (1 - fall) * 5, w.z + Math.sin(a) * r);
          dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix();
          rain.setMatrixAt(i, dummy.matrix);
        }
        rain.instanceMatrix.needsUpdate = true;
      }
      if (spark) {
        // One spark every eleven seconds or so. It rises a little and goes out.
        const n = Math.floor(t / 11), life = (t - n * 11) / 2.2, a = n * 2.4;
        spark.visible = life < 1;
        spark.position.set(x + Math.cos(a) * 2.6, 0.6 + life * 1.6, z + Math.sin(a) * 2.6);
        spark.scale.setScalar(Math.max(0.01, Math.sin(Math.PI * Math.min(1, life))));
      }
      butterflies.forEach((b, i) => {
        const a = t * (0.35 + i * 0.07) + i * 2.1, r = 1.1 + i * 0.35;
        b.position.set(level.spots.tree.x + Math.cos(a) * r, 1.5 + Math.sin(t * 1.3 + i) * 0.35 + i * 0.2, level.spots.tree.z + Math.sin(a) * r);
        b.rotation.y = -a;
        const beat = 0.35 + Math.abs(Math.sin(t * 9 + i)) * 0.9;
        b.children[0].rotation.z = beat; b.children[1].rotation.z = -beat;
      });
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
      mirrors?.dispose();
      group.removeFromParent();
    },
  };
}

// Levels are grids of wall and floor cells. The Carmel is drawn by hand;
// each dwelling is generated as a chain of rooms so the way on always exists.

import type { Rng } from './rng';

export const WALL = 0;
export const FLOOR = 1;
export const CELL = 3; // world units per grid cell

export interface Room { x: number; y: number; w: number; h: number }
export interface Spot { x: number; z: number }

export interface Level {
  kind: 'carmel' | 'dwelling';
  w: number;
  h: number;
  cells: Uint8Array;
  rooms: Room[];
  /** Rooms off the road. Nothing obliges the friar to enter them. */
  sides: Room[];
  /** For each side room, the room on the road it opens from. */
  sideFrom: number[];
  spots: Record<string, Spot>;
  /** A room behind a walled-up arch. It is wall until `openSealed` is called. */
  sealed?: Sealed | null;
  /** Arches of the wall that are mirrors. There is one, or a matching pair. */
  mirrors: Mirror[];
}

/** A mirror in the face of a wall: the middle of that face, and which way it looks. */
export interface Mirror { x: number; z: number; dx: number; dz: number }

export interface Sealed {
  room: Room;
  /** Every cell that opens: the room and the way into it. */
  cells: number[];
  /** Where one stands in front of the arch, the middle of the arch itself, and which way it faces. */
  door: Spot; arch: Spot; dx: number; dz: number;
}

export function sideIndexAt(lv: Level, x: number, z: number): number {
  const cx = x / CELL, cy = z / CELL;
  return lv.sides.findIndex((r) => cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h);
}

export const cellAt = (lv: Level, cx: number, cy: number): number =>
  cx < 0 || cy < 0 || cx >= lv.w || cy >= lv.h ? WALL : lv.cells[cy * lv.w + cx];

export const isFloor = (lv: Level, x: number, z: number): boolean =>
  cellAt(lv, Math.floor(x / CELL), Math.floor(z / CELL)) === FLOOR;

export const cellCentre = (cx: number, cy: number): Spot => ({ x: (cx + 0.5) * CELL, z: (cy + 0.5) * CELL });

export const roomCentre = (r: Room): Spot => ({ x: (r.x + r.w / 2) * CELL, z: (r.y + r.h / 2) * CELL });

export function roomIndexAt(lv: Level, x: number, z: number): number {
  const cx = x / CELL, cy = z / CELL;
  return lv.rooms.findIndex((r) => cx >= r.x && cx < r.x + r.w && cy >= r.y && cy < r.y + r.h);
}

/** Can a circle of this radius stand here without touching a wall? */
export function canStand(lv: Level, x: number, z: number, radius: number): boolean {
  return isFloor(lv, x - radius, z - radius) && isFloor(lv, x + radius, z - radius)
    && isFloor(lv, x - radius, z + radius) && isFloor(lv, x + radius, z + radius);
}

/** The shortest way over the floor from one place to another, as cell centres. Empty if there is none. */
export function pathBetween(lv: Level, from: Spot, to: Spot): Spot[] {
  const start = Math.floor(from.z / CELL) * lv.w + Math.floor(from.x / CELL);
  const goal = Math.floor(to.z / CELL) * lv.w + Math.floor(to.x / CELL);
  const prev = new Int32Array(lv.w * lv.h).fill(-1);
  const queue = [start];
  prev[start] = start;
  for (let q = 0; q < queue.length && prev[goal] < 0; q++) {
    const c = queue[q], x = c % lv.w, y = Math.floor(c / lv.w);
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const n = (y + dy) * lv.w + x + dx;
      if (cellAt(lv, x + dx, y + dy) === FLOOR && prev[n] < 0) { prev[n] = c; queue.push(n); }
    }
  }
  if (prev[goal] < 0) return [];
  const path: Spot[] = [];
  for (let c = goal; c !== start; c = prev[c]) path.unshift(cellCentre(c % lv.w, Math.floor(c / lv.w)));
  path.push({ x: to.x, z: to.z });
  return path;
}

// '#' wall, '.' floor, letters are named spots standing on floor.
const CARMEL_MAP = [
  '################',
  '#......G.......#',
  '#.B#........#S.#',
  '#..#........#..#',
  '#..............#',
  '#.....###......#',
  '#.....#O#......#',
  '#..............#',
  '#....L.....W...#',
  '#..............#',
  '#.C#...........#',
  '#..#.......T.D.#',
  '#..............#',
  '################',
];
const SPOT_NAMES: Record<string, string> = {
  G: 'gate', B: 'brother', S: 'store', O: 'oratory', W: 'well', C: 'cell', T: 'tree', D: 'bench', L: 'lectern',
};

export function carmelLevel(): Level {
  const h = CARMEL_MAP.length, w = CARMEL_MAP[0].length;
  const cells = new Uint8Array(w * h);
  const spots: Record<string, Spot> = {};
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const ch = CARMEL_MAP[y][x];
      cells[y * w + x] = ch === '#' ? WALL : FLOOR;
      if (SPOT_NAMES[ch]) spots[SPOT_NAMES[ch]] = cellCentre(x, y);
    }
  }
  return { kind: 'carmel', w, h, cells, rooms: [], sides: [], sideFrom: [], spots, mirrors: [] };
}

/** How a dwelling is laid out. Sizes are in cells: a least size, and how much may be added. */
interface Plan { rooms: number; size: [number, number]; side: [number, number]; crooked: boolean }

// The castle's rooms lie "unas en lo alto, otras en bajo, otras a los lados" (Moradas I.1).
// Which plan goes with which dwelling is the game's; the image each one follows is Teresa's
// (docs/design.md). The third and fifth have functions of their own below.
const PLANS: Record<number, Plan> = {
  1: { rooms: 7, size: [5, 2], side: [4, 1], crooked: true }, // "las primeras piezas de las bajas": small rooms, crooked ways
  2: { rooms: 7, size: [5, 3], side: [4, 2], crooked: true },
  4: { rooms: 4, size: [8, 3], side: [4, 2], crooked: false }, // few and wide
  6: { rooms: 5, size: [7, 3], side: [4, 2], crooked: false }, // wide and open to the sky, under high walls
};

const W = 40, H = 40;

/** A dwelling laid out for its depth. The same numbers always give the same place. */
export function generateDwelling(rng: Rng, depth = 1): Level {
  const lv = layOut(rng, depth);
  lv.sealed = depth <= 5 ? findSealed(lv) : null;
  lv.mirrors = findMirrors(lv, depth === 3);
  return lv;
}

/**
 * Finds a whole stretch of wall in a room on the road for the mirror, as near its
 * middle as can be: the rooms between the first and the last come first. Where the
 * house is the same on both sides (`pair`) there are two, as far from the middle
 * as each other. It uses no dice, so the place is the same with it or without.
 */
function findMirrors(lv: Level, pair = false): Mirror[] {
  const last = lv.rooms.length - 1;
  const order = [...lv.rooms.slice(1, last), lv.rooms[0], lv.rooms[last]];
  if (pair) order.unshift(lv.rooms[2]); // the room in the middle of the house
  const shut = new Set(lv.sealed?.cells ?? []);
  for (const room of order) for (const [dx, dz] of [[0, -1], [1, 0], [-1, 0], [0, 1]]) {
    if (pair && dx) continue;
    const length = dx ? room.h : room.w;
    const face = (n: number): Mirror | null => {
      const x = dx > 0 ? room.x - 1 : dx < 0 ? room.x + room.w : room.x + n;
      const y = dz > 0 ? room.y - 1 : dz < 0 ? room.y + room.h : room.y + n;
      for (const k of [-1, 0, 1]) {
        const wx = x + (dz ? k : 0), wy = y + (dx ? k : 0);
        if (cellAt(lv, wx, wy) === FLOOR || shut.has(wy * lv.w + wx)) return null;
      }
      if (cellAt(lv, x + dx, y + dz) !== FLOOR) return null;
      const m = { x: (x + 0.5 + dx * 0.5) * CELL, z: (y + 0.5 + dz * 0.5) * CELL, dx, dz };
      const far = (s: Spot, d: number) => Math.hypot(m.x - s.x, m.z - s.z) > d;
      return Object.values(lv.spots).every((s) => far(s, 3)) && (!lv.sealed || far(lv.sealed.arch, CELL * 1.7)) ? m : null;
    };
    const near = Array.from({ length }, (_, n) => n).sort((a, b) => Math.abs(a - (length - 1) / 2) - Math.abs(b - (length - 1) / 2));
    for (const n of near) {
      const one = face(n), other = pair ? face(length - 1 - n) : null;
      if (pair ? one && other && one.x < other.x : one) return pair ? [one!, other!] : [one!];
    }
  }
  return [];
}

/**
 * Looks through the solid parts of a dwelling for somewhere to wall up a small
 * room: untouched all round, and joined to open floor by a short straight way.
 * It uses no dice, so the rest of the place comes out the same with it or without.
 */
function findSealed(lv: Level): Sealed | null {
  const solid = (x: number, y: number) => x > 0 && y > 0 && x < W - 1 && y < H - 1 && lv.cells[y * W + x] !== FLOOR;
  const inside = (r: Room, x: number, y: number) => x >= r.x && x < r.x + r.w && y >= r.y && y < r.y + r.h;
  const ends = [lv.rooms[0], lv.rooms[lv.rooms.length - 1]];
  for (const size of [4, 3]) {
    let best: Sealed | null = null, shortest = 8;
    for (let y = 2; y + size < H - 1; y++) for (let x = 2; x + size < W - 1; x++) {
      let clear = true;
      for (let j = -1; j <= size && clear; j++) for (let i = -1; i <= size && clear; i++) clear = solid(x + i, y + j);
      if (!clear) continue;
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        // Two cells wide, from the middle of one side.
        const px = dy ? 1 : 0, py = dx ? 1 : 0, mid = Math.floor(size / 2) - 1;
        const sx = dx > 0 ? x + size : dx < 0 ? x - 1 : x + mid, sy = dy > 0 ? y + size : dy < 0 ? y - 1 : y + mid;
        const way: number[] = [];
        for (let n = 0; n < shortest; n++) {
          const ax = sx + dx * n, ay = sy + dy * n, bx = ax + px, by = ay + py;
          if (solid(ax, ay) && solid(bx, by)) { way.push(ay * W + ax, by * W + bx); continue; }
          const opensOnFloor = cellAt(lv, ax, ay) === FLOOR && cellAt(lv, bx, by) === FLOOR;
          if (!opensOnFloor || n === 0 || ends.some((r) => inside(r, ax, ay) || inside(r, bx, by))) break;
          const cells = [...way];
          for (let j = 0; j < size; j++) for (let i = 0; i < size; i++) cells.push((y + j) * W + x + i);
          const cx = (ax + bx + 1) / 2, cy = (ay + by + 1) / 2;
          best = {
            room: { x, y, w: size, h: size }, cells, dx, dz: dy,
            // Half a cell to one side of the middle, so that it is on floor and not on the line between two cells.
            door: { x: (cx + px * 0.25) * CELL, z: (cy + py * 0.25) * CELL },
            arch: { x: (cx - dx * 0.5) * CELL, z: (cy - dy * 0.5) * CELL },
          };
          shortest = n;
          break;
        }
      }
    }
    if (best) return best;
  }
  return null;
}

/** Opens the walled-up room, if there is one. */
export function openSealed(lv: Level): void {
  for (const i of lv.sealed?.cells ?? []) lv.cells[i] = FLOOR;
}

function layOut(rng: Rng, depth: number): Level {
  if (depth === 3) return orderedDwelling();
  if (depth === 5) return woundDwelling(rng.int(2) === 1);
  const plan = PLANS[depth] ?? PLANS[6];
  // Some throws of the dice leave too few rooms, or nowhere off the road. Throw again.
  let best = scatter(rng, plan);
  for (let tries = 0; tries < 60 && (best.rooms.length < Math.min(plan.rooms, 5) || best.sides.length < 3); tries++) {
    const next = scatter(rng, plan);
    const worth = (lv: Level) => Math.min(lv.rooms.length, 4) * 10 + Math.min(lv.sides.length, 3) * 5 + lv.rooms.length;
    if (worth(next) > worth(best)) best = next;
  }
  return best;
}

/** Opens a square of two cells, never the outer wall. */
function carve(cells: Uint8Array, cx: number, cy: number) {
  for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
    const x = cx + dx, y = cy + dy;
    if (x > 0 && y > 0 && x < W - 1 && y < H - 1) cells[y * W + x] = FLOOR;
  }
}

/** An L-shaped passage two cells wide: first along, then up or down. */
function passage(cells: Uint8Array, x: number, y: number, tx: number, ty: number) {
  while (x !== tx) { carve(cells, x, y); x += Math.sign(tx - x); }
  while (y !== ty) { carve(cells, x, y); y += Math.sign(ty - y); }
  carve(cells, x, y);
}

function open(cells: Uint8Array, r: Room) {
  for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cells[y * W + x] = FLOOR;
}

function finish(cells: Uint8Array, rooms: Room[], sides: Room[], sideFrom: number[]): Level {
  const spots = { wayBack: roomCentre(rooms[0]), narrowGate: roomCentre(rooms[rooms.length - 1]) };
  return { kind: 'dwelling', w: W, h: H, cells, rooms, sides, sideFrom, spots, mirrors: [] };
}

function scatter(rng: Rng, plan: Plan): Level {
  const cells = new Uint8Array(W * H);
  const rooms: Room[] = [];
  const sides: Room[] = [], sideFrom: number[] = [];
  const overlaps = (a: Room) => [...rooms, ...sides].some((b) =>
    a.x - 2 < b.x + b.w && a.x + a.w + 2 > b.x && a.y - 2 < b.y + b.h && a.y + a.h + 2 > b.y);
  const throwRoom = ([least, more]: [number, number]): Room => {
    const w = least + rng.int(more), h = least + rng.int(more);
    return { x: 2 + rng.int(W - w - 4), y: 2 + rng.int(H - h - 4), w, h };
  };
  const middle = (r: Room) => ({ x: Math.floor(r.x + r.w / 2), y: Math.floor(r.y + r.h / 2) });

  for (let tries = 0; tries < 400 && rooms.length < plan.rooms; tries++) {
    const room = throwRoom(plan.size);
    if (!overlaps(room)) rooms.push(room);
  }
  for (const r of rooms) open(cells, r);
  for (let i = 0; i + 1 < rooms.length; i++) {
    const a = middle(rooms[i]), b = middle(rooms[i + 1]);
    if (!plan.crooked) { passage(cells, a.x, a.y, b.x, b.y); continue; }
    // A crooked way goes round by somewhere else first.
    const bend = (v: number) => Math.min(W - 5, Math.max(3, v + rng.int(9) - 4));
    const via = { x: bend(Math.floor((a.x + b.x) / 2)), y: bend(Math.floor((a.y + b.y) / 2)) };
    passage(cells, a.x, a.y, via.x, via.y);
    passage(cells, via.x, via.y, b.x, b.y);
  }

  // Side rooms: smaller, off the road, each opening from the nearest room that is
  // neither the first nor the last. They lead nowhere.
  const reach = 16 + Math.max(0, plan.size[0] - 5) * 2; // wide rooms have centres further apart
  for (let tries = 0; tries < 300 && sides.length < 4 && rooms.length > 2; tries++) {
    const room = throwRoom(plan.side);
    if (overlaps(room)) continue;
    let from = 1, best = Infinity;
    for (let i = 1; i < rooms.length - 1; i++) {
      const d = Math.abs(rooms[i].x + rooms[i].w / 2 - room.x - room.w / 2) + Math.abs(rooms[i].y + rooms[i].h / 2 - room.y - room.h / 2);
      if (d < best) { best = d; from = i; }
    }
    if (best > reach) continue; // too far off to be worth the walk
    open(cells, room);
    const a = middle(rooms[from]), b = middle(room);
    passage(cells, a.x, a.y, b.x, b.y);
    sides.push(room); sideFrom.push(from);
  }
  return finish(cells, rooms, sides, sideFrom);
}

/**
 * The fifth dwelling: one road that winds inward, as thread is wound, to a
 * small closed room. It winds one way or the other, and is otherwise the same.
 */
function woundDwelling(mirrored: boolean): Level {
  const cells = new Uint8Array(W * H);
  const room = (x: number, y: number, size: number): Room => ({ x: mirrored ? W - x - size : x, y, w: size, h: size });
  const rooms = [room(10, 27, 5), room(25, 27, 5), room(25, 7, 5), room(10, 7, 5), room(10, 19, 5), room(18, 13, 4)];
  const sides = [room(33, 19, 4), room(33, 11, 4), room(3, 14, 4), room(17, 34, 4)];
  const sideFrom = [1, 2, 3, 1];
  for (const r of [...rooms, ...sides]) open(cells, r);
  // A room four cells across has its middle between two cells, and the passage, two wide, is centred on it.
  const middle = (r: Room) => ({ x: Math.ceil(r.x + r.w / 2) - 1, y: Math.ceil(r.y + r.h / 2) - 1 });
  const join = (a: Room, b: Room) => { const p = middle(a), q = middle(b); passage(cells, p.x, p.y, q.x, q.y); };
  for (let i = 0; i + 1 < rooms.length; i++) join(rooms[i], rooms[i + 1]);
  sides.forEach((r, i) => join(rooms[sideFrom[i]], r));
  return finish(cells, rooms, sides, sideFrom);
}

/**
 * The seventh dwelling: one room, with no door and nothing off it. "De la una a la
 * otra no hay puerta cerrada" is said of the sixth and this one (Moradas VI.4), but
 * nobody walks in. He is set here, so there is no way in to draw.
 */
export function innermostRoom(): Level {
  const cells = new Uint8Array(W * H);
  const room = { x: 15, y: 15, w: 9, h: 9 };
  open(cells, room);
  const lv = finish(cells, [room], [], []);
  lv.mirrors = findMirrors(lv); // across from the two windows
  return lv;
}

/**
 * The third dwelling: the well-ordered house. Always the same, and the same on
 * its left as on its right. The road parts in two, meets in the middle, and
 * goes straight on to the gate.
 */
function orderedDwelling(): Level {
  const cells = new Uint8Array(W * H);
  const room = (x: number, y: number, size: number): Room => ({ x, y, w: size, h: size });
  const rooms = [room(17, 31, 6), room(3, 17, 6), room(17, 17, 6), room(31, 17, 6), room(17, 3, 6)];
  const sides = [room(4, 4, 4), room(32, 4, 4), room(10, 10, 4), room(26, 10, 4)];
  const sideFrom = [1, 3, 2, 2];
  for (const r of [...rooms, ...sides]) open(cells, r);
  // Rooms an even number of cells across have their middle between two cells, and so do the passages.
  const join = (a: Room, b: Room) => passage(cells, a.x + a.w / 2 - 1, a.y + a.h / 2 - 1, b.x + b.w / 2 - 1, b.y + b.h / 2 - 1);
  join(rooms[0], rooms[1]); join(rooms[0], rooms[3]);
  join(rooms[1], rooms[2]); join(rooms[3], rooms[2]);
  join(rooms[2], rooms[4]);
  sides.forEach((r, i) => join(rooms[sideFrom[i]], r));
  return finish(cells, rooms, sides, sideFrom);
}

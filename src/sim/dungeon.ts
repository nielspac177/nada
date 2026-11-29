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
  return { kind: 'carmel', w, h, cells, rooms: [], sides: [], sideFrom: [], spots };
}

export function generateDwelling(rng: Rng, w = 40, h = 40): Level {
  const cells = new Uint8Array(w * h);
  const rooms: Room[] = [];
  const sides: Room[] = [], sideFrom: number[] = [];
  const overlaps = (a: Room) => [...rooms, ...sides].some((b) =>
    a.x - 2 < b.x + b.w && a.x + a.w + 2 > b.x && a.y - 2 < b.y + b.h && a.y + a.h + 2 > b.y);

  for (let tries = 0; tries < 400 && rooms.length < 7; tries++) {
    const rw = 5 + rng.int(4), rh = 5 + rng.int(4);
    const room = { x: 2 + rng.int(w - rw - 4), y: 2 + rng.int(h - rh - 4), w: rw, h: rh };
    if (!overlaps(room)) rooms.push(room);
  }

  const carve = (cx: number, cy: number) => {
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const x = cx + dx, y = cy + dy;
      if (x > 0 && y > 0 && x < w - 1 && y < h - 1) cells[y * w + x] = FLOOR;
    }
  };
  for (const r of rooms) {
    for (let y = r.y; y < r.y + r.h; y++) for (let x = r.x; x < r.x + r.w; x++) cells[y * w + x] = FLOOR;
  }
  // Join two rooms with an L-shaped passage two cells wide.
  const join = (a: Room, b: Room) => {
    let x = Math.floor(a.x + a.w / 2), y = Math.floor(a.y + a.h / 2);
    const tx = Math.floor(b.x + b.w / 2), ty = Math.floor(b.y + b.h / 2);
    while (x !== tx) { carve(x, y); x += Math.sign(tx - x); }
    while (y !== ty) { carve(x, y); y += Math.sign(ty - y); }
    carve(x, y);
  };
  for (let i = 0; i + 1 < rooms.length; i++) join(rooms[i], rooms[i + 1]);

  // Side rooms: smaller, off the road, each opening from the nearest room that is
  // neither the first nor the last. They lead nowhere.
  for (let tries = 0; tries < 300 && sides.length < 4 && rooms.length > 2; tries++) {
    const rw = 4 + rng.int(2), rh = 4 + rng.int(2);
    const room = { x: 2 + rng.int(w - rw - 4), y: 2 + rng.int(h - rh - 4), w: rw, h: rh };
    if (overlaps(room)) continue;
    let from = 1, best = Infinity;
    for (let i = 1; i < rooms.length - 1; i++) {
      const d = Math.abs(rooms[i].x + rooms[i].w / 2 - room.x - rw / 2) + Math.abs(rooms[i].y + rooms[i].h / 2 - room.y - rh / 2);
      if (d < best) { best = d; from = i; }
    }
    if (best > 16) continue; // too far off to be worth the walk
    for (let y = room.y; y < room.y + rh; y++) for (let x = room.x; x < room.x + rw; x++) cells[y * w + x] = FLOOR;
    join(rooms[from], room);
    sides.push(room); sideFrom.push(from);
  }

  const spots = { wayBack: roomCentre(rooms[0]), narrowGate: roomCentre(rooms[rooms.length - 1]) };
  return { kind: 'dwelling', w, h, cells, rooms, sides, sideFrom, spots };
}

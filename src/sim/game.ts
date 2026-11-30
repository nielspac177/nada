// The rules of the game, with no drawing in them, so they can be tested
// without a browser. main.ts feeds this an Input every tick and draws the
// result.

import { makeRng, type Rng } from './rng';
import { canStand, carmelLevel, generateDwelling, isFloor, pathBetween, roomCentre, roomIndexAt, sideIndexAt, CELL, type Level, type Spot, innermostRoom, openSealed } from './dungeon';
import { FINDS, FIND_BY_ID, THOUGHTS_ABANDONED, THOUGHTS_DRY } from './finds';
import { countCords, relicBonus, rollDrop, MAX_RELICS, type Affix, type Relic } from './loot';
import { guideTurned, newGuide, stepGuide, type Fault, type GuideEvent, type GuideState } from './guide';
import { cordBurden } from './burden';

export type EnemyKind = 'viper' | 'toad' | 'glutton' | 'shade' | 'pride';
export interface Enemy {
  id: number; kind: EnemyKind; x: number; z: number;
  hp: number; scale: number; dmg: number; speed: number; cd: number; hitT: number;
  /** Seconds left of the warning before its blow lands. */
  windT: number;
  /** Seconds it cannot act. */
  stunT: number;
  /** Being thrown back. */
  kx: number; kz: number;
  /** The glutton's charge: seconds left, and its direction. */
  dashT: number; ax: number; az: number;
}
export interface Bolt { x: number; z: number; dx: number; dz: number; life: number }
export interface Drop { relic: Relic; x: number; z: number }
/** Something off the road: words cut in stone, an image from the books, a torn leaf. */
export interface Placed { id: string; x: number; z: number }
/** A candle stand. Lit by day, it is still burning when the night comes. */
export interface Stand { x: number; z: number; lit: boolean }
/** The small flame of the night. It goes ahead toward home, waits for him, and hides when he strikes a thought. */
export interface Flame { x: number; z: number; path: Spot[]; i: number; hideT: number; arrived: boolean }

export interface Input {
  moveX: number; moveZ: number; aimX: number; aimZ: number;
  attack: boolean; word: boolean; recollect: boolean;
  interact: boolean; interactHeld: boolean; layDown: boolean;
  dodge: boolean; sweep: boolean; name: boolean;
}
export const idleInput = (): Input => ({
  moveX: 0, moveZ: 0, aimX: 0, aimZ: -1,
  attack: false, word: false, recollect: false, interact: false, interactHeld: false, layDown: false,
  dodge: false, sweep: false, name: false,
});

export type Ev =
  | { type: 'swing' | 'word' | 'death' | 'drop' | 'laydown' | 'full' | 'zone' | 'bell' | 'tend' | 'pray'
      | 'gateShut' | 'night' | 'dawn' | 'vision' | 'draw' | 'water' | 'rest'
      | 'cleared' | 'call' | 'work' | 'countGiven' | 'gateWaits' | 'quiet' | 'served' | 'finished'
      | 'seventh' | 'glimpse' | 'glimpseEnd' | 'mirror'
      | 'rapture' | 'raptureEnd'
      | 'light' | 'night2' | 'morning' | 'read'
      | 'finisher' | 'dodge' | 'windup' | 'sweep' | 'tell' | 'slam' | 'help' | 'name'
      | 'dusk' | 'duskEnd' | 'candle' | 'elder' | 'watch' | 'held' | 'fall' | 'flameHid' | 'flameHome' | 'trust' | 'darkFalls' | 'darkLifts' }
  | { type: 'find'; id: string }
  | { type: 'thought'; x: number; z: number; text: string }
  | { type: 'fail'; what: 'word' | 'staff' | 'step' | 'feet' }
  | { type: 'hit'; x: number; z: number; amount: number; killed: boolean }
  | { type: 'hurt'; amount: number }
  | { type: 'pickup'; relic: Relic }
  | { type: 'guide'; what: GuideEvent };

export interface Game {
  rng: Rng; time: number; ended: boolean; deaths: number; nextId: number;
  zone: 'carmel' | 'dwelling'; level: Level; carmel: Level; dwelling: Level;
  player: {
    x: number; z: number; face: number; hp: number; spirit: number;
    swingT: number; swingCd: number; wordCd: number; hurtT: number;
    moving: boolean; recollecting: boolean; praying: boolean; tending: number;
    /** Which blow of three comes next, and how long the run of blows stays open. */
    combo: number; comboT: number;
    /** The side-step: time left, its direction, the wait before another, and the time no blow can land. */
    dodgeT: number; dodgeX: number; dodgeZ: number; dodgeCd: number; guardT: number;
    /** The wide sweep: its wind-up, and the wait before another. */
    sweepT: number; sweepCd: number;
    /** The Name called aloud: the ring still spreading, and the wait before he can call again. */
    nameT: number; nameCd: number;
    /** Doubt: seconds left in which a thought still weighs on him. He is slower and his blows are weaker. */
    doubtT: number;
  };
  relics: Relic[]; enemies: Enemy[]; bolts: Bolt[]; drops: Drop[];
  seenRooms: Set<number>; kills: { staff: number; word: number };
  brother: { needs: boolean; needT: number; waitT: number; tended: number; neglected: number };
  night: { active: boolean; struckRecent: number; forcingT: number; calmT: number; thinT: number; t: number; waveT: number; saidT: number; wave: number; falls: number };
  /** What lies off the road in this ruin, and the candle stands in it. */
  finds: Placed[]; stands: Stand[]; sideSeen: Set<number>;
  flame: Flame | null;
  /** Everything he has read or brought home, by id. Kept, never counted on screen. */
  found: Set<string>; shelf: number;
  /** Dusk in the first three dwellings: a short dark in which the creatures come in waves, and fighting is right. */
  dusk: { t: number; waveT: number; wave: number; done: boolean };
  guide: GuideState; guidePos: Spot | null;
  vision: { seen: boolean; active: number; prayTimes: number[]; hunting: boolean };
  /** The ordinary day at home: work at the well and garden, rest in the cell. */
  home: { carryingWater: boolean; garden: number; rested: number };
  /** Dwellings finished (0 to 3), and the one the gate now leads to (1 to 3). */
  cleared: number; depth: number;
  /** Dwelling II: the gate opens only to one who went home, prayed and came back. */
  second: { reachedGate: boolean; prayedAfter: boolean; bellT: number };
  /** Dwelling III: the count of good works the game keeps, until it is given away. */
  works: number; countGiven: boolean;
  /** True once he has served with no count kept. Only then does pride weaken. */
  servedUnseen: boolean;
  /** Seconds, hidden from the player, before the fifth and sixth gates will open. */
  openT: number;
  /** Dwelling IV: a quiet that comes by itself. No key brings it. */
  quiet: { nextT: number; activeT: number; came: boolean; strainT: number };
  /** Dwelling V: a brother at home who is hard to love. Nothing counts what is done for him. */
  fifth: { served: number };
  /** Dwelling VI: lights that come unasked and advance nothing. */
  /** Where the gate leads: 0 is the road ahead, otherwise a dwelling already passed. */
  dest: number;
  /** He is back in a dwelling he has already passed. */
  returning: boolean;
  /** The numbers each dwelling was made from, so that it is the same place again. Index 0 is unused; 0 means not made yet. */
  places: number[];
  /**
   * Once in some dwellings he sees the castle as it is, for a few seconds. Whether it
   * comes is settled for good on the first visit, so going back brings no more of them.
   * fates: 0 not settled, 1 still to come, 2 past, or never coming.
   */
  glimpse: { fates: number[]; nextT: number; t: number };
  /** Which dwelling `dwelling` really is. 0 until he has gone out to one. */
  built: number;
  /** Dwelling VII: the seconds left in it; then, at home, whether Martha and Mary have each done their part. */
  seventh: { t: number; worked: boolean; prayed: boolean };
  /** Dwelling VI: he is caught up, once in the whole game. No key brings it and it gives nothing. */
  rapture: { done: boolean; nextT: number; t: number };
  sixth: { seen: number; nextT: number; activeT: number; spot: Spot | null; seekT: number };
  /** The second night: the player's hands are taken off the game. */
  /** `fightT` is what is left of the struggle before his hands are taken off altogether. */
  night2: { active: boolean; t: number; fightT: number; falls: number; trustT: number };
  /** After the first night the dark comes back for a while, from time to time, until the end. */
  dark: { nextT: number; t: number };
  /** The lectern: which reading comes next, how many have been read, and the one showing now. */
  reading: { next: number; read: number; active: number; film: string | null };
  /** How long the film now showing has been up. */
  filmT: number;
  /** Help that comes unasked when he is overwhelmed. No key brings it and nothing shows when it is due. */
  help: { cd: number; activeT: number };
  gateWarnT: number; prompt: string; events: Ev[];
}

export const TEND_SECONDS = 3;
const ENEMY: Record<EnemyKind, { hp: number; dmg: number; speed: number; scale: number }> = {
  viper: { hp: 40, dmg: 4, speed: 4.2, scale: 1 },
  toad: { hp: 70, dmg: 7, speed: 3, scale: 1 },
  glutton: { hp: 120, dmg: 10, speed: 3.4, scale: 1.5 },
  shade: { hp: 1, dmg: 2, speed: 3.2, scale: 1 },
  pride: { hp: 60, dmg: 6, speed: 2.2, scale: 1.4 },
};
/** How each creature attacks: how near it starts, how long it warns, how far the blow reaches, how long it rests. */
const ATTACK: Record<EnemyKind, { from: number; wind: number; reach: number; rest: number }> = {
  viper: { from: 1.5, wind: 0.42, reach: 1.9, rest: 1.6 },
  toad: { from: 2.2, wind: 0.8, reach: 2.8, rest: 2.4 },
  glutton: { from: 7, wind: 0.7, reach: 1.6, rest: 2.6 },
  shade: { from: 1.5, wind: 0, reach: 1.5, rest: 1.4 },
  pride: { from: 1.5, wind: 0.7, reach: 2.2, rest: 1.8 },
};
/** However many there are, only this many strike at once. The rest circle. */
export const MAX_ATTACKERS = 2;
/** The side-step comes after the first dwelling, the sweep after the second. After that nothing new is given. */
export const canDodge = (g: Game) => g.cleared >= 1;
export const canSweep = (g: Game) => g.cleared >= 2;
/** What it costs in spirit to call on the Name. Spirit comes back only in stillness. */
export const NAME_COST = 50;
const MAX_SHADES = 36;
export const LAST_DWELLING = 6;
export const MAX_DROPS = 48;
/** Readings at the lectern, in the order they open. `after` is how many dwellings must be behind the friar. */
export const READINGS = [
  // Three voices open with each dwelling: the teachers, Scripture, and a companion.
  { id: 'r1', title: 'The castle', after: 0 },
  { id: 's1', title: 'The guest', after: 0 },
  { id: 'k1', title: 'The Rule', after: 0 },
  { id: 'r2', title: 'A friendship', after: 1 },
  { id: 's2', title: 'The knock', after: 1 },
  { id: 'c1', title: 'By love', after: 1 },
  { id: 'r3', title: 'Four waters', after: 2 },
  { id: 's3', title: 'The young man', after: 2 },
  { id: 'k2', title: 'The little way', after: 2 },
  { id: 'r4', title: 'Two fountains', after: 3 },
  { id: 's4', title: 'Living water', after: 3 },
  { id: 'c2', title: 'Two clouds', after: 3 },
  { id: 'r5', title: 'The silkworm', after: 4 },
  { id: 's5', title: 'The grain of wheat', after: 4 },
  { id: 'c3', title: 'One short word', after: 4 },
  { id: 'r6', title: 'Nothing', after: 5 },
  { id: 's6', title: 'By night', after: 5 },
  { id: 'k4', title: "A neighbour's voice", after: 5 },
  { id: 'r7', title: 'Martha and Mary', after: 6 },
  { id: 's7', title: 'The vine', after: 6 },
  { id: 'k3', title: 'The kitchen', after: 6 },
] as const;
export const openReadings = (g: Game) => READINGS.filter((r) => g.cleared >= r.after);
export const NIGHT2_SECONDS = 70;
/** Length of each drawn film, with its music and its explanation. */
export const FILM_SECONDS = 46;
/** A film cannot be left before this, or the press that opened it would close it. */
const FILM_LEAST = 1;
/** What the difficult brother asks for, in turn, and what he says afterwards. */
export const ASKS = [
  { need: 'water', ask: 'He wants water from the well.', after: 'He says you were slow.' },
  { need: 'listen', ask: 'He wants you to sit and listen.', after: 'He says you were not listening.' },
  { need: 'water', ask: 'He wants water again.', after: 'He says it is not cold.' },
] as const;

export function stats(g: Game) {
  const b = relicBonus(g.relics);
  const cords = countCords(g.relics);
  return {
    cords,
    favours: g.relics.filter((r) => r.family === 'favour').length,
    maxHp: 100 + b.vigor,
    staff: 22 + b.staff,
    word: 34 + b.word,
    speed: 6.2 * (1 + b.haste / 100) * cordBurden(cords),
    recollect: 18 + b.solace,
  };
}

const NO_NIGHT = { active: false, struckRecent: 0, forcingT: 0, calmT: 0, thinT: 0, t: 0, waveT: 0, saidT: 0, wave: 0, falls: 0 };
/** How long the first watch of the night lasts. Until it is over the doorway home does not show. */
export const WATCH_SECONDS = 180;
/** How long dusk lasts in the first three dwellings. */
export const DUSK_SECONDS = 60;
/** The second night: how long he can still struggle, and when each thing is taken (seconds of struggle left). */
export const NIGHT2_FIGHT = 300;
export const TAKEN = { word: 240, staff: 170, step: 100, feet: 30 };
/** How long he must stand still, not fighting, for the struggle to end. */
export const TRUST_SECONDS = 5;
/** How long the dark stays each time it comes back. */
export const DARK_SECONDS = 60;
/** How long he sees the castle as it is. */
export const GLIMPSE_SECONDS = 9;
/** The dwellings that may give a glimpse. The fourth has its quiet, and the sixth its two lights. */
const GLIMPSES = [1, 2, 3, 5];
/** How long he is in the seventh dwelling before the bell rings. */
export const SEVENTH_SECONDS = 45;
/** How long he is caught up for. */
export const RAPTURE_SECONDS = 18;

export function newGame(seed: number): Game {
  const rng = makeRng(seed);
  const carmel = carmelLevel();
  const dwelling = generateDwelling(makeRng(rng.int(1e9)));
  const cell = carmel.spots.cell;
  return {
    rng, time: 0, ended: false, deaths: 0, nextId: 1,
    zone: 'carmel', level: carmel, carmel, dwelling,
    player: {
      x: cell.x, z: cell.z + 1.2, face: 0, hp: 100, spirit: 60,
      swingT: 0, swingCd: 0, wordCd: 0, hurtT: 0, moving: false, recollecting: false, praying: false, tending: 0,
      combo: 0, comboT: 0, dodgeT: 0, dodgeX: 0, dodgeZ: 0, dodgeCd: 0, guardT: 0, sweepT: 0, sweepCd: 0, nameT: 0, nameCd: 0, doubtT: 0,
    },
    relics: [], enemies: [], bolts: [], drops: [],
    seenRooms: new Set([0]), kills: { staff: 0, word: 0 },
    brother: { needs: false, needT: 45, waitT: 0, tended: 0, neglected: 0 },
    night: { ...NO_NIGHT },
    finds: [], stands: [], sideSeen: new Set(), found: new Set(), shelf: 0, flame: null,
    dusk: { t: 0, waveT: 0, wave: 0, done: false },
    guide: newGuide(), guidePos: null,
    vision: { seen: false, active: 0, prayTimes: [], hunting: false },
    home: { carryingWater: false, garden: 0, rested: 0 },
    cleared: 0, depth: 1,
    second: { reachedGate: false, prayedAfter: false, bellT: 12 },
    works: 0, countGiven: false, servedUnseen: false, openT: 0,
    quiet: { nextT: 40, activeT: 0, came: false, strainT: 0 },
    fifth: { served: 0 },
    built: 0, dest: 0, returning: false, places: Array(LAST_DWELLING + 1).fill(0),
    glimpse: { fates: Array(LAST_DWELLING + 1).fill(0), nextT: 1e9, t: 0 },
    seventh: { t: 0, worked: false, prayed: false },
    rapture: { done: false, nextT: 45, t: 0 },
    sixth: { seen: 0, nextT: 30, activeT: 0, spot: null, seekT: 0 },
    night2: { active: false, t: 0, fightT: 0, falls: 0, trustT: 0 },
    dark: { nextT: 200, t: 0 },
    reading: { next: 0, read: 0, active: 0, film: null },
    filmT: 0,
    help: { cd: 30, activeT: 0 },
    gateWarnT: 0, prompt: '', events: [],
  };
}

const dist = (ax: number, az: number, bx: number, bz: number) => Math.hypot(ax - bx, az - bz);
const near = (g: Game, s: Spot, r: number) => dist(g.player.x, g.player.z, s.x, s.z) < r;

function moveBody(lv: Level, b: { x: number; z: number }, dx: number, dz: number, radius: number) {
  if (canStand(lv, b.x + dx, b.z, radius)) b.x += dx;
  if (canStand(lv, b.x, b.z + dz, radius)) b.z += dz;
}

/** A glimpse and a quiet belong to the place they came in, and hold its creatures still. Neither goes with him. */
function endLights(g: Game) {
  g.glimpse.t = 0;
  g.quiet.activeT = 0;
}

function travel(g: Game, zone: 'carmel' | 'dwelling', at: Spot) {
  g.zone = zone;
  g.level = zone === 'carmel' ? g.carmel : g.dwelling;
  g.player.x = at.x; g.player.z = at.z;
  g.player.praying = false; g.player.tending = 0;
  g.bolts = []; g.guidePos = null;
  endLights(g);
  if (zone === 'carmel') { g.enemies = []; g.drops = []; }
  g.events.push({ type: 'zone' });
}

/** Goes out to the dwelling ahead or, if `to` names one already passed, back to that one. */
function newDwelling(g: Game, to = 0) {
  g.returning = to > 0 && to <= g.cleared;
  g.depth = g.returning ? to : Math.min(LAST_DWELLING, g.cleared + 1);
  g.dest = 0;
  g.quiet = { nextT: g.rng.range(30, 60), activeT: 0, came: false, strainT: 0 };
  // What has already been shown stays shown: coming back does not bring the lights again.
  g.sixth = { seen: g.sixth.seen, nextT: g.rng.range(20, 50), activeT: 0, spot: null, seekT: 0 };
  g.rapture = { done: g.rapture.done, nextT: g.rng.range(30, 75), t: 0 };
  // While its gate waits, the second dwelling is the same place each time: the friar has to come back to it.
  // It may have to be built again, after a visit to another dwelling or a reload.
  const waiting = g.depth === 2 && g.second.reachedGate && !g.returning;
  const standing = waiting && g.built === 2;
  if (g.returning) {
    // A save from before there was any going back has no place to return to: one is made now, and kept.
    g.places[g.depth] ||= 1 + g.rng.int(1e9 - 1);
    g.dwelling = generateDwelling(makeRng(g.places[g.depth]), g.depth);
    openSealed(g.dwelling);
  } else if (!standing) {
    if (!waiting || !g.places[g.depth]) g.places[g.depth] = 1 + g.rng.int(1e9 - 1);
    g.dwelling = generateDwelling(makeRng(g.places[g.depth]), g.depth);
  }
  if (GLIMPSES.includes(g.depth) && g.glimpse.fates[g.depth] === 0) g.glimpse.fates[g.depth] = g.rng.chance(0.5) ? 1 : 2;
  g.glimpse.t = 0; g.glimpse.nextT = g.rng.range(15, 40);
  g.seenRooms = new Set([0]);
  g.enemies = []; g.drops = [];
  g.built = g.depth;
  if (!standing) { furnish(g); g.dusk = { t: 0, waveT: 0, wave: 0, done: g.returning || waiting }; }
}

/** Puts this dwelling's finds in its side rooms, and an unlit candle stand in every room off the first and last. */
function furnish(g: Game) {
  const lv = g.dwelling;
  g.finds = []; g.stands = []; g.sideSeen = new Set();
  const firsts: Spot[] = [], seconds: Spot[] = [];
  for (const r of lv.sides) {
    const c = roomCentre(r);
    firsts.push({ x: c.x - CELL, z: c.z - CELL * 0.8 });
    seconds.push({ x: c.x + CELL, z: c.z + CELL * 0.8 });
    g.stands.push({ x: c.x, z: c.z, lit: false });
  }
  for (let i = 1; i < lv.rooms.length - 1; i++) {
    const c = roomCentre(lv.rooms[i]);
    g.stands.push({ x: c.x + CELL * 0.6, z: c.z, lit: false });
  }
  // A leaf once taken up is gone from the ruins. What is cut in stone stays.
  const left = FINDS.filter((f) => f.depth === g.depth && !(f.kind === 'leaf' && g.found.has(f.id)));
  const items = left.filter((f) => !f.again);
  if (g.returning && lv.sealed) {
    const c = roomCentre(lv.sealed.room);
    left.filter((f) => f.again).forEach((f, i) => g.finds.push({ id: f.id, x: c.x + (i ? 1 : -1) * CELL * 0.6, z: c.z - CELL * 0.3 }));
  }
  if (g.depth === 6) { for (const s of firsts) g.finds.push({ id: 'niche', ...s }); return; }
  const slots = [...firsts, ...seconds];
  items.slice(0, slots.length).forEach((f, i) => g.finds.push({ id: f.id, ...slots[i] }));
}

export function spawnEnemy(g: Game, kind: EnemyKind, x: number, z: number): Enemy {
  const base = ENEMY[kind];
  const cords = countCords(g.relics);
  // The toad is avarice: it grows with what the friar is carrying.
  const greed = kind === 'toad' ? 1 + 0.35 * cords : 1;
  // Pride feeds on the count of good works.
  const fed = kind === 'pride' ? Math.min(3, 1 + 0.12 * g.works) : 1;
  // Further in, the vermin are a little tougher. Mostly they are subtler, not bigger.
  const deep = kind === 'shade' || kind === 'pride' ? 0 : Math.max(0, g.depth - 1);
  const e: Enemy = {
    id: g.nextId++, kind, x, z, hp: base.hp * greed * (1 + 0.12 * deep),
    dmg: base.dmg * (kind === 'toad' ? 1 + 0.2 * cords : 1) * (1 + 0.1 * deep),
    speed: base.speed, scale: base.scale * fed * (kind === 'toad' ? Math.min(2.2, 1 + 0.15 * cords) : 1),
    cd: 0.6, hitT: 0, windT: 0, stunT: 0, kx: 0, kz: 0, dashT: 0, ax: 0, az: 0,
  };
  g.enemies.push(e);
  return e;
}

function ringSpot(g: Game, lo: number, hi: number): Spot {
  const p = g.player;
  for (let i = 0; i < 30; i++) {
    const a = g.rng.range(0, Math.PI * 2), r = g.rng.range(lo, hi);
    const x = p.x + Math.sin(a) * r, z = p.z + Math.cos(a) * r;
    if (canStand(g.level, x, z, 0.5)) return { x, z };
  }
  return { x: p.x, z: p.z };
}

function spawnPack(g: Game, roomIndex: number) {
  if (g.depth === 5) return; // nothing gets into the fifth dwelling
  const room = g.dwelling.rooms[roomIndex];
  const cords = countCords(g.relics);
  const total = g.kills.staff + g.kills.word;
  // The glutton comes when the friar keeps repeating whatever pays best.
  const skew = total >= 8 ? Math.max(g.kills.staff, g.kills.word) / total : 0;
  const kinds: EnemyKind[] = [];
  // From the fourth dwelling the reptiles seldom get in; in the fifth there are none.
  const vipers = g.depth === 5 ? 0 : g.depth >= 4 ? 2 + g.rng.int(2) : 4 + roomIndex + (g.depth - 1) * 2 + g.rng.int(3);
  for (let i = 0; i < (g.returning ? Math.ceil(Math.min(vipers, 12) / 2) : Math.min(vipers, 12)); i++) kinds.push('viper');
  for (let i = 0; i < Math.min(cords, 3) && !g.returning; i++) kinds.push('toad');
  if (skew > 0.85 && g.depth <= 3 && !g.returning) kinds.push('glutton', 'glutton');
  for (const kind of kinds) {
    let x = 0, z = 0;
    for (let tries = 0; tries < 20; tries++) {
      x = (room.x + 0.5 + g.rng.next() * (room.w - 1)) * CELL;
      z = (room.y + 0.5 + g.rng.next() * (room.h - 1)) * CELL;
      if (dist(x, z, g.player.x, g.player.z) > 5) break;
    }
    spawnEnemy(g, kind, x, z);
  }
}

/** Throws a creature back from the friar and leaves it dazed. Shades and pride are not moved by force. */
function shove(g: Game, e: Enemy, force: number, stun: number) {
  if (e.kind === 'shade' || e.kind === 'pride') return;
  const dx = e.x - g.player.x, dz = e.z - g.player.z, d = Math.hypot(dx, dz) || 1;
  e.kx = (dx / d) * force / e.scale; e.kz = (dz / d) * force / e.scale;
  e.stunT = Math.max(e.stunT, stun);
  e.windT = 0; e.dashT = 0;
}

export function strike(g: Game, e: Enemy, amount: number, how: 'staff' | 'word') {
  // Late in the second night nothing he does lands on anything.
  if (g.night2.active && g.night2.fightT <= TAKEN.staff) { g.events.push({ type: 'hit', x: e.x, z: e.z, amount: 0, killed: false }); return; }
  e.hitT = 0.15;
  if (how === 'staff' && g.player.doubtT > 0) amount *= 0.7;
  if (e.kind === 'viper') e.windT = 0; // a small thing struck loses its blow; the heavy ones do not
  if (e.kind === 'shade') {
    // Pushing harder does not help: a shade struck comes back, with others.
    g.night.struckRecent++;
    g.night.calmT = 0;
    // The flame will not be followed by someone still arguing.
    if (g.flame && !g.flame.arrived && g.flame.hideT <= 0) { g.flame.hideT = 6; g.events.push({ type: 'flameHid' }); }
    // And a dark that is argued with stays longer.
    if (g.dark.t > 0) g.dark.t = Math.min(120, g.dark.t + 8);
    Object.assign(e, ringSpot(g, 7, 10));
    const shades = g.enemies.filter((o) => o.kind === 'shade').length;
    for (let i = 0; i < 2 && shades + i < MAX_SHADES; i++) {
      const s = ringSpot(g, 7, 10);
      spawnEnemy(g, 'shade', s.x, s.z);
    }
    g.events.push({ type: 'hit', x: e.x, z: e.z, amount: 0, killed: false });
    return;
  }
  if (e.kind === 'pride' && !(g.countGiven && g.servedUnseen)) {
    // While the friar keeps a count, every blow only feeds it.
    e.scale = Math.min(4.2, e.scale + 0.04);
    g.events.push({ type: 'hit', x: e.x, z: e.z, amount: 0, killed: false });
    return;
  }
  e.hp -= amount;
  const killed = e.hp <= 0;
  g.events.push({ type: 'hit', x: e.x, z: e.z, amount: Math.round(amount), killed });
  if (!killed) return;
  g.kills[how]++;
  if (g.returning) return; // nothing is to be had by going back to fight
  countWork(g);
  const relic = rollDrop(g.rng, { night: g.night.active, id: g.nextId++, depth: g.depth });
  if (relic) {
    addDrop(g, relic, e.x, e.z);
    g.events.push({ type: 'drop' });
  }
}

/** In the third dwelling the game counts good works, until the count is given away. */
function countWork(g: Game, service = false) {
  // Only an act of service, with the count already gone, weakens pride. A kill never does.
  if (service && g.cleared === 2 && g.countGiven && !g.night.active) g.servedUnseen = true;
  if (g.cleared !== 2 || g.countGiven || g.night.active) return;
  g.works++;
  g.events.push({ type: 'work' });
}

/** The seventh dwelling is the same house. The game ends at the first ordinary act of service. */
function ordinaryWork(g: Game) {
  if (g.cleared !== 6 || g.ended) return;
  g.seventh.worked = true;
  together(g);
}

/** "Marta y María han de andar juntas" (Moradas VII.4): one piece of work and one time of prayer, in either order. */
function together(g: Game) {
  if (g.cleared !== 6 || g.ended || !g.seventh.worked || !g.seventh.prayed || g.player.praying) return;
  g.cleared = 7; g.ended = true;
  g.events.push({ type: 'finished' });
}

function beginSecondNight(g: Game) {
  g.night2 = { active: true, t: 0, fightT: NIGHT2_FIGHT, falls: 0, trustT: 0 };
  g.dark.t = 0;
  g.enemies = []; g.drops = []; g.bolts = []; g.guidePos = null;
  g.guide.active = null; // no one else speaks into this night
  g.events.push({ type: 'night2' });
}

/** Every relic that reaches the ground goes through here, so the ground never holds more than can be drawn. */
function addDrop(g: Game, relic: Relic, x: number, z: number) {
  g.drops.push({ relic, x, z });
  if (g.drops.length > MAX_DROPS) g.drops.shift();
}

function hurtPlayer(g: Game, amount: number) {
  const p = g.player;
  p.hp -= amount; p.hurtT = 0.3; p.praying = false;
  g.events.push({ type: 'hurt', amount: Math.round(amount) });
  // Once his feet are taken in the second night he is not allowed even to fall.
  // Nor after he has fallen three times: the night is not a wall to beat one's head on.
  if (g.night2.active && (g.night2.fightT <= TAKEN.feet || g.night2.falls >= 3)) { p.hp = Math.max(1, p.hp); return; }
  if (p.hp > 0) return;
  // To fall in the ruins in either night is no way out. He comes to where the night began, and it begins again.
  if (g.zone === 'dwelling' && (g.night.active || g.night2.active)) {
    g.deaths++;
    const start = g.dwelling.spots.narrowGate;
    p.x = start.x; p.z = start.z; p.hp = stats(g).maxHp * 0.6; p.spirit = 20; p.doubtT = 0;
    g.enemies = []; g.bolts = []; g.flame = null;
    if (g.night2.active) g.night2.falls++;
    else {
      // Each fall leaves a little less of the watch to get through.
      const falls = g.night.falls + 1;
      g.night = { ...NO_NIGHT, active: true, waveT: 4, falls, t: Math.min(120, falls * 40) };
      for (let i = 0; i < 6; i++) { const s = ringSpot(g, 7, 10); spawnEnemy(g, 'shade', s.x, s.z); }
    }
    g.events.push({ type: 'fall' });
    return;
  }
  g.deaths++;
  g.events.push({ type: 'death' });
  if (!g.night.active) newDwelling(g);
  travel(g, 'carmel', { x: g.carmel.spots.cell.x, z: g.carmel.spots.cell.z + 1.2 });
  p.hp = stats(g).maxHp; p.spirit = 50;
}

function turned(g: Game) {
  const ev = guideTurned(g.guide);
  if (ev) { placeGuide(g); g.events.push({ type: 'guide', what: ev }); }
}

function placeGuide(g: Game) {
  const p = g.player;
  const target = g.zone === 'carmel' ? g.carmel.spots.store : g.dwelling.spots.wayBack;
  let dx = target.x - p.x, dz = target.z - p.z;
  const len = Math.hypot(dx, dz);
  if (len < 4) { dx = Math.sin(p.face); dz = Math.cos(p.face); } else { dx /= len; dz /= len; }
  const pos = { x: p.x, z: p.z };
  for (let s = 0; s < 12 && canStand(g.level, pos.x + dx * 0.5, pos.z + dz * 0.5, 0.5); s++) {
    pos.x += dx * 0.5; pos.z += dz * 0.5;
  }
  g.guidePos = pos;
}

function beginNight(g: Game) {
  g.night = { ...NO_NIGHT, active: true, waveT: 4 };
  g.dusk.t = 0; g.flame = null; g.dark.t = 0;
  endLights(g);
  g.enemies = []; g.drops = []; g.bolts = [];
  for (let i = 0; i < 6; i++) { const s = ringSpot(g, 7, 10); spawnEnemy(g, 'shade', s.x, s.z); }
  g.brother.needs = true;
  g.events.push({ type: 'night' });
}

/** Opens the lectern's next reading. */
function startReading(g: Game) {
  const open = openReadings(g);
  g.reading.film = open[g.reading.next % open.length].id;
  g.reading.active = FILM_SECONDS;
  g.reading.next = (g.reading.next + 1) % open.length;
  g.reading.read = Math.min(open.length, g.reading.read + 1);
  g.filmT = 0;
  g.events.push({ type: 'read' });
}

function beginPrayer(g: Game) {
  if (g.cleared === 6) g.seventh.prayed = true;
  const v = g.vision;
  g.player.praying = true;
  // Praying after the gate refused him is doing what he was told.
  if (g.second.reachedGate && !g.second.prayedAfter) { g.second.prayedAfter = true; turned(g); }
  g.events.push({ type: 'pray' });
  v.prayTimes = v.prayTimes.filter((t) => g.time - t < 120);
  v.prayTimes.push(g.time);
  // Whoever goes looking for it stops finding it.
  if (v.prayTimes.length >= 4) v.hunting = true;
  if (!v.seen && !v.hunting && !g.night.active && g.time > 90 && g.rng.chance(0.2)) {
    v.seen = true; v.active = FILM_SECONDS;
    g.events.push({ type: 'vision' });
  }
}

function stepBrother(g: Game, dt: number) {
  const b = g.brother;
  if (g.night.active || g.night2.active) return;
  if (!b.needs) {
    b.needT -= dt;
    if (b.needT <= 0) { b.needs = true; b.waitT = 0; g.events.push({ type: 'bell' }); }
  } else {
    b.waitT += dt;
    if (b.waitT > 150) { b.neglected++; b.needs = false; b.needT = 80; }
  }
}

function interactions(g: Game, inp: Input, dt: number) {
  const p = g.player, st = stats(g);
  let tending = false;
  // Some acts take time: hold the key until it is done.
  const hold = (seconds: number) => {
    if (!inp.interactHeld) return false;
    tending = true;
    p.tending += dt;
    if (p.tending < seconds) return false;
    p.tending = 0;
    return true;
  };

  const atLectern = g.zone === 'carmel' && near(g, g.carmel.spots.lectern, 2.3);
  const choosing = g.zone === 'carmel' && near(g, g.carmel.spots.gate, 2.6) && g.cleared >= 1 && g.cleared < 6 && !g.night.active;
  if (inp.layDown && g.relics.length && !atLectern && !choosing) {
    const relic = g.relics.pop()!;
    addDrop(g, relic, p.x - Math.sin(p.face), p.z - Math.cos(p.face));
    g.events.push({ type: 'laydown' });
    if (g.relics.length === 0) turned(g);
  }

  if (g.zone === 'carmel') {
    const s = g.carmel.spots;
    if (near(g, s.store, 2.6)) {
      const count = !g.relics.length && g.works > 0 && !g.countGiven;
      g.prompt = g.relics.length ? 'Press E to give everything to the common store'
        : count ? 'Press E to give your count of good works to the common store'
        : 'The common store. Nothing here belongs to one friar.';
      if (inp.interact && g.relics.length) { g.relics = []; g.events.push({ type: 'laydown' }); turned(g); }
      else if (inp.interact && count) { g.works = 0; g.countGiven = true; g.events.push({ type: 'countGiven' }); turned(g); }
    } else if (near(g, s.brother, 2.8)) {
      if (g.brother.needs) {
        g.prompt = 'Hold E to sit with your brother';
        if (hold(TEND_SECONDS)) {
          g.brother.tended++; g.brother.needs = false; g.brother.needT = 80;
          g.events.push({ type: 'tend' });
          countWork(g, true);
          ordinaryWork(g);
          turned(g);
          if (g.night.active) {
            // The night ends. He did nothing to end it.
            g.night = { ...NO_NIGHT }; g.enemies = []; g.flame = null;
            g.cleared = 3;
            g.events.push({ type: 'dawn' });
          }
        }
      } else {
        g.prompt = 'Your brother is sleeping.';
      }
    } else if (near(g, s.oratory, 2.4)) {
      g.prompt = p.praying ? 'You kneel in the oratory.' : 'Press E to kneel and pray';
      if (inp.interact && !p.praying) beginPrayer(g);
    } else if (g.cleared === 4 && near(g, s.bench, 2.6)) {
      // The fifth dwelling's work is here. No count is kept and no thanks is given.
      const ask = ASKS[g.fifth.served % ASKS.length];
      if (g.fifth.served >= ASKS.length) g.prompt = 'Your brother has nothing to ask just now.';
      else if (ask.need === 'water') {
        g.prompt = g.home.carryingWater ? 'Press E to give him the water' : `Your brother on the bench. ${ask.ask}`;
        if (inp.interact && g.home.carryingWater) { g.home.carryingWater = false; g.fifth.served++; g.events.push({ type: 'served' }); turned(g); }
      } else {
        g.prompt = `Your brother on the bench. ${ask.ask} Hold E to stay.`;
        if (hold(6)) { g.fifth.served++; g.events.push({ type: 'served' }); turned(g); }
      }
    } else if (near(g, s.lectern, 2.3)) {
      // Study: one reading opens with each dwelling, and any of them can be read again.
      const open = openReadings(g);
      const pick = open[g.reading.next % open.length];
      const kept = FINDS.filter((f) => g.found.has(f.id));
      if (g.night.active) g.prompt = 'The lectern. It is too dark to read.';
      else if (g.cleared >= 6 && !g.found.has('sister6')) {
        // After the second night there is one more leaf, and it was here all along.
        g.prompt = 'A folded leaf lies in the book. Press E to take it up';
        if (inp.interact) { g.found.add('sister6'); g.events.push({ type: 'find', id: 'sister6' }); }
      } else {
        const fresh = g.reading.read < open.length ? ' (new)' : '';
        g.prompt = `Press E to read: ${pick.title}${fresh}${kept.length ? ' · X: what was brought home' : ''}`;
        if (inp.layDown && kept.length) {
          g.shelf = (g.shelf + 1) % kept.length;
          g.events.push({ type: 'find', id: kept[g.shelf].id });
        } else if (inp.interact) {
          startReading(g);
        }
      }
    } else if (near(g, s.well, 2.4)) {
      // Work: Teresa's first water, drawn by hand, "which is very laborious".
      if (g.home.carryingWater) g.prompt = 'You are carrying water. The garden is by the tree.';
      else {
        // After the night the water stands at the rim: Teresa's second fountain.
        const risen = g.cleared >= 3;
        g.prompt = risen ? 'The water has risen to the rim. Hold E to fill the jar' : 'Hold E to draw water from the well';
        if (hold(risen ? 0.4 : 2)) { g.home.carryingWater = true; g.events.push({ type: 'draw' }); }
      }
    } else if (near(g, s.tree, 2.6)) {
      if (g.home.carryingWater) {
        g.prompt = 'Press E to water the garden';
        if (inp.interact) { g.home.carryingWater = false; g.home.garden++; g.events.push({ type: 'water' }); countWork(g, true); ordinaryWork(g); }
      } else g.prompt = 'The garden is dry. The well is close by.';
    } else if (near(g, s.cell, 2.2)) {
      // Rest: the body is cared for, not despised. In the night, sleep will not come.
      if (g.night.active) g.prompt = 'Your cell. You cannot sleep.';
      else if (p.hp >= st.maxHp) g.prompt = 'Your cell.';
      else {
        g.prompt = 'Hold E to rest a while';
        if (hold(2.5)) { p.hp = st.maxHp; g.home.rested++; g.events.push({ type: 'rest' }); }
      }
    } else if (near(g, s.gate, 2.6) && g.cleared >= 6) {
      g.prompt = 'The gate stands open. The work today is here.';
    } else if (near(g, s.gate, 2.6)) {
      if (choosing && inp.layDown) g.dest = (g.dest + 1) % (g.cleared + 1);
      else if (!choosing) g.dest = 0;
      g.prompt = choosing ? GATE_LEADS[g.dest] : 'Press E to go out to the ruins';
      if (inp.interact) {
        if (!g.night.active) newDwelling(g, g.dest);
        travel(g, 'dwelling', g.dwelling.spots.wayBack);
      }
    }
  } else {
    const s = g.dwelling.spots;
    const drop = g.drops.find((d) => dist(d.x, d.z, p.x, p.z) < 1.8);
    const cordWord = (n: number) => (n === 1 ? '1 cord' : `${n} cords`);
    const here = g.finds.find((f) => dist(f.x, f.z, p.x, p.z) < 2);
    const stand = g.stands.find((c) => !c.lit && dist(c.x, c.z, p.x, p.z) < 1.8);
    const dark = g.night.active || g.night2.active;
    if (g.night2.active) {
      // Nothing here answers him now.
    } else if (drop) {
      g.prompt = `Press E to take up ${drop.relic.name} (${drop.relic.affixes.map((a) => a.label).join(', ')}; ${cordWord(drop.relic.cords)})`;
      if (inp.interact) {
        if (g.relics.length >= MAX_RELICS) g.events.push({ type: 'full' });
        else {
          g.drops.splice(g.drops.indexOf(drop), 1);
          g.relics.push(drop.relic);
          g.events.push({ type: 'pickup', relic: drop.relic });
        }
      }
    } else if (here) {
      const f = FIND_BY_ID.get(here.id)!;
      if (f.kind === 'niche') g.prompt = 'A niche. There is nothing in it.';
      else if (dark) g.prompt = 'It is too dark to read.';
      else {
        g.prompt = f.kind === 'leaf' ? 'Press E to take up the leaf' : f.kind === 'emblem' ? 'Press E to look closer' : 'Press E to read what is cut in the stone';
        if (inp.interact) {
          g.found.add(f.id);
          if (f.kind === 'leaf') g.finds.splice(g.finds.indexOf(here), 1);
          g.events.push({ type: 'find', id: f.id });
        }
      }
    } else if (stand) {
      g.prompt = dark ? 'The wick will not take.' : 'Press E to light the candle';
      if (inp.interact && !dark) { stand.lit = true; g.events.push({ type: 'candle' }); }
    } else if (g.dwelling.mirrors.some((m) => dist(m.x + m.dx, m.z + m.dz, p.x, p.z) < 1.7)) {
      // "un espejo claro" (Vida 40.5). It shows what it shows, and nothing comes of looking.
      if (dark || g.dark.t > 0 || g.dusk.t > 0) g.prompt = 'It is too dark to see into the mirror.';
      else {
        g.prompt = g.depth <= 2 ? 'A mirror. A mist lies over it. Press E to look' : 'A clear mirror, and you are not in it. Press E to look';
        if (inp.interact) g.events.push({ type: 'mirror' });
      }
    } else if (near(g, s.narrowGate, 3.2) && !g.night.active && g.returning) {
      g.prompt = 'You have already been through this gate. The lit doorway leads home.';
    } else if (!g.returning && g.dwelling.sealed && near(g, g.dwelling.sealed.door, 2.4) && !dark) {
      g.prompt = 'An arch, walled up. Nothing opens it from here.';
    } else if (near(g, s.narrowGate, 3.2) && !g.night.active) {
      if (g.dusk.t > 0) {
        g.prompt = 'The gate cannot be found in the dark. Hold out until the bell.';
      } else if (st.cords > 0) {
        g.prompt = `The narrow gate stays shut while you carry ${cordWord(st.cords)}. Press X to lay one relic down.`;
        if (g.gateWarnT <= 0) { g.gateWarnT = 10; g.events.push({ type: 'gateShut' }); }
      } else if (g.depth === 2 && !g.second.prayedAfter) {
        g.second.reachedGate = true;
        g.prompt = 'The gate does not move. The bell of the Carmel is ringing. Go home, pray, and come back.';
        if (g.gateWarnT <= 0) { g.gateWarnT = 10; g.events.push({ type: 'gateWaits' }); }
      } else if (g.depth === 4 && !g.quiet.came) {
        g.prompt = 'The gate is shut. There is nothing here for you to do.';
      } else if (g.depth === 5 && g.fifth.served < ASKS.length) {
        g.prompt = 'The gate is shut. A brother at home is waiting for you.';
      } else if (g.depth >= 5 && g.openT > 0) {
        g.prompt = 'The gate is shut. It will open in its own time.';
      } else if (g.enemies.some((e) => e.kind === 'pride')) {
        g.prompt = g.countGiven && g.servedUnseen ? 'Something stands in the gate.' : 'Something stands in the gate. It grows when you strike it.';
      } else {
        g.prompt = 'Press E to go through the narrow gate';
        if (inp.interact) {
          if (g.depth === 3) beginNight(g);
          else if (g.depth >= LAST_DWELLING) beginSecondNight(g);
          else {
            g.cleared = g.depth;
            g.openT = g.rng.range(40, 80);
            g.second = { reachedGate: false, prayedAfter: false, bellT: 12 };
            g.events.push({ type: 'cleared' });
            travel(g, 'carmel', { x: g.carmel.spots.gate.x, z: g.carmel.spots.gate.z + CELL });
          }
        }
      }
    } else if (near(g, s.wayBack, 2.6) && g.night.active && (g.night.t < WATCH_SECONDS || (g.flame !== null && !g.flame.arrived))) {
      g.prompt = 'The doorway home is dark.';
    } else if (near(g, s.wayBack, 2.6)) {
      g.prompt = 'Press E to return to the Carmel';
      if (inp.interact) travel(g, 'carmel', { x: g.carmel.spots.gate.x, z: g.carmel.spots.gate.z + CELL });
    }
  }
  if (!tending) p.tending = 0;
}

function currentFaults(g: Game): Fault[] {
  const st = stats(g), f: Fault[] = [];
  const atGate = g.zone === 'dwelling' && !g.night.active && !g.returning && near(g, g.dwelling.spots.narrowGate, 3.2);
  if (g.night.active && g.night.struckRecent >= 3) f.push('striking');
  if (g.night.active && g.night.forcingT > 3) f.push('forcing');
  if (st.cords >= 3 || (atGate && st.cords > 0)) f.push('cords');
  if (st.favours >= 2) f.push('favours');
  if (!g.night.active && g.brother.needs && g.brother.waitT > 60) f.push('neglect');
  if (atGate && g.depth === 2 && st.cords === 0 && !g.second.prayedAfter) f.push('faint');
  if (g.cleared === 2 && !g.countGiven && g.works >= 3) f.push('counting');
  if (g.depth === 4 && !g.returning && g.zone === 'dwelling' && !g.quiet.came && g.quiet.strainT > 3) f.push('straining');
  if (atGate && g.depth === 5 && g.fifth.served < ASKS.length) f.push('avoiding');
  if (g.depth === 6 && g.zone === 'dwelling' && g.sixth.seekT > 3) f.push('seeking');
  return f;
}

export function step(g: Game, inp: Input, dt: number): void {
  if (g.ended) return;
  g.time += dt;
  g.prompt = '';
  // While a film plays the world stands still. After a moment E leaves it, however long it
  // is, and at the lectern X goes on to the next reading.
  for (const film of [g.vision, g.sixth, g.reading] as { active?: number; activeT?: number }[]) {
    const left = film.active ?? film.activeT ?? 0;
    if (left <= 0) continue;
    g.filmT += dt;
    const may = g.filmT > FILM_LEAST;
    if (may && inp.layDown && !inp.interact && film === g.reading && openReadings(g).length > 1) { startReading(g); return; }
    const next = inp.interact && may ? 0 : left - dt;
    if (film.active !== undefined) film.active = next; else film.activeT = next;
    if (next <= 0) g.filmT = 0;
    return;
  }
  g.filmT = 0;
  // While he is caught up the world stands still and nothing he presses is heard:
  // "manda el Esposo cerrar las puertas de las Moradas" (Moradas VI.4).
  if (g.rapture.t > 0) {
    g.rapture.t = Math.max(0, g.rapture.t - dt);
    g.player.moving = false; g.player.recollecting = false;
    if (g.rapture.t === 0) g.events.push({ type: 'raptureEnd' });
    return;
  }
  // In the seventh dwelling he can only walk, and not fast. Nothing comes in and
  // nothing is asked. Then the bell rings, and he is at home with work to do:
  // "de esto sirve este matrimonio espiritual: de que nazcan siempre obras" (VII.4).
  if (g.seventh.t > 0) {
    const p = g.player, len = Math.hypot(inp.moveX, inp.moveZ);
    p.recollecting = false;
    p.moving = len > 0.1;
    if (p.moving) {
      const k = (3 * dt) / Math.max(1, len);
      moveBody(g.level, p, inp.moveX * k, inp.moveZ * k, 0.45);
      p.face = Math.atan2(inp.moveX, inp.moveZ);
    }
    g.seventh.t = Math.max(0, g.seventh.t - dt);
    if (g.seventh.t === 0) {
      const o = g.carmel.spots.oratory;
      travel(g, 'carmel', { x: o.x, z: o.z + 2 * CELL });
      g.events.push({ type: 'morning' });
    }
    return;
  }
  together(g);
  stepBrother(g, dt);
  if (g.night2.active && g.night2.fightT > 0) {
    // The struggle. One thing after another stops answering him.
    const was = g.night2.fightT;
    g.night2.fightT = Math.max(0, was - dt);
    for (const what of ['word', 'staff', 'step', 'feet'] as const) {
      if (was > TAKEN[what] && g.night2.fightT <= TAKEN[what]) g.events.push({ type: 'fail', what });
    }
    // The one way out: to stop fighting, be still, and trust. It can be done at any moment.
    const still = inp.recollect && Math.hypot(inp.moveX, inp.moveZ) < 0.1 && !inp.attack && !inp.word && !inp.sweep && !inp.name;
    g.night2.trustT = still ? g.night2.trustT + dt : 0;
    if (g.night2.trustT >= TRUST_SECONDS) { g.night2.fightT = 0; g.events.push({ type: 'trust' }); }
    if (g.night2.fightT <= 0) {
      g.enemies = []; g.bolts = [];
      g.events.push({ type: 'held' });
      return;
    }
    const left = g.night2.fightT;
    if (left <= TAKEN.word) g.player.spirit = 0;
    inp = { ...inp, recollect: false, layDown: false, interact: false,
      dodge: inp.dodge && left > TAKEN.step,
      moveX: left > TAKEN.feet ? inp.moveX : 0, moveZ: left > TAKEN.feet ? inp.moveZ : 0 };
  } else if (g.night2.active) {
    // Nothing the player presses does anything. It ends when it ends. Only the film of
    // the fire, which is the last of it, can be left like any other film.
    g.night2.t += dt;
    if (inp.interact && g.night2.t > NIGHT2_SECONDS - FILM_SECONDS + FILM_LEAST) g.night2.t = NIGHT2_SECONDS;
    g.player.moving = false; g.player.recollecting = false;
    if (g.night2.t >= NIGHT2_SECONDS) {
      g.night2.active = false;
      g.cleared = 6;
      g.brother.needs = true; g.brother.waitT = 0;
      g.player.hp = stats(g).maxHp;
      // He finds himself inside. He did not walk here and could not have.
      g.depth = 7;
      g.dwelling = innermostRoom();
      g.built = g.depth;
      g.finds = []; g.stands = []; g.seenRooms = new Set([0]);
      g.seventh = { t: SEVENTH_SECONDS, worked: false, prayed: false };
      travel(g, 'dwelling', g.dwelling.spots.wayBack);
      g.events.push({ type: 'seventh' });
    }
    return;
  }

  const p = g.player, st = stats(g), night = g.night;
  if (g.openT > 0 && ((g.cleared === 4 && g.fifth.served >= ASKS.length) || (g.cleared === 5 && g.zone === 'dwelling' && !g.returning))) g.openT = Math.max(0, g.openT - dt);
  p.swingCd -= dt; p.wordCd -= dt; g.gateWarnT -= dt;
  p.dodgeCd -= dt; p.sweepCd -= dt; p.comboT -= dt; p.nameCd -= dt;
  p.nameT = Math.max(0, p.nameT - dt);
  p.guardT = Math.max(0, p.guardT - dt);
  p.doubtT = Math.max(0, p.doubtT - dt);
  p.swingT = Math.max(0, p.swingT - dt);
  p.hurtT = Math.max(0, p.hurtT - dt);
  p.hp = Math.min(p.hp, st.maxHp);

  // Walking
  const len = Math.hypot(inp.moveX, inp.moveZ);
  // The side-step: a short dash that no blow can follow. It goes where he walks, or back from where he looks.
  if (inp.dodge && canDodge(g) && p.dodgeCd <= 0) {
    p.dodgeX = len > 0.1 ? inp.moveX / len : -inp.aimX;
    p.dodgeZ = len > 0.1 ? inp.moveZ / len : -inp.aimZ;
    p.dodgeT = 0.22; p.guardT = 0.32; p.dodgeCd = 0.9;
    p.swingCd = Math.min(p.swingCd, 0.05); p.swingT = 0; p.sweepT = 0; p.praying = false;
    g.events.push({ type: 'dodge' });
  }
  p.moving = len > 0.1 || p.dodgeT > 0;
  if (p.dodgeT > 0) {
    // What he carries still weighs on him: st.speed already has the cords in it.
    p.dodgeT -= dt;
    moveBody(g.level, p, p.dodgeX * st.speed * 2.6 * dt, p.dodgeZ * st.speed * 2.6 * dt, 0.45);
  } else if (p.moving) {
    p.praying = false;
    const mx = inp.moveX / len, mz = inp.moveZ / len;
    const pace = st.speed * (p.sweepT > 0 ? 0.25 : 1) * (p.doubtT > 0 ? 0.8 : 1);
    moveBody(g.level, p, mx * pace * dt, mz * pace * dt, 0.45);
    p.face = Math.atan2(mx, mz);
  }

  // Recollection and prayer prepare; in the night they give nothing back.
  p.recollecting = inp.recollect && !p.moving && p.swingT <= 0;
  if (night.active) {
    night.forcingT = p.recollecting ? night.forcingT + dt : Math.max(0, night.forcingT - dt * 0.5);
  } else if (p.recollecting || p.praying) {
    const rate = p.praying ? 1.4 : 1;
    p.spirit = Math.min(100, p.spirit + st.recollect * rate * dt);
    p.hp = Math.min(st.maxHp, p.hp + 9 * rate * dt);
  }

  // Staff and Word
  const busy = p.recollecting || p.praying || p.dodgeT > 0 || p.sweepT > 0;
  if (inp.attack && p.swingCd <= 0 && !busy) {
    // Three blows in a run. The third is wide and heavy and throws them back.
    p.combo = p.comboT > 0 ? (p.combo % 3) + 1 : 1;
    p.comboT = 0.9;
    const last = p.combo === 3;
    p.swingT = 0.28; p.swingCd = last ? 0.7 : 0.42;
    p.face = Math.atan2(inp.aimX, inp.aimZ);
    g.events.push({ type: last ? 'finisher' : 'swing' });
    for (const e of [...g.enemies]) {
      if (dist(e.x, e.z, p.x, p.z) > (last ? 3.1 : 2.7)) continue;
      let diff = Math.atan2(e.x - p.x, e.z - p.z) - p.face;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      if (Math.abs(diff) >= (last ? 2 : 1.25)) continue;
      strike(g, e, st.staff * (last ? 1.5 : 1), 'staff');
      if (last && e.hp > 0) shove(g, e, 9, 0.5);
    }
  }
  // The sweep: he plants his feet, and then the staff goes all the way round.
  if (inp.sweep && canSweep(g) && p.sweepCd <= 0 && !busy && p.swingT <= 0) {
    p.sweepT = 0.4; p.sweepCd = 3;
    g.events.push({ type: 'windup' });
  } else if (p.sweepT > 0 && (p.sweepT -= dt) <= 0) {
    p.sweepT = 0; p.swingT = 0.28; p.combo = 0;
    g.events.push({ type: 'sweep' });
    for (const e of [...g.enemies]) {
      if (dist(e.x, e.z, p.x, p.z) > 3.4) continue;
      strike(g, e, st.staff * 1.2, 'staff');
      if (e.hp > 0) shove(g, e, 11, 1.2);
    }
  }
  if (inp.word && p.wordCd <= 0 && p.spirit >= 25 && !busy && p.sweepT <= 0) {
    p.spirit -= 25; p.wordCd = 0.6;
    p.face = Math.atan2(inp.aimX, inp.aimZ);
    g.bolts.push({ x: p.x + inp.aimX * 0.6, z: p.z + inp.aimZ * 0.6, dx: inp.aimX, dz: inp.aimZ, life: 1.4 });
    g.events.push({ type: 'word' });
  }
  // The Name: he calls aloud, and everything round him is driven back. It spends what stillness gave.
  if (inp.name && p.nameCd <= 0 && p.spirit >= NAME_COST && !busy && p.sweepT <= 0) {
    p.spirit -= NAME_COST; p.nameCd = 6; p.nameT = 0.6;
    g.events.push({ type: 'name' });
    for (const e of [...g.enemies]) {
      if (dist(e.x, e.z, p.x, p.z) > 5.5) continue;
      strike(g, e, st.word * 0.8, 'word');
      if (e.hp > 0) shove(g, e, 9, 1.6);
    }
  }
  for (const b of [...g.bolts]) {
    b.x += b.dx * 22 * dt; b.z += b.dz * 22 * dt; b.life -= dt;
    const target = g.enemies.find((e) => dist(e.x, e.z, b.x, b.z) < 1 * e.scale);
    if (target) strike(g, target, st.word, 'word');
    if (target || b.life <= 0 || !isFloor(g.level, b.x, b.z)) g.bolts.splice(g.bolts.indexOf(b), 1);
  }

  // Creatures
  // The dark coming back. No key brings it or sends it away.
  const dk = g.dark;
  if (g.cleared >= 3 && !night.active && !g.night2.active) {
    if (dk.t > 0) {
      dk.t -= dt;
      if ((night.waveT -= dt) <= 0 && g.enemies.filter((e) => e.kind === 'shade').length < 8) {
        night.waveT = 4;
        const s = ringSpot(g, 6, 9); spawnEnemy(g, 'shade', s.x, s.z);
      }
      if (dk.t <= 0) {
        dk.t = 0; dk.nextT = g.rng.range(170, 250);
        g.enemies = g.enemies.filter((e) => e.kind !== 'shade');
        g.events.push({ type: 'darkLifts' });
      }
    } else if ((dk.nextT -= dt) <= 0) {
      dk.t = DARK_SECONDS; night.waveT = 0;
      g.events.push({ type: 'darkFalls' });
    }
  }
  if (g.zone === 'dwelling' || night.active || dk.t > 0) {
    if (g.night2.active) {
      // Abandonment: they come faster than he can answer, and each one says something.
      if ((night.waveT -= dt) <= 0 && g.enemies.length < MAX_SHADES) {
        night.waveT = 1.5;
        const s = ringSpot(g, 6, 10);
        spawnEnemy(g, 'shade', s.x, s.z);
        // While the staff still answers, there is something for it to hit.
        if (g.night2.fightT > TAKEN.staff && g.enemies.filter((e) => e.kind !== 'shade').length < 10) {
          const v = ringSpot(g, 8, 12); spawnEnemy(g, g.enemies.length % 6 === 5 ? 'toad' : 'viper', v.x, v.z);
        }
      }
    } else if (night.active) {
      // Dryness. Creatures come all night and can be fought. The thoughts among them cannot.
      const before = night.t;
      night.t += dt;
      const home = g.zone === 'carmel';
      if (!home && before < WATCH_SECONDS && night.t >= WATCH_SECONDS) {
        // The watch is over. A small flame shows, and starts for home.
        g.flame = { x: p.x, z: p.z, path: pathBetween(g.dwelling, p, g.dwelling.spots.wayBack), i: 0, hideT: 0, arrived: false };
        g.events.push({ type: 'watch' });
      }
      const f = g.flame;
      if (f && !home && !f.arrived) {
        if (f.hideT > 0) f.hideT -= dt;
        else if (dist(p.x, p.z, f.x, f.z) < 7) {
          // It goes only as fast as he follows.
          let left = 4.6 * dt;
          while (left > 0 && f.i < f.path.length) {
            const w = f.path[f.i], d = dist(f.x, f.z, w.x, w.z);
            if (d <= left) { f.x = w.x; f.z = w.z; f.i++; left -= d; }
            else { f.x += ((w.x - f.x) / d) * left; f.z += ((w.z - f.z) / d) * left; left = 0; }
          }
          if (f.i >= f.path.length) { f.arrived = true; g.events.push({ type: 'flameHome' }); }
        }
      }
      const shades = g.enemies.filter((e) => e.kind === 'shade').length;
      if ((night.waveT -= dt) <= 0) {
        const watch = night.t < WATCH_SECONDS;
        night.waveT = home ? 4 : watch ? 6 : 8;
        // At home nothing with teeth gets in. The thoughts do.
        if (home) { if (shades < 9) { const s = ringSpot(g, 6, 9); spawnEnemy(g, 'shade', s.x, s.z); } }
        else {
          const beasts = g.enemies.length - shades;
          night.wave++;
          for (let i = 0; i < (watch ? 4 : 3) && beasts + i < 12; i++) { const s = ringSpot(g, 8, 12); spawnEnemy(g, 'viper', s.x, s.z); }
          if (night.wave % 3 === 0 && beasts < 12) { const s = ringSpot(g, 8, 12); spawnEnemy(g, 'toad', s.x, s.z); }
          if (shades < (watch ? 20 : 12)) { const s = ringSpot(g, 7, 10); spawnEnemy(g, 'shade', s.x, s.z); }
        }
      }
    }
    if (!night.active && !g.night2.active && g.zone === 'dwelling') {
      const room = roomIndexAt(g.dwelling, p.x, p.z);
      const last = g.dwelling.rooms.length - 1;
      if (room > 0 && !g.seenRooms.has(room)) {
        g.seenRooms.add(room);
        if (room < last) spawnPack(g, room);
        // Half way in, in the first three dwellings, the light goes for a while.
        if (room === Math.floor(last / 2) && g.depth <= 3 && !g.dusk.done) {
          g.dusk = { t: DUSK_SECONDS, waveT: 3, wave: 0, done: true };
          g.events.push({ type: 'dusk' });
        }
        if (room < last) { /* the gate room has its own keeper */ }
        else if (g.depth === 3 && !g.returning) {
          const gate = g.dwelling.spots.narrowGate;
          spawnEnemy(g, 'pride', gate.x, gate.z - 1);
        }
      }
      // Dusk: they come in waves from outside, and here fighting is the right thing to do.
      if (g.dusk.t > 0) {
        const d = g.dusk;
        d.t -= dt;
        if (d.t <= 0) { d.t = 0; g.events.push({ type: 'duskEnd' }); }
        else if ((d.waveT -= dt) <= 0 && g.enemies.length < 22) {
          d.waveT = 12; d.wave++;
          const kinds: EnemyKind[] = Array(3 + g.depth).fill('viper');
          if (g.depth >= 2 && d.wave % 2 === 0) kinds.push('toad');
          if (g.depth === 3 && d.wave === 3) kinds.push('glutton');
          for (const kind of kinds) { const s = ringSpot(g, 8, 12); spawnEnemy(g, kind, s.x, s.z); }
        }
      }
      // Off the road, in the furthest side room, the oldest thing in the dwelling has its nest.
      const side = sideIndexAt(g.dwelling, p.x, p.z);
      if (side >= 0 && !g.sideSeen.has(side)) {
        g.sideSeen.add(side);
        if (side === g.dwelling.sides.length - 1 && g.depth <= 4 && !g.returning) {
          const c = roomCentre(g.dwelling.sides[side]);
          const elder = spawnEnemy(g, g.depth === 2 ? 'toad' : g.depth === 3 ? 'glutton' : 'viper', c.x, c.z);
          elder.hp *= 3.5; elder.dmg *= 1.5; elder.scale *= 1.7;
          for (let i = 0; i < 2; i++) spawnEnemy(g, 'viper', c.x + (i ? 2 : -2), c.z + 1.5);
          g.events.push({ type: 'elder' });
        }
      }
      // A glimpse of the castle as it is. It comes at most once in a dwelling, when nothing
      // is upon him, and never while he strains for it or after he has gone hunting visions.
      const gl = g.glimpse;
      if (gl.t > 0) {
        gl.t = Math.max(0, gl.t - dt);
        if (gl.t === 0) g.events.push({ type: 'glimpseEnd' });
      } else if (gl.fates[g.depth] === 1 && !g.vision.hunting && !p.recollecting && g.dusk.t <= 0 && g.dark.t <= 0
        && !g.enemies.some((e) => dist(e.x, e.z, p.x, p.z) < 9) && (gl.nextT -= dt) <= 0) {
        gl.fates[g.depth] = 2; gl.t = GLIMPSE_SECONDS;
        g.events.push({ type: 'glimpse' });
      }
      // In the sixth dwelling a light comes twice, unasked. It changes nothing.
      if (g.depth === 6) {
        const six = g.sixth;
        if (six.activeT > 0) six.activeT -= dt;
        else if (six.seen < 2 && (six.nextT -= dt) <= 0) {
          six.seen++; six.activeT = FILM_SECONDS; six.spot = { x: p.x, z: p.z }; six.nextT = g.rng.range(40, 80);
          g.events.push({ type: 'light' });
        }
        // Going back to the place and trying to have it again is the fault.
        const back = six.spot && six.activeT <= 0 && p.recollecting && dist(p.x, p.z, six.spot.x, six.spot.z) < 6;
        six.seekT = back ? six.seekT + dt : Math.max(0, six.seekT - dt);
        // It waits while he is looking for lights, while the dark is down, and while anything is upon him.
        const r = g.rapture;
        if (!r.done && six.activeT <= 0 && six.seekT <= 0 && g.dark.t <= 0 && !g.enemies.some((e) => dist(e.x, e.z, p.x, p.z) < 7) && (r.nextT -= dt) <= 0) {
          r.done = true; r.t = RAPTURE_SECONDS;
          g.events.push({ type: 'rapture' });
        }
      }
      // In the fourth dwelling a quiet comes on its own time. Trying to bring it does nothing.
      if (g.depth === 4 && !g.returning) {
        const q = g.quiet;
        q.strainT = p.recollecting && !q.came ? q.strainT + dt : Math.max(0, q.strainT - dt);
        if (q.activeT > 0) {
          q.activeT -= dt;
          p.hp = Math.min(st.maxHp, p.hp + 25 * dt);
          p.spirit = Math.min(100, p.spirit + 25 * dt);
        } else if ((q.nextT -= dt) <= 0) {
          q.activeT = 12; q.came = true; q.nextT = g.rng.range(45, 90);
          g.enemies = g.enemies.filter((e) => dist(e.x, e.z, p.x, p.z) > 9);
          g.events.push({ type: 'quiet' });
        }
      }
      // In the second dwelling the bell of the Carmel carries into the ruins.
      if (g.depth === 2 && !g.returning) {
        g.second.bellT -= dt;
        if (g.second.bellT <= 0) { g.second.bellT = 24; g.events.push({ type: 'call' }); }
      }
    }
    // Help that nobody sent for. It looks only at how things stand, never at a key.
    // It does not win the fight for him: it gives him room, and the fight is still his.
    if (!night.active && !g.night2.active) {
      const h = g.help;
      h.cd -= dt; h.activeT = Math.max(0, h.activeT - dt);
      const close = g.enemies.filter((e) => e.kind !== 'shade' && e.kind !== 'pride' && dist(e.x, e.z, p.x, p.z) < 6).length;
      const overwhelmed = close >= 6 || (close >= 3 && p.hp < st.maxHp * 0.3);
      if (overwhelmed && h.cd <= 0 && g.rng.next() < 0.6 * dt) {
        h.cd = g.rng.range(90, 150); h.activeT = 4;
        for (const e of g.enemies) if (dist(e.x, e.z, p.x, p.z) < 9) shove(g, e, 12, 3.5);
        p.hp = Math.min(st.maxHp, p.hp + st.maxHp * 0.35);
        p.guardT = Math.max(p.guardT, 1);
        g.events.push({ type: 'help' });
      }
    }
    night.saidT = Math.max(0, night.saidT - dt);
    let attackers = g.enemies.filter((e) => e.windT > 0 || e.dashT > 0).length;
    const quick = g.depth >= 3 ? 0.85 : 1;
    const land = (amount: number) => { if (p.guardT <= 0) hurtPlayer(g, amount); };
    for (const e of g.quiet.activeT > 0 || g.glimpse.t > 0 ? [] : g.enemies) {
      e.cd -= dt; e.hitT = Math.max(0, e.hitT - dt);
      if (e.kx !== 0 || e.kz !== 0) {
        moveBody(g.level, e, e.kx * dt, e.kz * dt, 0.4);
        const k = Math.max(0, 1 - 7 * dt);
        e.kx *= k; e.kz *= k;
        if (Math.hypot(e.kx, e.kz) < 0.2) e.kx = e.kz = 0;
      }
      if (e.stunT > 0) { e.stunT -= dt; continue; }
      const dx = p.x - e.x, dz = p.z - e.z, d = Math.hypot(dx, dz) || 1;
      if (d > 20) continue;
      const a = ATTACK[e.kind];
      if (e.dashT > 0) {
        // The glutton's charge runs straight. Step aside and it is left open.
        e.dashT -= dt;
        moveBody(g.level, e, e.ax * 11 * dt, e.az * 11 * dt, 0.4);
        const hit = d < a.reach;
        if (hit) land(e.dmg);
        if (hit || e.dashT <= 0) { e.dashT = 0; e.stunT = 1; e.cd = a.rest; }
        if (g.zone !== 'dwelling') return;
        continue;
      }
      if (e.windT > 0) {
        // The warning. It stands where it is until the blow falls.
        if ((e.windT -= dt) > 0) continue;
        e.windT = 0;
        if (e.kind === 'glutton') { e.dashT = 0.55; e.ax = dx / d; e.az = dz / d; continue; }
        e.cd = a.rest;
        if (e.kind === 'toad') { e.stunT = 0.9; g.events.push({ type: 'slam' }); }
        if (d < a.reach) { land(e.dmg); if (g.zone !== 'dwelling') return; }
        continue;
      }
      const ready = e.cd <= 0 && e.hitT <= 0;
      if (ready && d < a.from && e.kind === 'shade') {
        // One thought at a time, however many are waiting. In the second night they come faster.
        if (night.saidT > 0) continue;
        night.saidT = g.night2.active ? 0.6 : 1.0;
        e.cd = a.rest;
        // By a candle he lit in the daytime, the thoughts cannot reach him.
        if (g.zone === 'dwelling' && g.stands.some((c) => c.lit && dist(c.x, c.z, p.x, p.z) < 3)) continue;
        // Nor beside his brother, at home.
        if (g.zone === 'carmel' && near(g, g.carmel.spots.brother, 3.5)) continue;
        // A thought takes the taste for prayer before it takes anything else, and it stays with him a while.
        p.spirit = Math.max(0, p.spirit - 12);
        p.doubtT = 3;
        const lines = g.night2.active || g.cleared >= 5 ? THOUGHTS_ABANDONED : THOUGHTS_DRY;
        g.events.push({ type: 'thought', x: e.x, z: e.z, text: lines[Math.floor(g.time / (g.night2.active ? 0.6 : 1.0)) % lines.length] });
        land(e.dmg * (g.night2.active ? 3 : 2));
        if (g.zone !== 'dwelling') return;
      } else if (ready && d < a.from && attackers < MAX_ATTACKERS) {
        e.windT = a.wind * quick; attackers++;
        g.events.push({ type: 'tell' });
        continue;
      }
      // One that may strike closes in. One that must wait keeps its distance and goes round.
      const closing = e.kind === 'shade' || (e.cd <= 0 && attackers < MAX_ATTACKERS);
      let vx = 0, vz = 0;
      if (closing) {
        if (d > 1.1) { vx = dx / d; vz = dz / d; }
      } else {
        const hold = e.kind === 'glutton' ? 5 : a.from + 1.3;
        const push = d > hold + 0.4 ? 1 : d < hold - 0.4 ? -0.8 : 0;
        // Further in they go for his back; in the first dwelling they just mill about.
        const tx = -dz / d, tz = dx / d;
        const side = g.depth >= 2 ? (Math.sign(tx * Math.sin(p.face) + tz * Math.cos(p.face)) || 1) * -1 : e.id % 2 ? 1 : -1;
        vx = (dx / d) * push + tx * side * 0.7; vz = (dz / d) * push + tz * side * 0.7;
      }
      for (const o of g.enemies) {
        if (o === e) continue;
        const ox = e.x - o.x, oz = e.z - o.z, od = Math.hypot(ox, oz);
        if (od > 0.001 && od < 1) { vx += (ox / od) * 0.6; vz += (oz / od) * 0.6; }
      }
      moveBody(g.level, e, vx * e.speed * dt, vz * e.speed * dt, 0.4);
    }
    g.enemies = g.enemies.filter((e) => e.kind === 'shade' || e.hp > 0);
  }

  // In the night the shades thin out only when left alone.
  if (night.active) {
    night.calmT += dt;
    night.struckRecent = Math.max(0, night.struckRecent - dt * 0.25);
    if (night.calmT > 6 && night.t >= WATCH_SECONDS && g.zone === 'dwelling') {
      night.thinT += dt;
      const shades = g.enemies.filter((e) => e.kind === 'shade');
      if (night.thinT > 2.5 && shades.length > 2) {
        night.thinT = 0;
        g.enemies.splice(g.enemies.indexOf(shades[shades.length - 1]), 1);
      }
    }
  }

  interactions(g, inp, dt);
  if (g.night2.active) return;
  if (g.zone === 'carmel') g.dusk.t = 0;

  const guideEv = stepGuide(g.guide, currentFaults(g), dt);
  if (guideEv) {
    if (guideEv === 'appear') placeGuide(g); else g.guidePos = null;
    g.events.push({ type: 'guide', what: guideEv });
  }
}

/** What is worth keeping between visits. Plain data, safe to store as JSON. */
export interface Save {
  cleared: number; finished: boolean; night: boolean;
  works: number; countGiven: boolean; servedUnseen: boolean;
  reachedGate: boolean; prayedAfter: boolean; openT: number; lights: number;
  tended: number; neglected: number; garden: number; served: number; relics: Relic[];
  needs: boolean; needT: number; waitT: number;
  guideSilent: boolean; guideIgnored: number; visionSeen: boolean; visionHunting: boolean;
  read: number;
  found?: string[];
  rapture?: boolean;
  places?: number[];
  fates?: number[];
  worked?: boolean; prayed?: boolean;
  nightT?: number; nightFalls?: number;
}
export const snapshot = (g: Game): Save => ({
  cleared: Math.min(g.cleared, LAST_DWELLING), finished: g.ended && g.cleared >= 7, night: g.night.active,
  works: g.works, countGiven: g.countGiven, servedUnseen: g.servedUnseen,
  reachedGate: g.second.reachedGate, prayedAfter: g.second.prayedAfter, openT: Math.max(0, g.openT), lights: g.sixth.seen,
  tended: g.brother.tended, neglected: g.brother.neglected, garden: g.home.garden, served: g.fifth.served,
  relics: g.relics,
  needs: g.brother.needs, needT: Math.max(0, g.brother.needT), waitT: Math.max(0, g.brother.waitT),
  guideSilent: g.guide.silent, guideIgnored: g.guide.ignored, visionSeen: g.vision.seen, visionHunting: g.vision.hunting,
  read: g.reading.read,
  found: [...g.found],
  rapture: g.rapture.done,
  places: [...g.places], fates: [...g.glimpse.fates],
  worked: g.seventh.worked, prayed: g.seventh.prayed,
  nightT: Math.min(g.night.t, WATCH_SECONDS), nightFalls: g.night.falls,
});

const STATS = ['staff', 'word', 'vigor', 'haste', 'solace'];
function validRelic(r: unknown): r is Relic {
  if (typeof r !== 'object' || r === null) return false;
  const o = r as Record<string, unknown>;
  if (typeof o.id !== 'number' || typeof o.name !== 'string' || o.name.length > 80) return false;
  if (o.family !== 'world' && o.family !== 'favour') return false;
  if (!Array.isArray(o.affixes) || o.affixes.length < 1 || o.affixes.length > 3 || o.cords !== o.affixes.length) return false;
  return o.affixes.every((a) => typeof a === 'object' && a !== null
    && STATS.includes((a as Affix).stat) && Number.isFinite((a as Affix).value) && (a as Affix).value >= 0 && (a as Affix).value <= 200
    && typeof (a as Affix).label === 'string' && (a as Affix).label.length <= 40);
}

/** Loads a save. Anything malformed is refused whole, and the game stays as it was. */
export function restore(g: Game, data: unknown): boolean {
  if (typeof data !== 'object' || data === null) return false;
  const s = data as Record<string, unknown>;
  const whole = (n: unknown, max: number) => typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= max;
  const flag = (b: unknown) => b === undefined || typeof b === 'boolean';
  if (!whole(s.cleared, LAST_DWELLING) || !whole(s.works ?? 0, 9999) || !whole(s.tended ?? 0, 9999)
    || !whole(s.neglected ?? 0, 9999) || !whole(s.garden ?? 0, 9999) || !whole(s.served ?? 0, ASKS.length)
    || !whole(s.lights ?? 0, 2) || !whole(s.read ?? 0, READINGS.length)) return false;
  if (![s.finished, s.night, s.countGiven, s.servedUnseen, s.reachedGate, s.prayedAfter,
    s.needs, s.guideSilent, s.visionSeen, s.visionHunting, s.rapture, s.worked, s.prayed].every(flag)) return false;
  const seconds = (n: unknown) => n === undefined || (typeof n === 'number' && n >= 0 && n <= 600);
  if (!seconds(s.needT) || !seconds(s.waitT) || !whole(s.guideIgnored ?? 0, 3)) return false;
  // Older saves could hold a timer a hair below zero; that only means it has run out.
  const rawT = s.openT ?? 0;
  if (typeof rawT !== 'number' || !(rawT >= -1 && rawT <= 600)) return false;
  const openT = Math.max(0, rawT);
  const found = s.found ?? [];
  if (!Array.isArray(found) || found.length > FINDS.length || !found.every((id) => typeof id === 'string' && FIND_BY_ID.has(id) && id !== 'niche')) return false;
  const each = (a: unknown, max: number) => a === undefined || (Array.isArray(a) && a.length === LAST_DWELLING + 1 && a.every((n) => whole(n, max)));
  if (!each(s.places, 1e9) || !each(s.fates, 2)) return false;
  if (s.nightT !== undefined && !(typeof s.nightT === 'number' && s.nightT >= 0 && s.nightT <= WATCH_SECONDS)) return false;
  if (!whole(s.nightFalls ?? 0, 9999)) return false;
  const relics = s.relics ?? [];
  if (!Array.isArray(relics) || relics.length > MAX_RELICS || !relics.every(validRelic)) return false;

  g.cleared = s.cleared as number;
  g.depth = Math.min(LAST_DWELLING, g.cleared + 1);
  g.built = 0;
  g.works = (s.works ?? 0) as number;
  g.countGiven = s.countGiven === true;
  g.servedUnseen = s.servedUnseen === true;
  g.second.reachedGate = s.reachedGate === true;
  g.second.prayedAfter = s.prayedAfter === true;
  g.openT = openT;
  g.sixth.seen = (s.lights ?? 0) as number;
  g.brother.tended = (s.tended ?? 0) as number;
  g.brother.neglected = (s.neglected ?? 0) as number;
  g.home.garden = (s.garden ?? 0) as number;
  g.fifth.served = (s.served ?? 0) as number;
  g.relics = relics as Relic[];
  // The brother's call is still outstanding after a reload, with the time he has already waited.
  if (typeof s.needs === 'boolean') {
    g.brother.needs = s.needs;
    g.brother.needT = (s.needT ?? 45) as number;
    g.brother.waitT = (s.waitT ?? 0) as number;
  }
  g.guide.silent = s.guideSilent === true;
  g.guide.ignored = (s.guideIgnored ?? 0) as number;
  g.found = new Set(found as string[]);
  g.reading.read = (s.read ?? 0) as number;
  g.reading.next = g.reading.read % Math.max(1, openReadings(g).length);
  g.vision.seen = s.visionSeen === true;
  g.vision.hunting = s.visionHunting === true;
  g.rapture.done = s.rapture === true;
  if (s.places) g.places = [...(s.places as number[])];
  if (s.fates) g.glimpse.fates = [...(s.fates as number[])];
  // A night in progress is still night on return. While the watch goes on he is where it began, with
  // as much of it left as before. After it he wakes at home, and his brother is awake too.
  // A save from before the watch was kept counts as after it.
  if (s.night === true && g.cleared === 2) {
    const t = (s.nightT ?? WATCH_SECONDS) as number;
    g.night = { ...NO_NIGHT, active: true, t, falls: (s.nightFalls ?? 0) as number };
    g.brother.needs = true;
    // Going back out in the night does not make a new dwelling, so the third has to be here already.
    g.places[g.depth] ||= 1 + g.rng.int(1e9 - 1);
    g.dwelling = generateDwelling(makeRng(g.places[g.depth]), g.depth);
    g.built = g.depth;
    furnish(g);
    if (t < WATCH_SECONDS) {
      travel(g, 'dwelling', g.dwelling.spots.narrowGate);
      g.night.waveT = 4;
      for (let i = 0; i < 6; i++) { const at = ringSpot(g, 7, 10); spawnEnemy(g, 'shade', at.x, at.z); }
      g.events = []; // nothing has happened yet that the page should tell
    }
  }
  if (g.cleared === 6) {
    // On the last morning, whichever of the two he has done stays done.
    g.seventh.worked = s.worked === true; g.seventh.prayed = s.prayed === true;
    if (!g.seventh.worked) { g.brother.needs = true; g.brother.waitT = 0; }
  }
  if (s.finished === true) { g.cleared = 7; g.ended = true; }
  return true;
}

/** One plain sentence saying what to do next. Empty when the game means to give no direction. */
export function objective(g: Game): string {
  if (g.seventh.t > 0) return '';
  if (g.ended) return '';
  if (g.night2.active) return g.night2.fightT > 0 && g.night2.fightT < NIGHT2_FIGHT - 40 ? 'This cannot be won. Hold R, be still, and trust.' : '';
  if (g.dark.t > 0) return 'The dark has come back. It will pass. Do not strike the pale ones.';
  const st = stats(g);
  if (g.night.active) {
    return g.zone === 'carmel' ? 'The thoughts have followed you home. Your brother is awake in his cell, to the north-west.'
      : g.night.t < WATCH_SECONDS ? 'Fight what has teeth. Do not strike the pale ones: they are only thoughts.'
      : !g.flame ? 'Nothing here answers. A bell is ringing at home.'
      : g.flame.arrived ? 'The flame is at the doorway home.'
      : 'Follow the small flame. It hides if you strike a thought.';
  }
  if (g.zone === 'carmel') {
    if (g.cleared >= 6) {
      if (g.seventh.worked) return 'Kneel a while in the oratory, in the middle of the court.';
      return g.seventh.prayed ? 'Do the work of the day: sit with your brother, or water the garden.' : 'Do the work of the day, and kneel a while in the oratory. Either may come first.';
    }
    if (g.brother.needs) return 'Your brother is calling from his cell, in the north-west corner.';
    if (g.cleared === 4 && g.fifth.served < ASKS.length) {
      return g.home.carryingWater || ASKS[g.fifth.served].need !== 'water'
        ? 'A brother is waiting on the bench by the garden.' : 'A brother on the bench by the garden wants water. The well is beside the tree.';
    }
    if (g.second.reachedGate && !g.second.prayedAfter) return 'Kneel in the oratory, in the middle of the court. Then go back out.';
    if (g.cleared === 2 && g.countGiven && !g.servedUnseen) return 'Nothing is counted now. Your brother, or the garden, still wants looking after.';
    if (g.cleared === 2 && !g.countGiven && g.works >= 3) return 'You are keeping a count. The common store, in the north-east, takes whatever a friar holds.';
    if (g.relics.length) return 'You may leave what you carry at the common store, in the north-east. The gate out is under the bell.';
    if (g.reading.read < openReadings(g).length) return 'There is something new to read at the lectern, in front of the oratory. The gate out is under the bell.';
    return BEHIND[g.cleared] ?? 'Go out by the gate under the bell, in the north wall.';
  }
  const atGate = near(g, g.dwelling.spots.narrowGate, 3.2);
  if (g.returning) return 'You have been here before. Look about; the lit doorway leads home.';
  if (g.dusk.t > 0) return 'Dusk has come down on the ruins. Hold out until the bell.';
  if (st.cords > 0 && atGate) return 'The gate opens to empty hands. Press X to lay a relic down.';
  if (g.depth === 2 && g.second.reachedGate && !g.second.prayedAfter) return 'Go home by the lit doorway, pray in the oratory, and come back.';
  if (g.depth === 4 && !g.quiet.came) return atGate ? 'Wait.' : 'Find the narrow gate, the tall slit of light. Then wait there.';
  if (g.depth === 5 && g.fifth.served < ASKS.length) return atGate ? 'Go home by the lit doorway. A brother is waiting.' : 'Find the narrow gate, the tall slit of light.';
  if (g.enemies.some((e) => e.kind === 'pride') && !(g.countGiven && g.servedUnseen)) {
    return g.countGiven ? 'The count is gone. Serve someone at home with nothing counted, then come back.' : 'It feeds on your count. Take the count home to the common store.';
  }
  if (g.depth >= 5 && g.openT > 0 && atGate) return 'Wait.';
  return 'Find the narrow gate, the tall slit of light. The lit doorway behind you leads home.';
}

/** What the gate at home offers: the road ahead, and the dwellings already passed. */
const GATE_LEADS = [
  'Press E to go out to the ruins · X: go back to another dwelling',
  'Press E to go back to the first dwelling · X: somewhere else',
  'Press E to go back to the second dwelling · X: somewhere else',
  'Press E to go back to the third dwelling · X: somewhere else',
  'Press E to go back to the fourth dwelling · X: somewhere else',
  'Press E to go back to the fifth dwelling · X: somewhere else',
];

// At home, the road says how far it now goes. It names a place, it does not count toward anything.
const BEHIND: (string | undefined)[] = [
  undefined,
  'The first dwelling is behind you. The gate under the bell now opens on the second.',
  'The second dwelling is behind you. The gate under the bell now opens on the third.',
  'The third dwelling and its night are behind you. The gate under the bell now opens on the fourth.',
  'The fourth dwelling is behind you. The gate under the bell now opens on the fifth.',
  'The fifth dwelling is behind you. The gate under the bell now opens on the sixth.',
];

/** A save as a short text that can be copied to another device. */
const CODE_PREFIX = 'NADA1.';
export function encodeSave(save: Save): string {
  const bytes = new TextEncoder().encode(JSON.stringify(save));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return CODE_PREFIX + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}
/** Returns the data inside a code, or null. It still has to pass `restore` before it is trusted. */
export function decodeSave(code: string): unknown {
  const text = code.trim();
  if (!text.startsWith(CODE_PREFIX) || text.length > 6000) return null;
  try {
    const bin = atob(text.slice(CODE_PREFIX.length).replace(/-/g, '+').replace(/_/g, '/'));
    const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

/** Called by the page while a film is really playing, with the seconds it has left. */
export function holdFilm(g: Game, secondsLeft: number): void {
  if (g.reading.active > 0) g.reading.active = Math.max(0.2, secondsLeft);
  else if (g.vision.active > 0) g.vision.active = Math.max(0.2, secondsLeft);
  else if (g.sixth.activeT > 0) g.sixth.activeT = Math.max(0.2, secondsLeft);
}
/** Called when the film has finished, failed, or cannot be shown. */
export function endFilm(g: Game): void {
  g.vision.active = Math.min(g.vision.active, 0);
  g.reading.active = Math.min(g.reading.active, 0);
  g.sixth.activeT = Math.min(g.sixth.activeT, 0);
}

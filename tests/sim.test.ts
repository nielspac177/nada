import { describe, expect, it } from 'vitest';
import { makeRng } from '../src/sim/rng';
import { CELL, FLOOR, cellAt, carmelLevel, generateDwelling, innermostRoom, openSealed, pathBetween, roomCentre } from '../src/sim/dungeon';
import { FINDS, FIND_BY_ID, HIS_LEAVES, THOUGHTS_DRY } from '../src/sim/finds';
import findsEs from '../src/sim/finds.es.ts?raw';
import { QUOTES } from '../src/sim/quotes';
import { QUOTES_ES } from '../src/sim/quotes.es';
import { rollDrop, rollRelic } from '../src/sim/loot';
import { guideTurned, newGuide, stepGuide, APPEAR_SECONDS, COOLDOWN_SECONDS } from '../src/sim/guide';
import { cleanName } from '../src/book';
import { clearSpot } from '../src/place';
import { SCALES, SLOW_MS, WINDOW, keepPace, newPace, pixelRatioFor } from '../src/render/pace';
import { MUSIC, nextTrack, readVolume, USUAL_VOLUME } from '../src/audio';
import credits from '../CREDITS.md?raw';
import i18n from '../src/i18n.ts?raw';
import gameSource from '../src/sim/game.ts?raw';
import mainSource from '../src/main.ts?raw';
import hudSource from '../src/hud.ts?raw';
import { decodeSave, encodeSave, endFilm, holdFilm, idleInput, openReadings, newGame, DUSK_SECONDS, NIGHT2_FIGHT, NIGHT2_SECONDS, FILM_SECONDS, READINGS, TAKEN, TRUST_SECONDS, DARK_SECONDS, GLIMPSE_SECONDS, RAPTURE_SECONDS, SEVENTH_SECONDS, WATCH_SECONDS, objective, restore, snapshot, spawnEnemy, stats, step, strike, TEND_SECONDS, type Game, type Input } from '../src/sim/game';

const run = (g: Game, seconds: number, inp: Partial<Input> = {}) => {
  for (let t = 0; t < seconds; t += 1 / 60) step(g, { ...idleInput(), ...inp }, 1 / 60);
};
const tap = (g: Game, inp: Partial<Input> = {}) => step(g, { ...idleInput(), ...inp }, 1 / 60);
const types = (g: Game) => g.events.map((e) => e.type);

function inDwelling(seed = 7, cleared = 0): Game {
  const g = newGame(seed);
  g.cleared = cleared;
  const gate = g.carmel.spots.gate;
  g.player.x = gate.x; g.player.z = gate.z;
  tap(g, { interact: true });
  expect(g.zone).toBe('dwelling');
  return g;
}
function inDwellingFrom(g: Game): Game {
  const gate = g.carmel.spots.gate;
  g.player.x = gate.x; g.player.z = gate.z;
  tap(g, { interact: true });
  return g;
}
function nightGame(): Game {
  const g = inDwelling(7, 2);
  g.countGiven = true;
  atNarrowGate(g);
  tap(g);
  g.enemies = [];
  tap(g, { interact: true });
  expect(g.night.active).toBe(true);
  return g;
}
function pray(g: Game) {
  const o = g.carmel.spots.oratory;
  g.player.x = o.x; g.player.z = o.z;
  tap(g);
  tap(g, { interact: true });
  expect(g.player.praying).toBe(true);
  run(g, 1);
}
function atNarrowGate(g: Game) {
  const s = g.dwelling.spots.narrowGate;
  g.player.x = s.x; g.player.z = s.z;
}

describe('dwelling generation', () => {
  it('always joins the way back to the narrow gate', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const lv = generateDwelling(makeRng(seed));
      expect(lv.rooms.length).toBeGreaterThanOrEqual(4);
      const cx = (s: { x: number }) => Math.floor(s.x / CELL);
      const cz = (s: { z: number }) => Math.floor(s.z / CELL);
      const seen = new Set<number>();
      const stack = [[cx(lv.spots.wayBack), cz(lv.spots.wayBack)]];
      while (stack.length) {
        const [x, y] = stack.pop()!;
        if (seen.has(y * lv.w + x) || cellAt(lv, x, y) !== FLOOR) continue;
        seen.add(y * lv.w + x);
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      expect(seen.has(cz(lv.spots.narrowGate) * lv.w + cx(lv.spots.narrowGate))).toBe(true);
    }
  });

  it('in every dwelling, whatever its plan, every room and side room can be reached', () => {
    for (let depth = 1; depth <= 6; depth++) for (let seed = 1; seed <= 300; seed++) {
      const lv = generateDwelling(makeRng(seed), depth), where = `dwelling ${depth}, seed ${seed}`;
      expect(lv.rooms.length, where).toBeGreaterThanOrEqual(4);
      expect(lv.sides.length, where).toBeGreaterThanOrEqual(3); // each holds two of the dwelling's finds
      expect(lv.sideFrom.every((i) => i > 0 && i < lv.rooms.length - 1), where).toBe(true);
      const at = (c: { x: number; z: number }) => Math.floor(c.z / CELL) * lv.w + Math.floor(c.x / CELL);
      const seen = new Set<number>(), stack = [at(lv.spots.wayBack)];
      while (stack.length) {
        const i = stack.pop()!, x = i % lv.w, y = (i - x) / lv.w;
        if (seen.has(i) || cellAt(lv, x, y) !== FLOOR) continue;
        seen.add(i);
        stack.push(i + 1, i - 1, i + lv.w, i - lv.w);
      }
      expect(seen.has(at(lv.spots.narrowGate)), where).toBe(true);
      for (const r of [...lv.rooms, ...lv.sides]) expect(seen.has(at(roomCentre(r))), where).toBe(true);
      // The outer wall is never broken through.
      for (let k = 0; k < lv.w; k++) expect(cellAt(lv, k, 0) + cellAt(lv, 0, k) + cellAt(lv, k, lv.h - 1) + cellAt(lv, lv.w - 1, k), where).toBe(4 * cellAt(lv, -1, -1));
    }
  });

  it('gives the dwellings plans that differ: low and small, then square and even, then few and wide', () => {
    const mean = (depth: number, of: (lv: ReturnType<typeof generateDwelling>) => number) => {
      let sum = 0;
      for (let seed = 1; seed <= 60; seed++) sum += of(generateDwelling(makeRng(seed), depth));
      return sum / 60;
    };
    const area = (lv: ReturnType<typeof generateDwelling>) => lv.rooms.reduce((a, r) => a + r.w * r.h, 0) / lv.rooms.length;
    expect(mean(4, area)).toBeGreaterThan(mean(1, area) * 1.8);
    expect(mean(4, (lv) => lv.rooms.length)).toBeLessThan(mean(1, (lv) => lv.rooms.length));
    // The third is the same on its left and on its right, cell for cell.
    const third = generateDwelling(makeRng(3), 3);
    for (let y = 0; y < third.h; y++) for (let x = 0; x < third.w; x++) expect(cellAt(third, x, y)).toBe(cellAt(third, third.w - 1 - x, y));
    // Its middle room, where dusk falls, is not next to the way in.
    expect(Math.abs(third.rooms[2].y - third.rooms[0].y)).toBeGreaterThan(10);
  });

  it('winds the fifth dwelling inward to a small closed room, less than forty seconds\' walk away', () => {
    const walk = (lv: ReturnType<typeof generateDwelling>) => pathBetween(lv, lv.spots.wayBack, lv.spots.narrowGate).length;
    const pace = stats(newGame(1)).speed; // a winding road is long, and nearly nothing happens on this one
    const ways = new Set<string>();
    for (let seed = 1; seed <= 40; seed++) {
      const lv = generateDwelling(makeRng(seed), 5);
      ways.add(Array.from(lv.cells).join(''));
      const last = lv.rooms[lv.rooms.length - 1];
      expect(last.w * last.h).toBe(Math.min(...lv.rooms.map((r) => r.w * r.h)));
      // Every room on the road has to be walked through: there is no way to cut across.
      const steps = lv.rooms.map((r) => pathBetween(lv, lv.spots.wayBack, roomCentre(r)).length);
      expect([...steps].sort((x, y) => x - y)).toEqual(steps);
      // The way into the last room is in line with the gate, so the camera behind the friar is not against a wall.
      const gx = Math.round(lv.spots.narrowGate.x / CELL), below = last.y + last.h + 1;
      expect([gx - 2, gx - 1, gx, gx + 1].map((x) => cellAt(lv, x, below) === FLOOR)).toEqual([false, true, true, false]);
      // It ends near the middle, having begun near the edge.
      const off = (c: { x: number; z: number }) => Math.hypot(c.x / CELL - lv.w / 2, c.z / CELL - lv.h / 2);
      expect(off(lv.spots.narrowGate)).toBeLessThan(off(lv.spots.wayBack) / 2);
      expect((walk(lv) * CELL) / pace).toBeLessThan(40);
    }
    expect(ways.size).toBe(2); // it winds one way or the other
  });

  it('a night resumed after a reload is in the third dwelling, with its plan', () => {
    const g = nightGame(), h = newGame(99);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    expect(h.night.active).toBe(true);
    expect(h.depth).toBe(3);
    expect(Array.from(h.dwelling.cells)).toEqual(Array.from(generateDwelling(makeRng(1), 3).cells));
  });

  it('puts every named place of the Carmel on open floor', () => {
    const lv = carmelLevel();
    for (const name of ['gate', 'brother', 'store', 'oratory', 'cell']) {
      const s = lv.spots[name];
      expect(cellAt(lv, Math.floor(s.x / CELL), Math.floor(s.z / CELL))).toBe(FLOOR);
    }
  });
});

describe('relics', () => {
  it('tie one cord per property and repeat for the same seed', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const a = rollRelic(makeRng(seed), 1, 1), b = rollRelic(makeRng(seed), 1, 1);
      expect(a).toEqual(b);
      expect(a.cords).toBe(a.affixes.length);
      expect(a.cords).toBeGreaterThanOrEqual(1);
      expect(new Set(a.affixes.map((x) => x.stat)).size).toBe(a.affixes.length);
    }
  });

  it('never drop in the night', () => {
    const rng = makeRng(3);
    for (let i = 0; i < 200; i++) expect(rollDrop(rng, { night: true, id: i, depth: 1 })).toBeNull();
  });

  it('make the friar stronger and the toad stronger with him', () => {
    const g = inDwelling();
    const before = stats(g);
    const plainToad = spawnEnemy(g, 'toad', 0, 0);
    g.relics.push(rollRelic(makeRng(5), 99, 1), rollRelic(makeRng(6), 98, 1));
    const after = stats(g);
    expect(after.cords).toBeGreaterThan(0);
    expect(after.speed).toBeLessThanOrEqual(before.speed * 1.2);
    expect(spawnEnemy(g, 'toad', 0, 0).hp).toBeGreaterThan(plainToad.hp);
  });
});

describe('the narrow gate', () => {
  it('stays shut for a friar carrying a single cord', () => {
    const g = inDwelling();
    g.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.night.active).toBe(false);
    expect(types(g)).toContain('gateShut');
  });

  it('lets the friar through to the next dwelling once everything is laid down', () => {
    const g = inDwelling();
    g.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    atNarrowGate(g);
    tap(g, { layDown: true });
    expect(g.relics).toHaveLength(0);
    g.drops = []; // step away from what was laid down
    tap(g, { interact: true });
    expect(g.cleared).toBe(1);
    expect(g.zone).toBe('carmel');
    expect(g.night.active).toBe(false);
  });

  it('of the second dwelling waits until the friar has gone home, prayed and come back', () => {
    const g = inDwelling(7, 1);
    expect(g.depth).toBe(2);
    const layout = g.dwelling;
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.cleared).toBe(1);
    expect(g.second.reachedGate).toBe(true);
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    const o = g.carmel.spots.oratory;
    g.player.x = o.x; g.player.z = o.z + 1.5;
    tap(g, { interact: true });
    expect(g.second.prayedAfter).toBe(true);
    const gate = g.carmel.spots.gate;
    g.player.x = gate.x; g.player.z = gate.z;
    tap(g, { interact: true });
    expect(g.dwelling).toBe(layout); // the same place, come back to
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.cleared).toBe(2);
  });

  it('of the third dwelling is held by pride until the count of good works is given away', () => {
    const g = inDwelling(7, 2);
    g.works = 5;
    atNarrowGate(g);
    tap(g);
    const pride = g.enemies.find((e) => e.kind === 'pride')!;
    expect(pride).toBeTruthy();
    pride.dmg = 0;
    const hp = pride.hp, size = pride.scale;
    strike(g, pride, 9999, 'staff');
    expect(pride.hp).toBe(hp);
    expect(pride.scale).toBeGreaterThan(size);
    tap(g, { interact: true });
    expect(g.night.active).toBe(false);
    // Giving the count away is not enough by itself.
    g.works = 0; g.countGiven = true;
    strike(g, pride, 9999, 'staff');
    expect(pride.hp).toBe(hp);
    // Killing something is not service either.
    const viper = spawnEnemy(g, 'viper', pride.x + 1, pride.z);
    strike(g, viper, 9999, 'staff');
    expect(g.servedUnseen).toBe(false);
    // He has to have served with nothing counted.
    g.servedUnseen = true;
    strike(g, pride, 9999, 'staff');
    tap(g);
    expect(g.enemies.some((e) => e.kind === 'pride')).toBe(false);
    g.drops = []; // whatever the viper left is not picked up
    tap(g, { interact: true });
    expect(g.night.active).toBe(true);
    expect(g.brother.needs).toBe(true);
  });
});

describe('the night', () => {
  const inNight = () => {
    const g = inDwelling(7, 2);
    g.countGiven = true;
    atNarrowGate(g);
    tap(g);
    g.enemies = []; // pride is dealt with in its own test
    tap(g, { interact: true });
    expect(g.night.active).toBe(true);
    return g;
  };

  it('gives nothing back for recollection', () => {
    const g = inNight();
    g.enemies = [];
    g.player.hp = 40; g.player.spirit = 10;
    run(g, 5, { recollect: true });
    expect(g.player.hp).toBe(40);
    expect(g.player.spirit).toBe(10);
  });

  it('multiplies the shades when they are struck and thins them when they are left alone', () => {
    const g = inNight();
    const start = g.enemies.length;
    for (let i = 0; i < 5; i++) strike(g, g.enemies[0], 999, 'staff');
    expect(g.enemies.length).toBe(start + 10);
    expect(g.drops).toHaveLength(0);
    for (const e of g.enemies) e.dmg = 0; // only the count matters here
    g.night.t = WATCH_SECONDS; g.night.waveT = 1e9; // past the first watch, and no creatures coming
    run(g, 60);
    expect(g.enemies.length).toBe(2);
  });

  it('ends when the friar goes back and sits with his brother', () => {
    const g = inNight();
    g.enemies = [];
    g.night.t = WATCH_SECONDS; g.night.waveT = 1e9; // the watch is over and no flame is out: the way is open
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('carmel');
    const b = g.carmel.spots.brother;
    g.player.x = b.x + 1; g.player.z = b.z + 1;
    run(g, TEND_SECONDS + 0.2, { interactHeld: true });
    expect(types(g)).toContain('dawn');
    expect(g.night.active).toBe(false);
    expect(g.cleared).toBe(3);
    expect(g.ended).toBe(false);
    expect(g.brother.tended).toBe(1);
  });
});

describe('the guide', () => {
  it('falls silent after being ignored three times and returns when the friar turns', () => {
    const guide = newGuide();
    const events: string[] = [];
    for (let t = 0; t < 4 * (APPEAR_SECONDS + COOLDOWN_SECONDS); t += 0.1) {
      const ev = stepGuide(guide, ['cords'], 0.1);
      if (ev) events.push(ev);
    }
    expect(events.filter((e) => e === 'appear')).toHaveLength(3);
    expect(events.at(-1)).toBe('silenced');
    expect(guide.silent).toBe(true);
    expect(stepGuide(guide, ['cords'], 100)).toBeNull();
    expect(guideTurned(guide)).toBe('returned');
    expect(guide.silent).toBe(false);
    expect(guide.active?.counsel).toBe('returned');
  });

  it('forgets earlier warnings once the friar heeds one', () => {
    const guide = newGuide();
    stepGuide(guide, ['cords'], 10);
    stepGuide(guide, ['cords'], APPEAR_SECONDS);
    expect(guide.ignored).toBe(1);
    stepGuide(guide, ['cords'], COOLDOWN_SECONDS);
    stepGuide(guide, [], APPEAR_SECONDS);
    expect(guide.ignored).toBe(0);
  });
});

describe('prayer in the oratory', () => {
  const kneel = (g: Game) => {
    const o = g.carmel.spots.oratory;
    g.player.x = o.x; g.player.z = o.z + 1.5;
    g.player.praying = false;
    tap(g, { interact: true });
  };

  it('restores the friar before the night', () => {
    const g = newGame(1);
    g.player.hp = 30;
    kneel(g);
    run(g, 3);
    expect(g.player.hp).toBeGreaterThan(30);
  });

  it('gives nothing when the hidden moment comes', () => {
    let seen: Game | null = null;
    for (let seed = 1; seed <= 60 && !seen; seed++) {
      const g = newGame(seed);
      g.time = 100;
      g.player.hp = 100; g.player.spirit = 100;
      kneel(g);
      if (g.vision.active > 0) seen = g;
    }
    expect(seen).not.toBeNull();
    const g = seen!;
    const before = JSON.stringify([g.player.hp, g.player.spirit, g.relics, stats(g), g.brother.tended]);
    run(g, 47);
    expect(g.vision.active).toBeLessThanOrEqual(0);
    expect(JSON.stringify([g.player.hp, g.player.spirit, g.relics, stats(g), g.brother.tended])).toBe(before);
  });

  it('never shows the hidden moment to someone hunting for it', () => {
    for (let seed = 1; seed <= 40; seed++) {
      const g = newGame(seed);
      g.time = 100;
      g.vision.prayTimes = [98, 99, 99.5];
      for (let i = 0; i < 30; i++) { kneel(g); g.time += 1; }
      expect(g.vision.seen).toBe(false);
    }
  });
});

describe('the day at home', () => {
  it('lets the friar draw water, carry it and water the garden', () => {
    const g = newGame(4);
    const { well, tree } = g.carmel.spots;
    g.player.x = well.x + 1.2; g.player.z = well.z;
    run(g, 2.2, { interactHeld: true });
    expect(g.home.carryingWater).toBe(true);
    g.player.x = tree.x + 1.5; g.player.z = tree.z;
    tap(g, { interact: true });
    expect(g.home.garden).toBe(1);
    expect(g.home.carryingWater).toBe(false);
  });

  it('restores the friar when he rests in his cell', () => {
    const g = newGame(4);
    g.player.hp = 20;
    run(g, 2.7, { interactHeld: true });
    expect(g.player.hp).toBe(100);
    expect(g.home.rested).toBe(1);
  });

  it('makes the first cord the heaviest', () => {
    const g = newGame(4);
    const free = stats(g).speed;
    g.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    const one = stats(g).speed;
    g.relics.push({ id: 2, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    const two = stats(g).speed;
    expect(free - one).toBeGreaterThan(one - two);
    expect(two).toBeLessThan(one);
  });
});

describe('the fourth and fifth dwellings', () => {
  it('opens the fourth gate only after a quiet that no key brings', () => {
    const g = inDwelling(7, 3);
    expect(g.depth).toBe(4);
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.cleared).toBe(3);
    run(g, 5, { recollect: true });
    expect(g.quiet.came).toBe(false);
    expect(g.quiet.strainT).toBeGreaterThan(3);
    run(g, 60);
    expect(g.quiet.came).toBe(true);
    expect(types(g)).toContain('quiet');
    tap(g, { interact: true });
    expect(g.cleared).toBe(4);
  });

  it('drops fewer relics in the fourth dwelling and none in the fifth', () => {
    const count = (depth: number) => {
      const rng = makeRng(8);
      let n = 0;
      for (let i = 0; i < 400; i++) if (rollDrop(rng, { night: false, id: i, depth })) n++;
      return n;
    };
    expect(count(4)).toBeLessThan(count(3) / 2);
    expect(count(5)).toBe(0);
  });

  it('keeps the fifth gate shut until the brother on the bench has been served', () => {
    const g = inDwelling(7, 4);
    expect(g.depth).toBe(5);
    run(g, 2);
    expect(g.enemies).toHaveLength(0);
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.ended).toBe(false);
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    const { bench } = g.carmel.spots;
    const atBench = () => { g.player.x = bench.x; g.player.z = bench.z + 1; };
    atBench(); g.home.carryingWater = true; tap(g, { interact: true });
    atBench(); run(g, 6.2, { interactHeld: true });
    atBench(); g.home.carryingWater = true; tap(g, { interact: true });
    expect(g.fifth.served).toBe(3);
    expect(g.works).toBe(0); // nothing counts it
    const gate = g.carmel.spots.gate;
    g.player.x = gate.x; g.player.z = gate.z;
    tap(g, { interact: true });
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.cleared).toBe(5);
    expect(g.ended).toBe(false);
  });

  it('takes the game out of the player\'s hands in the second night, then ends at the first ordinary work', () => {
    const g = inDwelling(7, 5);
    expect(g.depth).toBe(6);
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.night2.active).toBe(true);
    g.night2.fightT = 0; // the struggle is over; see 'the two nights' for that part
    const { x, z } = g.player;
    run(g, 10, { moveX: 1, attack: true, interact: true, recollect: true });
    expect([g.player.x, g.player.z]).toEqual([x, z]);
    expect(g.night2.active).toBe(true);
    run(g, NIGHT2_SECONDS + SEVENTH_SECONDS);
    expect(g.night2.active).toBe(false);
    expect(g.zone).toBe('carmel');
    expect(g.cleared).toBe(6);
    expect(g.ended).toBe(false);
    const gate = g.carmel.spots.gate;
    g.player.x = gate.x; g.player.z = gate.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('carmel'); // nowhere left to go out to
    const b = g.carmel.spots.brother;
    g.player.x = b.x + 1; g.player.z = b.z + 1;
    run(g, TEND_SECONDS + 0.2, { interactHeld: true });
    expect(g.ended).toBe(false); // Martha has done her part; Mary has not
    expect(objective(g)).toMatch(/Kneel/);
    pray(g);
    expect(g.ended).toBe(false); // not while he is still on his knees
    run(g, 0.5, { moveX: 1 });
    expect(g.ended).toBe(true);
    expect(g.cleared).toBe(7);
    expect(types(g)).toContain('finished');
  });

  it('ends with prayer first and work second just as well, and with neither alone', () => {
    const g = newGame(4);
    g.cleared = 6; g.dark.nextT = 1e9;
    pray(g);
    run(g, 0.5, { moveX: 1 });
    expect(g.ended).toBe(false);
    expect(objective(g)).toMatch(/work of the day/);
    expect(objective(g)).not.toMatch(/kneel/i);
    g.brother.needs = true;
    const b = g.carmel.spots.brother;
    g.player.x = b.x + 1; g.player.z = b.z + 1;
    run(g, TEND_SECONDS + 0.2, { interactHeld: true });
    expect(g.ended).toBe(true);
  });

  it('sets him in the seventh dwelling, which has no door, and the bell takes him out of it to work', () => {
    const g = inDwelling(7, 5);
    g.dark.nextT = 1; g.brother.needT = 1; g.relics = [];
    g.night2 = { active: true, t: NIGHT2_SECONDS - 0.05, fightT: 0, falls: 0, trustT: 0 };
    run(g, 0.2);
    expect(types(g)).toContain('seventh');
    expect([g.zone, g.depth, g.cleared]).toEqual(['dwelling', 7, 6]);
    expect(g.level.rooms.length).toBe(1);
    expect(g.level.sides.length).toBe(0);
    expect(objective(g)).toBe('');
    const kept = JSON.stringify([g.player.hp, g.player.spirit, g.relics, g.works, g.brother.tended, [...g.found]]);
    g.events = [];
    // Nothing he presses does anything but walk, he cannot get out, and nothing gets in.
    const start = { x: g.player.x, z: g.player.z };
    for (const way of [{ moveX: 1 }, { moveZ: 1 }, { moveX: -1 }, { moveZ: -1 }]) {
      run(g, 9, { ...way, attack: true, word: true, interact: true, interactHeld: true, dodge: true, sweep: true, name: true, layDown: true });
      expect(g.level.cells[Math.floor(g.player.z / CELL) * g.level.w + Math.floor(g.player.x / CELL)]).toBe(FLOOR);
      expect([g.zone, g.enemies.length, g.prompt]).toEqual(['dwelling', 0, '']);
    }
    expect([g.player.x, g.player.z]).not.toEqual([start.x, start.z]);
    expect(types(g).filter((t) => t !== 'morning' && t !== 'zone')).toEqual([]);
    expect(JSON.stringify([g.player.hp, g.player.spirit, g.relics, g.works, g.brother.tended, [...g.found]])).toBe(kept);
    run(g, SEVENTH_SECONDS);
    expect(g.zone).toBe('carmel');
    expect(g.brother.needs).toBe(true);
    expect(types(g).filter((t) => t === 'morning').length).toBe(1);
    // Closing the game inside that room opens it again at home, in the morning.
    const inside = inDwelling(7, 5);
    inside.night2 = { active: true, t: NIGHT2_SECONDS - 0.05, fightT: 0, falls: 0, trustT: 0 };
    run(inside, 0.2);
    const h = newGame(1);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(inside))))).toBe(true);
    expect([h.zone, h.cleared, h.ended, h.brother.needs]).toEqual(['carmel', 6, false, true]);
  });

  it('remembers on the last morning which of the two is done, and water for the garden is work as well', () => {
    const morning = () => { const g = newGame(3); g.cleared = 6; g.brother.needs = true; g.dark.nextT = 1e9; return g; };
    const reload = (g: Game) => {
      const h = newGame(9);
      expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
      h.dark.nextT = 1e9;
      return h;
    };
    const sit = (g: Game) => {
      const b = g.carmel.spots.brother;
      g.player.praying = false; g.player.x = b.x; g.player.z = b.z;
      run(g, TEND_SECONDS + 0.5, { interactHeld: true });
    };
    const standUp = (g: Game) => run(g, 0.5, { moveX: 1 });
    // Work, reload, prayer.
    const a = morning();
    sit(a);
    expect([a.seventh.worked, a.seventh.prayed, a.ended]).toEqual([true, false, false]);
    const a2 = reload(a);
    expect([a2.seventh.worked, a2.seventh.prayed, a2.ended]).toEqual([true, false, false]);
    expect(a2.brother.needs).toBe(false); // he has been sat with: he does not call again at once
    expect(objective(a2)).toMatch(/Kneel/);
    pray(a2); standUp(a2);
    expect(a2.ended).toBe(true);
    // Prayer, reload, work.
    const b = morning();
    pray(b); standUp(b);
    const b2 = reload(b);
    expect([b2.seventh.worked, b2.seventh.prayed, b2.ended]).toEqual([false, true, false]);
    expect(b2.brother.needs).toBe(true);
    sit(b2);
    expect(b2.ended).toBe(true);
    // The garden is work too.
    const c = morning();
    c.brother.needs = false;
    pray(c); standUp(c);
    c.home.carryingWater = true;
    const t = c.carmel.spots.tree;
    c.player.x = t.x; c.player.z = t.z;
    tap(c); tap(c, { interact: true });
    expect([c.seventh.worked, c.ended]).toEqual([true, true]);
    // A save from before this was kept, and bad ones.
    const old = JSON.parse(JSON.stringify(snapshot(morning()))); delete old.worked; delete old.prayed;
    const o = newGame(4);
    expect(restore(o, old)).toBe(true);
    expect([o.seventh.worked, o.seventh.prayed]).toEqual([false, false]);
    expect(restore(newGame(4), { ...old, worked: 1 })).toBe(false);
    expect(restore(newGame(4), { ...old, prayed: 'yes' })).toBe(false);
  });

  it('shows two unasked lights in the sixth dwelling, never more, and they change nothing', () => {
    const g = inDwelling(7, 5);
    const before = JSON.stringify([g.player.hp, g.player.spirit, g.relics, g.cleared, g.works]);
    g.dark.nextT = 1e9; // the returning dark has its own test
    run(g, 320);
    expect(g.events.filter((e) => e.type === 'light')).toHaveLength(2);
    expect(JSON.stringify([g.player.hp, g.player.spirit, g.relics, g.cleared, g.works])).toBe(before);
    run(g, 5, { recollect: true });
    expect(g.sixth.seekT).toBeGreaterThan(3);
    // Going home and coming back does not bring them again.
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    const gate = g.carmel.spots.gate;
    g.player.x = gate.x; g.player.z = gate.z;
    tap(g, { interact: true });
    g.events.length = 0;
    run(g, 200);
    expect(types(g)).not.toContain('light');
  });

  it('is caught up once in the sixth dwelling, unasked: nothing answers him, and it leaves nothing behind', () => {
    const g = inDwelling(7, 5);
    g.dark.nextT = 1e9; g.sixth.seen = 2; g.enemies = [];
    g.rapture.nextT = 0.5;
    run(g, 1);
    expect(types(g)).toContain('rapture');
    expect(g.rapture.t).toBeGreaterThan(RAPTURE_SECONDS - 2);
    spawnEnemy(g, 'viper', g.player.x + 1, g.player.z);
    const kept = JSON.stringify([g.player.x, g.player.z, g.player.hp, g.player.spirit, g.relics, g.works, g.brother, [...g.found], stats(g), g.enemies[0].x]);
    // Every key at once, for nearly the whole of it.
    run(g, RAPTURE_SECONDS - 3, { moveX: 1, moveZ: 1, attack: true, word: true, recollect: true, interact: true, interactHeld: true, dodge: true, sweep: true, name: true, layDown: true });
    expect(g.rapture.t).toBeGreaterThan(0);
    expect(JSON.stringify([g.player.x, g.player.z, g.player.hp, g.player.spirit, g.relics, g.works, g.brother, [...g.found], stats(g), g.enemies[0].x])).toBe(kept);
    g.enemies = [];
    run(g, 3);
    expect(types(g)).toContain('raptureEnd');
    // It does not come again: not by waiting, not in another visit, not after a reload.
    g.events = []; g.rapture.nextT = 0;
    run(g, 30);
    expect(types(g)).not.toContain('rapture');
    const h = newGame(3);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    expect(h.rapture.done).toBe(true);
  });

  it('does not come to one who is looking for it, or in the dark, or in any other dwelling', () => {
    const seeking = inDwelling(7, 5);
    seeking.dark.nextT = 1e9; seeking.sixth = { seen: 2, nextT: 1e9, activeT: 0, spot: { x: seeking.player.x, z: seeking.player.z }, seekT: 4 };
    seeking.rapture.nextT = 0.1;
    run(seeking, 5, { recollect: true });
    expect(types(seeking)).not.toContain('rapture');
    const dark = inDwelling(7, 5);
    dark.sixth.seen = 2; dark.dark = { nextT: 1e9, t: 20 }; dark.rapture.nextT = 0.1;
    run(dark, 2);
    expect(types(dark)).not.toContain('rapture');
    for (let cleared = 0; cleared < 5; cleared++) {
      const g = inDwelling(7, cleared);
      g.dark.nextT = 1e9; g.rapture.nextT = 0.1;
      run(g, 2);
      expect(types(g)).not.toContain('rapture');
    }
    // A save from before this was written still loads.
    const old = JSON.parse(JSON.stringify(snapshot(newGame(1)))); delete old.rapture;
    const h = newGame(2);
    expect(restore(h, old)).toBe(true);
    expect(h.rapture.done).toBe(false);
    expect(restore(newGame(2), { ...old, rapture: 'yes' })).toBe(false);
  });

  it('opens the fifth and sixth gates on a time the player cannot see or force', () => {
    const g = inDwelling(7, 3);
    g.quiet.came = true;
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.cleared).toBe(4);
    expect(g.openT).toBeGreaterThanOrEqual(40);
    g.fifth.served = 3;
    const gate = g.carmel.spots.gate;
    g.player.x = gate.x; g.player.z = gate.z;
    tap(g, { interact: true });
    atNarrowGate(g);
    run(g, 2, { interact: true, interactHeld: true, recollect: true });
    expect(g.cleared).toBe(4); // pressing things does not open it
    expect(g.prompt).toMatch(/its own time/);
    run(g, 80);
    tap(g, { interact: true });
    expect(g.cleared).toBe(5);
    expect(g.openT).toBeGreaterThanOrEqual(40);
  });

  it('does not count the brother as neglected while the second night holds the controls', () => {
    const g = inDwelling(7, 5);
    g.brother.needs = true; g.brother.waitT = 140;
    atNarrowGate(g);
    tap(g, { interact: true });
    // Even falling three times, it ends.
    for (let i = 0; i < 60 * (4 * NIGHT2_FIGHT + NIGHT2_SECONDS + 1) && g.night2.active; i++) tap(g);
    expect(g.night2.active).toBe(false);
    expect(g.brother.neglected).toBe(0);
    expect(g.brother.waitT).toBeLessThan(5);
  });
});

describe('the third dwelling and saved progress', () => {
  it('counts good works only in the third dwelling, and stops once the count is given to the store', () => {
    const g = newGame(3);
    const tend = () => {
      g.brother.needs = true;
      const b = g.carmel.spots.brother;
      g.player.x = b.x + 1; g.player.z = b.z + 1;
      run(g, TEND_SECONDS + 0.2, { interactHeld: true });
    };
    tend();
    expect(g.works).toBe(0);
    g.cleared = 2;
    tend();
    expect(g.works).toBe(1);
    const s = g.carmel.spots.store;
    g.player.x = s.x; g.player.z = s.z + 1;
    tap(g, { interact: true });
    expect(g.countGiven).toBe(true);
    expect(g.works).toBe(0);
    tend();
    expect(g.works).toBe(0);
  });

  it('keeps progress, the phase of the second dwelling, a night in progress and a finished game', () => {
    const g = newGame(3);
    g.cleared = 2; g.works = 4; g.brother.tended = 6; g.home.garden = 3; g.night.active = true;
    const h = newGame(9);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    expect([h.cleared, h.depth, h.works, h.brother.tended, h.home.garden]).toEqual([2, 3, 4, 6, 3]);
    expect(h.night.active).toBe(true);
    expect(h.brother.needs).toBe(true);

    const second = newGame(3);
    second.cleared = 1; second.second.reachedGate = true; second.second.prayedAfter = true;
    const again = newGame(9);
    restore(again, JSON.parse(JSON.stringify(snapshot(second))));
    expect([again.second.reachedGate, again.second.prayedAfter]).toEqual([true, true]);

    const done = newGame(3);
    done.cleared = 7; done.ended = true; done.brother.tended = 9;
    const after = newGame(9);
    expect(restore(after, JSON.parse(JSON.stringify(snapshot(done))))).toBe(true);
    expect(after.ended).toBe(true);
    const b = after.carmel.spots.brother;
    after.player.x = b.x + 1; after.player.z = b.z + 1;
    run(after, TEND_SECONDS + 1, { interactHeld: true });
    expect(after.brother.tended).toBe(9); // a finished game cannot be farmed
  });

  it('refuses a damaged save whole and leaves the game playable', () => {
    for (const bad of [null, 'x', { cleared: 99 }, { cleared: 2, works: -5 }, { cleared: 1, relics: [null] },
      { cleared: 1, relics: [{ id: 1, name: 'a', family: 'world', affixes: [{ stat: 'nope', value: 1, label: '' }], cords: 1 }] },
      { cleared: 1, openT: 'soon' }, { cleared: 1.5 }]) {
      const h = newGame(9);
      expect(restore(h, bad)).toBe(false);
      expect([h.cleared, h.works, h.relics.length]).toEqual([0, 0, 0]);
      run(h, 1); // and it still runs
    }
  });
});

describe('second review round', () => {
  it('keeps a save valid after the hidden gate timers run out', () => {
    const g = inDwelling(7, 5);
    g.openT = 0.005;
    run(g, 1);
    expect(g.openT).toBe(0);
    expect(restore(newGame(1), JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    expect(restore(newGame(1), { cleared: 5, openT: -0.01 })).toBe(true); // a save written before the fix
  });

  it('lets nothing into the fifth dwelling, whatever the friar\'s habits have been', () => {
    const g = inDwelling(7, 4);
    g.kills = { staff: 40, word: 0 };
    g.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    for (const room of g.dwelling.rooms) {
      g.player.x = (room.x + room.w / 2) * CELL; g.player.z = (room.y + room.h / 2) * CELL;
      tap(g);
    }
    expect(g.enemies).toHaveLength(0);
  });

  it('sends the guide when the brother has been left calling for a minute', () => {
    const g = newGame(2);
    g.guide.cooldown = 0;
    g.brother.needs = true; g.brother.waitT = 61;
    tap(g);
    expect(g.guide.active?.counsel).toBe('neglect');
  });
});

describe('third review round, save codes and the book', () => {
  it('carries a game to another device as a code, and refuses a code that is not one', () => {
    const g = newGame(3);
    g.cleared = 4; g.fifth.served = 2; g.brother.tended = 5; g.brother.needs = true; g.brother.waitT = 140;
    g.guide.silent = true; g.vision.seen = true;
    g.relics.push(rollRelic(makeRng(5), 11, 1));
    const code = encodeSave(snapshot(g));
    expect(code).toMatch(/^NADA1\.[A-Za-z0-9_-]+$/);
    const h = newGame(9);
    expect(restore(h, decodeSave(code))).toBe(true);
    expect([h.cleared, h.fifth.served, h.brother.tended, h.relics.length]).toEqual([4, 2, 5, 1]);
    // What was outstanding is still outstanding.
    expect([h.brother.needs, h.brother.waitT, h.guide.silent, h.vision.seen]).toEqual([true, 140, true, true]);
    for (const bad of ['', 'hello', 'NADA1.!!!', 'NADA1.' + 'A'.repeat(7000), code.slice(0, 20)]) {
      expect(restore(newGame(1), decodeSave(bad))).toBe(false);
    }
  });

  it('brings the guide back when the friar does what the new counsels asked', () => {
    const g = inDwelling(7, 1);
    atNarrowGate(g);
    tap(g, { interact: true });
    g.guide.silent = true;
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    const o = g.carmel.spots.oratory;
    g.player.x = o.x; g.player.z = o.z + 1.5;
    tap(g, { interact: true });
    expect(g.guide.silent).toBe(false);

    const five = newGame(3);
    five.cleared = 4; five.guide.silent = true; five.home.carryingWater = true;
    const bench = five.carmel.spots.bench;
    five.player.x = bench.x; five.player.z = bench.z + 1;
    tap(five, { interact: true });
    expect(five.guide.silent).toBe(false);
  });

  it('never keeps more relics on the ground than can be drawn', () => {
    const g = inDwelling(7);
    for (let i = 0; i < 400; i++) strike(g, spawnEnemy(g, 'viper', g.player.x + 3, g.player.z), 9999, 'word');
    expect(g.drops.length).toBeGreaterThan(20);
    expect(g.drops.length).toBeLessThanOrEqual(48);
  });

  it('lets only plain names into the book', () => {
    expect(cleanName('  Juan   de la Cruz ')).toBe('Juan de la Cruz');
    expect(cleanName('Thérèse')).toBe('Thérèse');
    for (const bad of ['', '   ', 'a'.repeat(25), '<b>x</b>', 'name123', 'x@y.z']) expect(cleanName(bad)).toBeNull();
  });
});

describe('the films', () => {
  it('hold the world still while they play, and let the player go on with E after a moment', () => {
    const g = inDwelling(7, 5);
    spawnEnemy(g, 'viper', g.player.x + 1, g.player.z);
    g.sixth.activeT = 46;
    const hp = g.player.hp;
    run(g, 0.5, { interact: true });
    expect(g.sixth.activeT).toBeGreaterThan(40); // the press that opened it must not close it
    run(g, 1);
    expect(g.player.hp).toBe(hp); // nothing strikes him meanwhile
    tap(g, { interact: true });
    expect(g.sixth.activeT).toBeLessThanOrEqual(0);
  });

  it('can be skipped after one second however long the film is, every time', () => {
    for (const long of [20, 46, 56, 300]) {
      const g = newGame(2);
      const l = g.carmel.spots.lectern;
      for (let again = 0; again < 2; again++) {
        g.player.x = l.x + 1; g.player.z = l.z;
        tap(g, { interact: true });
        expect(g.reading.active).toBeGreaterThan(0);
        for (let i = 0; i < 30; i++) { holdFilm(g, long); tap(g, { interact: true }); }
        expect(g.reading.active, `${long} s, too soon`).toBeGreaterThan(0);
        for (let i = 0; i < 45; i++) { holdFilm(g, long); tap(g); }
        tap(g, { interact: true });
        expect(g.reading.active, `${long} s`).toBeLessThanOrEqual(0);
      }
    }
  });

  it('lets E leave the fire film at the end of the second night, and nothing before it', () => {
    const g = inDwelling(7, 5);
    g.dark.nextT = 1e9;
    g.night2 = { active: true, t: 0, fightT: 0, falls: 0, trustT: 0 };
    // Before the film, no key does anything.
    run(g, NIGHT2_SECONDS - FILM_SECONDS - 1, { interact: true });
    expect([g.night2.active, g.depth]).toEqual([true, 6]);
    expect(g.night2.t).toBeLessThan(NIGHT2_SECONDS - FILM_SECONDS);
    // Nor in its first second; a key held down from before does not skip it by accident.
    run(g, 1.5, { interact: true });
    expect(g.night2.active).toBe(true);
    run(g, 1.2);
    for (const inp of [{ layDown: true }, { attack: true }, { recollect: true }]) { tap(g, inp); expect(g.night2.active).toBe(true); }
    tap(g, { interact: true });
    expect([g.night2.active, g.depth, g.cleared]).toEqual([false, 7, 6]);
    expect(g.seventh.t).toBeGreaterThan(0);
  });

  it('goes on to the next reading at the lectern with X, round and round, and nowhere else', () => {
    const g = newGame(2);
    const l = g.carmel.spots.lectern;
    g.player.x = l.x + 1; g.player.z = l.z;
    tap(g, { interact: true });
    const seen = [g.reading.film];
    tap(g, { layDown: true });
    expect(g.reading.film).toBe(seen[0]); // not in the first second
    for (let i = 0; i < openReadings(g).length; i++) {
      for (let k = 0; k < 75; k++) { holdFilm(g, 56); tap(g); }
      g.events = [];
      tap(g, { layDown: true });
      expect(g.reading.active).toBeGreaterThan(0);
      expect(types(g)).toContain('read');
      seen.push(g.reading.film);
    }
    expect(new Set(seen).size).toBe(openReadings(g).length);
    expect(seen[seen.length - 1]).toBe(seen[0]);
    // Visions are not a list to go through.
    const v = newGame(2);
    v.vision.active = 46;
    run(v, 2);
    tap(v, { layDown: true });
    expect(v.vision.active).toBeGreaterThan(40);
    expect(v.reading.active).toBeLessThanOrEqual(0);
  });
});

describe('fourth review round', () => {
  it('does not count the brother as neglected while a film holds the controls', () => {
    const g = newGame(2);
    g.brother.needs = true; g.brother.waitT = 149;
    g.vision.active = 46;
    run(g, 20);
    expect(g.brother.neglected).toBe(0);
  });

  it('keeps a laid-down relic within what can be drawn', () => {
    const g = inDwelling(7);
    for (let i = 0; i < 400; i++) strike(g, spawnEnemy(g, 'viper', g.player.x + 3, g.player.z), 9999, 'word');
    g.relics.push(rollRelic(makeRng(5), 11, 1));
    tap(g, { layDown: true });
    expect(g.drops.length).toBeLessThanOrEqual(48);
  });

  it('lets the picture, not the clock, end a film', () => {
    const g = newGame(2);
    g.vision.active = 46;
    for (let i = 0; i < 60 * 80; i++) { holdFilm(g, 30); step(g, idleInput(), 1 / 60); } // still loading after 80 seconds
    expect(g.vision.active).toBeGreaterThan(0);
    endFilm(g);
    expect(g.vision.active).toBeLessThanOrEqual(0);
  });
});

describe('the lectern', () => {
  it('opens one more reading with each dwelling and lets any be read again', () => {
    const g = newGame(2);
    const l = g.carmel.spots.lectern;
    const read = () => { g.player.x = l.x + 1; g.player.z = l.z; tap(g, { interact: true }); const f = g.reading.film; endFilm(g); return f; };
    expect([read(), read(), read()].sort()).toEqual(['k1', 'r1', 's1']); // three voices open at the start
    expect(read()).toBe('r1'); // and then they come round again
    g.cleared = 1;
    const second = new Set<string | null>();
    for (let i = 0; i < 6; i++) second.add(read());
    expect([...second].sort()).toEqual(['c1', 'k1', 'r1', 'r2', 's1', 's2']);
    g.cleared = 6;
    const seen = new Set<string | null>();
    for (let i = 0; i < 21; i++) seen.add(read());
    expect(seen.size).toBe(21); // seven dwellings, three voices each
    expect(objective(g)).not.toMatch(/lectern/);
  });

  it('holds the world still while a reading plays and is too dark to use in the night', () => {
    const g = newGame(2);
    const l = g.carmel.spots.lectern;
    g.player.x = l.x + 1; g.player.z = l.z;
    tap(g, { interact: true });
    const x = g.player.x;
    run(g, 2, { moveX: 1 });
    expect(g.player.x).toBe(x);
    endFilm(g);
    g.night.active = true;
    tap(g, { interact: true });
    expect(g.reading.active).toBeLessThanOrEqual(0);
    expect(g.prompt).toMatch(/too dark/);
  });
});

describe('direction', () => {
  it('always says what to do next, except where the game means to say nothing', () => {
    const g = newGame(5);
    expect(objective(g)).toMatch(/gate.*under the bell/);
    // Once a dwelling is passed, home says so: the road is not the same as before.
    for (let cleared = 1; cleared <= 5; cleared++) {
      const h = newGame(5); h.cleared = cleared;
      h.reading.read = 99; h.fifth.served = 99; // a new page or a waiting brother comes first; this is what he sees after them
      expect(objective(h)).toMatch(/behind you.*gate under the bell/);
      expect(objective(h)).not.toBe(objective(g));
    }
    g.brother.needs = true;
    expect(objective(g)).toMatch(/brother is calling/);
    g.brother.needs = false;
    const d = inDwelling(5);
    expect(objective(d)).toMatch(/narrow gate/);
    d.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    atNarrowGate(d);
    expect(objective(d)).toMatch(/Press X/);
    for (let cleared = 0; cleared <= 5; cleared++) expect(objective(inDwelling(5, cleared)).length).toBeGreaterThan(0);
    d.night2.active = true;
    expect(objective(d)).toBe('');
  });
});

describe('the sick brother', () => {
  it('rings, and is recorded as neglected if nobody comes', () => {
    const g = newGame(2);
    run(g, 46);
    expect(g.brother.needs).toBe(true);
    expect(types(g)).toContain('bell');
    run(g, 151);
    expect(g.brother.neglected).toBe(1);
  });
});

describe('fighting', () => {
  const fight = (cleared = 0) => { const g = inDwelling(7, cleared); g.enemies = []; g.events = []; return g; };
  const beside = (g: Game, kind: Parameters<typeof spawnEnemy>[1], d = 1.2) => {
    const e = spawnEnemy(g, kind, g.player.x, g.player.z + d);
    e.cd = 0;
    return e;
  };

  it('warns before every blow, and walking off the spot escapes it', () => {
    const g = fight();
    const e = beside(g, 'toad', 2);
    tap(g);
    expect(e.windT).toBeGreaterThan(0);
    expect(types(g)).toContain('tell');
    expect(g.player.hp).toBe(100);
    g.player.z -= 3; // out of reach before it lands
    run(g, 1);
    expect(g.player.hp).toBe(100);
    expect(e.stunT).toBeGreaterThan(0); // the slam leaves it open
  });

  it('a blow lands on one who stands still', () => {
    const g = fight();
    beside(g, 'viper');
    run(g, 0.6);
    expect(g.player.hp).toBeLessThan(100);
  });

  it('lets only two strike at once, however many there are', () => {
    const g = fight();
    for (let i = 0; i < 8; i++) { const e = spawnEnemy(g, 'viper', g.player.x + Math.sin(i) * 1.2, g.player.z + Math.cos(i) * 1.2); e.cd = 0; }
    for (let i = 0; i < 240; i++) {
      tap(g);
      g.player.hp = 100;
      expect(g.enemies.filter((e) => e.windT > 0 || e.dashT > 0).length).toBeLessThanOrEqual(2);
    }
  });

  it('gives the side-step only after the first dwelling, and no blow lands during it', () => {
    const early = fight(0);
    tap(early, { dodge: true });
    expect(early.player.dodgeT).toBe(0);

    const g = fight(1);
    const e = beside(g, 'viper');
    tap(g);
    e.windT = 1 / 60; // about to land
    const z = g.player.z;
    tap(g, { dodge: true, moveZ: 1 }); // even stepping into it
    expect(types(g)).toContain('dodge');
    expect(g.player.hp).toBe(100);
    expect(g.player.z).not.toBe(z);
  });

  it('makes the third blow of a run wide and heavy, and throws them back', () => {
    const g = fight();
    const e = beside(g, 'glutton', 1.5);
    e.cd = 99; e.speed = 0; // it stays put and does not strike
    const blows: number[] = [];
    for (let i = 0; i < 150 && blows.length < 3; i++) {
      tap(g, { attack: true, aimX: 0, aimZ: 1 });
      for (const ev of g.events.splice(0)) if (ev.type === 'hit') blows.push(ev.amount);
    }
    expect(blows[2]).toBeGreaterThan(blows[0]);
    expect(e.kz).toBeGreaterThan(0);
    expect(e.stunT).toBeGreaterThan(0);
  });

  it('gives the sweep after the second dwelling: all round him, after a wind-up', () => {
    const early = fight(1);
    tap(early, { sweep: true });
    expect(early.player.sweepT).toBe(0);

    const g = fight(2);
    const front = beside(g, 'toad', 2), back = beside(g, 'toad', -2);
    front.cd = back.cd = 99;
    tap(g, { sweep: true });
    expect(front.hp).toBe(back.hp);
    const before = front.hp;
    run(g, 0.5);
    expect(front.hp).toBeLessThan(before);
    expect(back.hp).toBeLessThan(before);
    expect(back.stunT).toBeGreaterThan(0);
  });

  it('the Name drives back all round him, and costs the spirit that stillness gave', () => {
    const g = fight();
    const front = beside(g, 'toad', 3), back = beside(g, 'toad', -3);
    g.player.spirit = 40;
    tap(g, { name: true });
    expect(types(g)).not.toContain('name'); // not enough spirit
    g.player.spirit = 60;
    const before = front.hp;
    tap(g, { name: true });
    expect(g.player.spirit).toBeCloseTo(10, 0);
    expect(front.hp).toBeLessThan(before);
    expect(back.hp).toBeLessThan(before);
    expect(back.stunT).toBeGreaterThan(0);
    g.player.spirit = 100; g.events = [];
    tap(g, { name: true });
    expect(types(g)).not.toContain('name'); // not again at once
  });

  it('makes the vermin tougher further in', () => {
    const g = fight();
    const a = spawnEnemy(g, 'viper', 0, 0);
    g.depth = 3;
    const b = spawnEnemy(g, 'viper', 0, 0);
    expect(b.hp).toBeGreaterThan(a.hp);
    expect(b.dmg).toBeGreaterThan(a.dmg);
  });
});

describe('help that comes unasked', () => {
  const crowd = (g: Game, n: number) => {
    g.enemies = [];
    for (let i = 0; i < n; i++) { const e = spawnEnemy(g, 'viper', g.player.x + Math.sin(i) * 3, g.player.z + Math.cos(i) * 3); e.cd = 99; }
  };
  const helped = (g: Game, seconds: number, inp: Partial<Input> = {}) => {
    for (let t = 0; t < seconds; t += 1 / 60) { tap(g, inp); if (types(g).includes('help')) return true; }
    return false;
  };

  it('comes when he is overwhelmed, gives him room, and kills nothing', () => {
    const g = inDwelling();
    crowd(g, 7);
    g.help.cd = 0; g.player.hp = 20;
    expect(helped(g, 30)).toBe(true);
    expect(g.enemies.length).toBe(7);
    expect(g.enemies.every((e) => e.hp > 0 && e.stunT > 0)).toBe(true);
    expect(g.player.hp).toBeGreaterThan(20);
    expect(g.player.hp).toBeLessThan(100);
    expect(g.kills.staff + g.kills.word).toBe(0);
  });

  it('does not come for a few, and no key brings it', () => {
    const g = inDwelling();
    crowd(g, 2);
    g.help.cd = 0;
    for (const key of ['recollect', 'interact', 'word', 'attack', 'dodge', 'sweep', 'layDown'] as const) {
      expect(helped(g, 5, { [key]: true })).toBe(false);
    }
  });

  it('does not come twice close together, and not in the night', () => {
    const g = inDwelling();
    crowd(g, 7);
    g.help.cd = 0;
    expect(helped(g, 30)).toBe(true);
    g.events = [];
    crowd(g, 7);
    expect(helped(g, 60)).toBe(false);

    const n = inDwelling();
    crowd(n, 7);
    n.help.cd = 0; n.night.active = true;
    expect(helped(n, 30)).toBe(false);
  });
});

describe('off the road', () => {
  const firstFind = (g: Game, kind: string) => g.finds.find((f) => FIND_BY_ID.get(f.id)!.kind === kind)!;
  const standAt = (g: Game, at: { x: number; z: number }) => { g.player.x = at.x + 0.5; g.player.z = at.z; };

  it('gives every ruin side rooms that can be reached and that the road does not need', () => {
    let withSides = 0;
    for (let seed = 1; seed <= 40; seed++) {
      const lv = generateDwelling(makeRng(seed));
      if (lv.sides.length) withSides++;
      const seen = new Set<number>();
      const stack = [[Math.floor(lv.spots.wayBack.x / CELL), Math.floor(lv.spots.wayBack.z / CELL)]];
      while (stack.length) {
        const [x, y] = stack.pop()!;
        if (seen.has(y * lv.w + x) || cellAt(lv, x, y) !== FLOOR) continue;
        seen.add(y * lv.w + x);
        stack.push([x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]);
      }
      for (const r of lv.sides) {
        const c = roomCentre(r);
        expect(seen.has(Math.floor(c.z / CELL) * lv.w + Math.floor(c.x / CELL))).toBe(true);
      }
    }
    expect(withSides).toBeGreaterThanOrEqual(36);
  });

  it('puts the dwelling\'s own finds on open floor, and reading one gives nothing but itself', () => {
    const g = inDwelling();
    expect(g.finds.length).toBeGreaterThan(0);
    for (const f of g.finds) {
      expect(FIND_BY_ID.get(f.id)!.depth).toBe(1);
      expect(cellAt(g.dwelling, Math.floor(f.x / CELL), Math.floor(f.z / CELL))).toBe(FLOOR);
    }
    const stone = firstFind(g, 'inscription');
    const before = JSON.stringify(stats(g));
    g.enemies = []; standAt(g, stone);
    tap(g);
    expect(g.prompt).toMatch(/cut in the stone/);
    g.events = [];
    tap(g, { interact: true });
    expect(g.events).toContainEqual({ type: 'find', id: stone.id });
    expect(g.found.has(stone.id)).toBe(true);
    expect(JSON.stringify(stats(g))).toBe(before);
    expect(g.finds).toContain(stone); // what is cut in stone stays where it is
  });

  it('lets a leaf be taken once, and keeps what was found through a save', () => {
    const g = inDwelling();
    const leaf = firstFind(g, 'leaf');
    g.enemies = []; standAt(g, leaf);
    tap(g, { interact: true });
    expect(g.finds).not.toContain(leaf);
    const again = newGame(3);
    expect(restore(again, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    expect(again.found.has(leaf.id)).toBe(true);
    const out = inDwellingFrom(again);
    expect(out.finds.some((f) => f.id === leaf.id)).toBe(false);
    expect(restore(newGame(3), { ...snapshot(g), found: ['not-a-find'] })).toBe(false);
  });

  it('leaves the sixth dwelling empty', () => {
    const g = inDwelling(7, 5);
    expect(g.finds.length).toBeGreaterThan(0);
    expect(g.finds.every((f) => f.id === 'niche')).toBe(true);
    standAt(g, g.finds[0]);
    tap(g, { interact: true });
    expect(g.prompt).toMatch(/nothing in it/);
    expect(g.found.size).toBe(0);
  });

  it('reads what was brought home at the lectern, and holds one last leaf until the end', () => {
    const g = newGame(7);
    g.found.add('castle'); g.found.add('brother1');
    const l = g.carmel.spots.lectern;
    g.player.x = l.x; g.player.z = l.z + 1;
    tap(g);
    expect(g.prompt).toMatch(/what was brought home/);
    tap(g, { layDown: true });
    tap(g, { layDown: true });
    expect(g.events.filter((e) => e.type === 'find').map((e) => (e as { id: string }).id).sort()).toEqual(['brother1', 'castle']);
    g.cleared = 6;
    tap(g);
    expect(g.prompt).toMatch(/folded leaf/);
    tap(g, { interact: true });
    expect(g.found.has('sister6')).toBe(true);
  });

  it('keeps an old creature in the furthest side room', () => {
    const g = inDwelling();
    g.enemies = [];
    const c = roomCentre(g.dwelling.sides[g.dwelling.sides.length - 1]);
    g.player.x = c.x; g.player.z = c.z + 3;
    tap(g);
    expect(types(g)).toContain('elder');
    expect(Math.max(...g.enemies.map((e) => e.scale))).toBeGreaterThan(1.5);
  });

  it('has Spanish for every find, and five leaves in his hand', () => {
    for (const f of FINDS) if (f.kind !== 'niche') expect(findsEs.includes(`${f.id}:`)).toBe(true);
    expect(HIS_LEAVES).toHaveLength(5);
  });
});

describe('dusk and the two nights', () => {
  const middle = (g: Game) => {
    const c = roomCentre(g.dwelling.rooms[Math.floor((g.dwelling.rooms.length - 1) / 2)]);
    g.player.x = c.x; g.player.z = c.z;
  };

  it('brings dusk half way in, with waves to fight and the gate lost until it lifts', () => {
    const g = inDwelling();
    middle(g);
    tap(g);
    expect(types(g)).toContain('dusk');
    g.enemies = [];
    g.player.hp = 1e6;
    run(g, 5);
    expect(g.enemies.length).toBeGreaterThan(0);
    expect(objective(g)).toMatch(/Hold out/);
    g.enemies = []; g.dusk.waveT = 1e9;
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.prompt).toMatch(/cannot be found/);
    expect(g.cleared).toBe(0);
    g.dusk.t = 0.01; g.events = [];
    tap(g);
    expect(types(g)).toContain('duskEnd');
    tap(g, { interact: true });
    expect(g.cleared).toBe(1);
    expect(DUSK_SECONDS).toBeGreaterThan(30);
  });

  it('has no dusk from the fourth dwelling on', () => {
    const g = inDwelling(7, 3);
    middle(g);
    tap(g);
    expect(types(g)).not.toContain('dusk');
  });

  it('fills the first night with creatures to fight and thoughts that must not be struck', () => {
    const g = nightGame();
    run(g, 6);
    expect(g.enemies.some((e) => e.kind === 'viper')).toBe(true);
    const viper = g.enemies.find((e) => e.kind === 'viper')!;
    const count = g.enemies.length;
    strike(g, viper, 999, 'staff');
    run(g, 0.05);
    expect(g.enemies.includes(viper)).toBe(false);
    expect(g.enemies.length).toBeLessThanOrEqual(count);
  });

  it('opens the way home only to one who follows the small flame', () => {
    const g = nightGame();
    g.enemies = []; g.night.waveT = 1e9;
    const back = g.dwelling.spots.wayBack;
    const start = { x: g.player.x, z: g.player.z };
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('dwelling');
    expect(g.prompt).toMatch(/dark/);

    g.player.x = start.x; g.player.z = start.z;
    g.night.t = WATCH_SECONDS - 0.01; g.events = [];
    tap(g);
    expect(types(g)).toContain('watch');
    const f = g.flame!;
    expect(f.path.length).toBeGreaterThan(5);

    // It waits for him when he does not come.
    run(g, 3);
    const waited = { x: f.x, z: f.z };
    run(g, 3);
    expect(Math.hypot(f.x - start.x, f.z - start.z)).toBeLessThan(8.5);
    expect([f.x, f.z]).toEqual([waited.x, waited.z]);

    // Going straight to the door without it does nothing.
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('dwelling');

    // It hides when he strikes a thought.
    g.player.x = f.x; g.player.z = f.z;
    const shade = spawnEnemy(g, 'shade', f.x + 1, f.z);
    strike(g, shade, 10, 'staff');
    expect(f.hideT).toBeGreaterThan(0);
    g.enemies = []; f.hideT = 0;

    // Followed, it comes to the doorway, and then the doorway opens.
    for (let i = 0; i < 60 * 120 && !f.arrived; i++) { g.player.x = f.x; g.player.z = f.z; g.player.hp = 100; g.enemies = []; tap(g); }
    expect(f.arrived).toBe(true);
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('carmel');
  });

  it('gives no way out by falling: he comes to where the night began', () => {
    const g = nightGame();
    g.night.t = 30;
    const start = g.dwelling.spots.narrowGate;
    g.player.x = start.x + 6; g.player.hp = 1;
    const v = spawnEnemy(g, 'shade', g.player.x + 0.5, g.player.z);
    v.cd = 0; g.events = [];
    run(g, 0.3);
    expect(types(g)).toContain('fall');
    expect(g.zone).toBe('dwelling');
    expect(g.night.active).toBe(true);
    expect(g.night.t).toBeLessThan(WATCH_SECONDS - 20); // the watch is still ahead of him
    expect(g.flame).toBeNull();
    expect(g.player.hp).toBeGreaterThan(30);
  });

  it('lets the thoughts follow him home, but not to his brother\'s side', () => {
    const g = nightGame();
    g.night.t = WATCH_SECONDS; g.night.waveT = 1e9; g.enemies = [];
    const back = g.dwelling.spots.wayBack;
    g.player.x = back.x; g.player.z = back.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('carmel');
    g.night.waveT = 0;
    run(g, 9);
    expect(g.enemies.length).toBeGreaterThan(0);
    expect(g.enemies.every((e) => e.kind === 'shade')).toBe(true);
    expect(objective(g)).toMatch(/followed you home/);

    const b = g.carmel.spots.brother;
    g.player.x = b.x + 1; g.player.z = b.z + 1; g.player.spirit = 40;
    for (const e of g.enemies) { e.x = g.player.x + 1; e.z = g.player.z; e.cd = 0; }
    run(g, 2);
    expect(g.player.spirit).toBe(40);
    run(g, TEND_SECONDS + 0.2, { interactHeld: true });
    expect(g.night.active).toBe(false);
    expect(g.enemies).toHaveLength(0);
  });

  it('lets a thought take the taste for prayer, but not beside a candle lit by day', () => {
    const g = nightGame();
    g.night.waveT = 1e9;
    g.enemies = g.enemies.filter((e) => e.kind === 'shade').slice(0, 1);
    const shade = g.enemies[0];
    shade.x = g.player.x + 1; shade.z = g.player.z; shade.cd = 0;
    g.player.spirit = 50; g.events = [];
    run(g, 0.5);
    expect(g.player.spirit).toBeLessThan(50);
    expect(g.player.doubtT).toBeGreaterThan(0); // and it stays with him a while
    const said = g.events.find((e) => e.type === 'thought') as { text: string };
    expect(THOUGHTS_DRY).toContain(said.text);

    g.stands.push({ x: g.player.x, z: g.player.z, lit: true });
    g.player.spirit = 50; shade.cd = 0;
    run(g, 3);
    expect(g.player.spirit).toBe(50);
  });

  it('takes his powers one at a time in the second night, and lets him fall until his feet are gone', () => {
    const g = inDwelling(7, 5);
    atNarrowGate(g);
    tap(g, { interact: true });
    expect(g.night2.fightT).toBe(NIGHT2_FIGHT);
    run(g, 3);
    expect(g.enemies.length).toBeGreaterThan(0);
    const x0 = g.player.x;
    run(g, 0.5, { moveX: 1 });
    expect(g.player.x).not.toBe(x0); // he can still move, at first

    // Falling early only starts the struggle again.
    g.player.hp = 1; g.events = [];
    for (const e of g.enemies) { e.x = g.player.x + 0.5; e.z = g.player.z; e.cd = 0; }
    run(g, 2);
    expect(types(g)).toContain('fall');
    expect(g.night2.active).toBe(true);
    expect(g.night2.falls).toBe(1);

    g.night2.fightT = TAKEN.staff - 1; // the staff is gone
    const v = spawnEnemy(g, 'viper', g.player.x + 1, g.player.z);
    const hp = v.hp;
    strike(g, v, 999, 'staff');
    expect(v.hp).toBe(hp);

    g.night2.fightT = TAKEN.feet - 1; // and now his feet
    const { x, z } = g.player;
    g.player.hp = 2; g.events = [];
    for (const e of g.enemies) { e.x = g.player.x + 0.5; e.z = g.player.z; e.cd = 0; }
    run(g, 1, { moveX: 1, dodge: true });
    expect([g.player.x, g.player.z]).toEqual([x, z]);
    expect(types(g)).not.toContain('fall');
    expect(g.player.hp).toBeGreaterThanOrEqual(1);

    run(g, TAKEN.feet);
    expect(types(g)).toContain('held');
    expect(g.night2.active).toBe(true);
    expect(g.enemies).toHaveLength(0);
  });
});

describe('trust, and the dark that comes back', () => {
  it('ends the second night\'s struggle for one who stops fighting and stays still', () => {
    const g = inDwelling(7, 5);
    atNarrowGate(g);
    tap(g, { interact: true });
    run(g, 50);
    expect(objective(g)).toMatch(/trust/);
    run(g, TRUST_SECONDS - 1, { recollect: true, attack: true }); // still fighting: that is not it
    expect(g.night2.fightT).toBeGreaterThan(0);
    run(g, TRUST_SECONDS - 1, { recollect: true });
    tap(g, { recollect: true, moveX: 1 }); // he flinches, and has to begin again
    run(g, TRUST_SECONDS - 1, { recollect: true });
    expect(g.night2.fightT).toBeGreaterThan(0);
    g.events = [];
    run(g, 1.2, { recollect: true });
    expect(types(g)).toEqual(expect.arrayContaining(['trust', 'held']));
    expect(g.night2.fightT).toBe(0);
    expect(NIGHT2_FIGHT).toBe(300);
    expect(WATCH_SECONDS).toBe(180);
  });

  it('brings the dark back for a while after the first night, at home too, and lifts it', () => {
    const before = newGame(7);
    before.dark.nextT = 0.01;
    run(before, 1);
    expect(before.dark.t).toBe(0); // not before the first night

    const g = newGame(7);
    g.cleared = 3; g.dark.nextT = 0.01;
    tap(g);
    expect(types(g)).toContain('darkFalls');
    expect(g.dark.t).toBeCloseTo(DARK_SECONDS, 0);
    g.player.hp = 1e6;
    run(g, 10);
    expect(g.enemies.length).toBeGreaterThan(0);
    expect(g.zone).toBe('carmel');
    for (let i = 0; i < 40; i++) { g.player.x = 6 + i; g.player.z = 12 + (i % 9) * 3; tap(g); } // wherever he walks at home
    expect(g.enemies.every((e) => e.kind === 'shade')).toBe(true); // nothing with teeth gets in
    expect(objective(g)).toMatch(/It will pass/);

    const left = g.dark.t;
    strike(g, g.enemies[0], 10, 'staff');
    expect(g.dark.t).toBeGreaterThan(left); // arguing with it makes it stay

    g.dark.t = 0.01; g.events = [];
    tap(g);
    expect(types(g)).toContain('darkLifts');
    expect(g.enemies).toHaveLength(0);
    expect(g.dark.nextT).toBeGreaterThan(100);
  });
});

describe('going back', () => {
  const atGate = (g: Game) => { const s = g.carmel.spots.gate; g.player.x = s.x; g.player.z = s.z; };
  const home = (g: Game) => {
    const b = g.dwelling.spots.wayBack;
    g.enemies = []; g.player.x = b.x; g.player.z = b.z;
    tap(g, { interact: true });
    expect(g.zone).toBe('carmel');
  };
  /** Goes out to a dwelling already passed, by choosing it at the gate. */
  const back = (g: Game, depth: number) => {
    atGate(g);
    for (let i = 0; i < 8 && g.dest !== depth; i++) tap(g, { layDown: true });
    expect(g.dest).toBe(depth);
    tap(g, { interact: true });
    expect([g.zone, g.depth, g.returning]).toEqual(['dwelling', depth, true]);
  };
  const ready = (cleared: number, seed = 5) => {
    const g = newGame(seed);
    g.cleared = cleared; g.dark.nextT = 1e9; g.brother.needT = 600; g.countGiven = true; g.servedUnseen = true;
    return g;
  };

  it('offers only the dwellings already passed, and the next one first', () => {
    const none = ready(0);
    atGate(none); tap(none); tap(none, { layDown: true });
    expect(none.dest).toBe(0);
    expect(none.prompt).not.toMatch(/X/);
    const g = ready(3);
    atGate(g); tap(g);
    expect(g.dest).toBe(0);
    const seen: number[] = [];
    for (let i = 0; i < 4; i++) { tap(g, { layDown: true }); seen.push(g.dest); }
    expect(seen).toEqual([1, 2, 3, 0]);
    tap(g, { interact: true });
    expect([g.depth, g.returning]).toEqual([4, false]);
    // X at the gate chooses; it does not also drop what he carries.
    const held = ready(2);
    held.relics.push({ id: 1, name: 'Ring', family: 'world', affixes: [{ stat: 'staff', value: 4, label: '+4 staff' }], cords: 1 });
    atGate(held); tap(held, { layDown: true });
    expect([held.relics.length, held.dest]).toEqual([1, 1]);
    const night = ready(2);
    night.night.active = true;
    atGate(night); tap(night, { layDown: true });
    expect(night.dest).toBe(0);
  });

  it('finds the same place each time, even after a reload, and leaves the road ahead alone', () => {
    const g = ready(0);
    atGate(g); tap(g, { interact: true });
    const first = Array.from(g.dwelling.cells), rooms = JSON.stringify(g.dwelling.rooms);
    home(g);
    g.cleared = 1; g.openT = 33; g.places[2] = 12345;
    for (let visit = 0; visit < 2; visit++) {
      back(g, 1);
      run(g, 0.5);
      expect(JSON.stringify(g.dwelling.rooms)).toBe(rooms);
      const opened = new Set(g.dwelling.sealed!.cells);
      first.forEach((c, i) => { if (!opened.has(i)) expect(g.dwelling.cells[i]).toBe(c); });
      home(g);
    }
    expect([g.cleared, g.openT, g.places[2]]).toEqual([1, 33, 12345]);
    const h = newGame(77);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true);
    h.dark.nextT = 1e9;
    back(h, 1);
    expect(JSON.stringify(h.dwelling.rooms)).toBe(rooms);
    expect([h.cleared, h.openT]).toEqual([g.cleared, g.openT]);
    // A save from before there was any going back.
    const old = JSON.parse(JSON.stringify(snapshot(ready(3)))); delete old.places; delete old.fates;
    const o = newGame(8);
    expect(restore(o, old)).toBe(true);
    o.dark.nextT = 1e9;
    back(o, 2);
    const once = JSON.stringify(o.dwelling.rooms);
    home(o); back(o, 2);
    expect(JSON.stringify(o.dwelling.rooms)).toBe(once);
    for (const bad of [{ places: 'x' }, { places: [1, 2] }, { places: [0, -1, 0, 0, 0, 0, 0] }, { fates: [0, 9, 0, 0, 0, 0, 0] }, { fates: {} }]) expect(restore(newGame(1), { ...old, ...bad })).toBe(false);
  });

  it('comes back to the second dwelling itself while its gate waits, after a visit elsewhere, a fall or a reload', () => {
    const waiting = () => {
      const g = ready(1);
      atGate(g); tap(g, { interact: true });
      g.dusk.done = true;
      atNarrowGate(g); g.enemies = []; tap(g);
      expect([g.depth, g.second.reachedGate]).toEqual([2, true]);
      const rooms = JSON.stringify(g.dwelling.rooms);
      home(g);
      return { g, rooms };
    };
    const onward = (g: Game, rooms: string) => {
      atGate(g); tap(g);
      tap(g, { interact: true });
      expect([g.zone, g.depth, g.returning]).toEqual(['dwelling', 2, false]);
      expect(JSON.stringify(g.dwelling.rooms)).toBe(rooms);
      const ids = g.finds.map((f) => f.id);
      expect(ids.length).toBeGreaterThan(0);
      for (const id of ids) expect(FIND_BY_ID.get(id)!.depth).toBe(2);
      expect(g.dusk.done).toBe(true); // he has already been through it
    };
    // Straight back out: nothing is made again, so a lit candle is still lit.
    const a = waiting();
    a.g.stands[0].lit = true;
    onward(a.g, a.rooms);
    expect(a.g.stands[0].lit).toBe(true);
    // By way of the first dwelling.
    const b = waiting();
    back(b.g, 1); home(b.g);
    onward(b.g, b.rooms);
    // By falling in the first dwelling.
    const c = waiting();
    back(c.g, 1);
    c.g.player.hp = 1; c.g.player.guardT = 0; c.g.help.cd = 1e9; c.g.enemies = [];
    spawnEnemy(c.g, 'viper', c.g.player.x + 0.8, c.g.player.z);
    for (let i = 0; i < 1200 && c.g.zone === 'dwelling'; i++) { c.g.player.hp = Math.min(c.g.player.hp, 1); tap(c.g); }
    expect([c.g.zone, c.g.deaths]).toEqual(['carmel', 1]);
    onward(c.g, c.rooms);
    // By a reload.
    const d = waiting();
    const h = newGame(91);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(d.g))))).toBe(true);
    h.dark.nextT = 1e9; h.brother.needT = 600;
    onward(h, d.rooms);
  });

  it('goes on with the watch of the first night after a reload, in the ruins, and does not skip it', () => {
    const load = (g: Game) => { const h = newGame(12); expect(restore(h, JSON.parse(JSON.stringify(snapshot(g))))).toBe(true); return h; };
    const g = nightGame();
    g.night.t = 70; g.night.falls = 1;
    const h = load(g);
    expect([h.night.active, h.night.t, h.night.falls, h.zone, h.depth]).toEqual([true, 70, 1, 'dwelling', 3]);
    expect(h.level).toBe(h.dwelling);
    const n = h.dwelling.spots.narrowGate, b = h.dwelling.spots.wayBack;
    expect([h.player.x, h.player.z]).toEqual([n.x, n.z]); // where the night began
    expect(h.enemies.some((e) => e.kind === 'shade')).toBe(true);
    // The way home is still dark, and reloading again and again gains nothing.
    h.enemies = []; h.player.x = b.x; h.player.z = b.z; h.player.guardT = 99;
    tap(h, { interact: true });
    expect([h.zone, h.prompt]).toEqual(['dwelling', 'The doorway home is dark.']);
    expect(load(load(h)).night.t).toBeCloseTo(h.night.t, 5);
    // The watch ends, and the flame comes, as if there had been no reload.
    h.night.t = WATCH_SECONDS - 0.05; h.events = [];
    run(h, 0.2);
    expect(types(h)).toContain('watch');
    expect(h.flame).not.toBeNull();
    // Once the watch is over he wakes at home, and so does one whose save is older than this.
    const over = nightGame(); over.night.t = WATCH_SECONDS + 5;
    expect([load(over).zone, load(over).brother.needs]).toEqual(['carmel', true]);
    const old = JSON.parse(JSON.stringify(snapshot(g))); delete old.nightT; delete old.nightFalls;
    const o = newGame(3);
    expect(restore(o, old)).toBe(true);
    expect([o.zone, o.night.active]).toEqual(['carmel', true]);
    for (const bad of [{ nightT: -1 }, { nightT: 'x' }, { nightT: null }, { nightFalls: 1.5 }, { nightFalls: -2 }]) {
      const keep = newGame(1), before = JSON.stringify(snapshot(keep));
      expect(restore(keep, { ...old, ...bad }), JSON.stringify(bad)).toBe(false);
      expect(JSON.stringify(snapshot(keep))).toBe(before);
    }
  });

  it('furnishes the third dwelling again when its night goes on after a reload', () => {
    const h = newGame(12);
    expect(restore(h, JSON.parse(JSON.stringify(snapshot(nightGame()))))).toBe(true);
    expect([h.night.active, h.depth]).toEqual([true, 3]);
    expect(h.stands.length).toBeGreaterThan(0);
    expect(h.finds.length).toBeGreaterThan(0);
    for (const f of h.finds) expect(FIND_BY_ID.get(f.id)!.depth).toBe(3);
  });

  it('ends a glimpse or a quiet when he goes home or the night falls, and the creatures move again', () => {
    const moves = (g: Game) => {
      g.enemies = [];
      const e = spawnEnemy(g, 'viper', g.player.x + 3, g.player.z);
      const x = e.x, z = e.z;
      run(g, 1);
      return Math.hypot(e.x - x, e.z - z) > 0.1;
    };
    const g = inDwelling(7, 2);
    g.countGiven = true; g.servedUnseen = true; g.dark.nextT = 1e9;
    g.glimpse.fates[3] = 2; g.glimpse.t = GLIMPSE_SECONDS;
    atNarrowGate(g); g.enemies = [];
    g.seenRooms.add(g.dwelling.rooms.length - 1);
    tap(g); tap(g, { interact: true });
    expect(g.night.active).toBe(true);
    expect(g.glimpse.t).toBe(0);
    expect(g.glimpse.fates[3]).toBe(2); // it has been; it does not come again
    expect(moves(g)).toBe(true);
    // At home nothing moves by day, but the dark that comes back can find him there.
    const h = ready(4);
    atGate(h); tap(h, { interact: true });
    h.glimpse.fates[5] = 2; h.glimpse.t = GLIMPSE_SECONDS;
    home(h);
    expect([h.glimpse.t, h.glimpse.fates[5]]).toEqual([0, 2]);
    h.dark.t = 30;
    expect(moves(h)).toBe(true);
    const q = ready(3);
    atGate(q); tap(q, { interact: true });
    q.quiet = { ...q.quiet, activeT: 12, came: true };
    home(q);
    expect([q.quiet.activeT, q.quiet.came]).toEqual([0, true]);
    q.dark.t = 30;
    expect(moves(q)).toBe(true);
  });

  it('teaches nothing twice: no gate, dusk, old creature, quiet or relics, and fewer creatures', () => {
    for (let depth = 1; depth <= 5; depth++) {
      const g = ready(5, 20 + depth);
      g.openT = 33;
      back(g, depth);
      g.glimpse.nextT = 1e9; g.quiet.nextT = 0.1;
      const n = g.dwelling.spots.narrowGate;
      let most = 0;
      for (let i = 1; i < g.dwelling.rooms.length - 1; i++) {
        const c = roomCentre(g.dwelling.rooms[i]);
        g.enemies = []; g.player.x = c.x; g.player.z = c.z; g.player.hp = 100;
        tap(g);
        most = Math.max(most, g.enemies.length);
        expect(g.enemies.every((e) => e.kind === 'viper')).toBe(true);
        for (const e of [...g.enemies]) strike(g, e, 999, 'staff');
      }
      expect(most).toBeLessThanOrEqual(6);
      for (const r of g.dwelling.sides) { const c = roomCentre(r); g.enemies = []; g.player.x = c.x; g.player.z = c.z; tap(g); }
      g.enemies = []; g.player.x = n.x; g.player.z = n.z;
      run(g, 2);
      expect(g.prompt).toMatch(/already been through/);
      tap(g, { interact: true });
      expect([g.zone, g.cleared, g.night.active, g.night2.active, g.drops.length]).toEqual(['dwelling', 5, false, false, 0]);
      expect(g.enemies.some((e) => e.kind === 'pride')).toBe(false);
      for (const t of ['dusk', 'elder', 'quiet', 'gateWaits', 'gateShut', 'cleared', 'call']) expect(types(g), `${depth} ${t}`).not.toContain(t);
      expect(g.openT).toBe(33); // time spent back here does not open the gate ahead
      expect(objective(g)).toMatch(/been here before/);
    }
  });

  it('has one walled-up arch in each dwelling, which opens on a room with something new only when he comes back', () => {
    for (let depth = 1; depth <= 5; depth++) for (let seed = 1; seed <= 120; seed++) {
      const lv = generateDwelling(makeRng(seed), depth), s = lv.sealed!, where = `dwelling ${depth}, seed ${seed}`;
      expect(s, where).not.toBeNull();
      const floorAt = (c: { x: number; z: number }) => cellAt(lv, Math.floor(c.x / CELL), Math.floor(c.z / CELL)) === FLOOR;
      expect(s.cells.every((i) => lv.cells[i] !== FLOOR), where).toBe(true);
      expect(floorAt(s.door), where).toBe(true); // he can stand in front of it
      expect(pathBetween(lv, lv.spots.wayBack, s.door).length, where).toBeGreaterThan(0);
      openSealed(lv);
      expect(floorAt(roomCentre(s.room)), where).toBe(true);
      expect(pathBetween(lv, lv.spots.wayBack, roomCentre(s.room)).length, where).toBeGreaterThan(0);
    }
    for (let depth = 1; depth <= 5; depth++) {
      const fresh = ready(depth - 1);
      atGate(fresh); tap(fresh, { interact: true });
      expect(fresh.finds.some((f) => FIND_BY_ID.get(f.id)!.again)).toBe(false);
      fresh.enemies = []; fresh.player.x = fresh.dwelling.sealed!.door.x; fresh.player.z = fresh.dwelling.sealed!.door.z;
      tap(fresh);
      expect(fresh.prompt).toMatch(/walled up/);
      const g = ready(5);
      back(g, depth);
      const news = g.finds.filter((f) => FIND_BY_ID.get(f.id)!.again);
      expect(news.length, `dwelling ${depth}`).toBeGreaterThan(0);
      const rm = g.dwelling.sealed!.room;
      for (const f of news) {
        const x = Math.floor(f.x / CELL), y = Math.floor(f.z / CELL);
        expect(cellAt(g.dwelling, x, y)).toBe(FLOOR);
        expect([x >= rm.x, x < rm.x + rm.w, y >= rm.y, y < rm.y + rm.h], `dwelling ${depth} ${f.id}`).toEqual([true, true, true, true]);
      }
    }
  });

  it('settles each dwelling\'s glimpse on the first visit, so going back brings no more of them', () => {
    const tally = (visits: number) => {
      let got = 0;
      for (let seed = 1; seed <= 240; seed++) {
        const g = ready(0, seed);
        atGate(g); tap(g, { interact: true });
        run(g, 1); g.enemies = [];
        for (let v = 0; v < visits; v++) {
          g.glimpse.nextT = Math.min(g.glimpse.nextT, 0.1);
          for (let i = 0; i < 60; i++) { g.enemies = []; tap(g); }
          if (g.glimpse.t > 0) { got++; g.glimpse.t = 0; }
          if (v < visits - 1) { home(g); g.cleared = 1; back(g, 1); }
        }
      }
      return got / 240;
    };
    const once = tally(1), often = tally(6);
    expect(once).toBeGreaterThan(0.35);
    expect(once).toBeLessThan(0.65);
    expect(often).toBe(once); // the very same games, gone back to five more times
  });

  it('gives a glimpse once, unasked, and it changes nothing', () => {
    const g = ready(0);
    atGate(g); tap(g, { interact: true });
    g.glimpse.fates[1] = 1; g.enemies = [];
    // Not while he strains for it, or among creatures, or at dusk, or if he has been hunting visions.
    const tryIt = () => { g.glimpse.nextT = 0.05; g.events = []; };
    tryIt(); run(g, 1, { recollect: true }); expect(g.glimpse.t).toBe(0);
    spawnEnemy(g, 'viper', g.player.x + 4, g.player.z); tryIt(); run(g, 0.5); expect(g.glimpse.t).toBe(0);
    g.enemies = []; g.dusk = { t: 20, waveT: 1e9, wave: 0, done: true }; tryIt(); run(g, 0.5); expect(g.glimpse.t).toBe(0);
    g.dusk.t = 0; g.vision.hunting = true; tryIt(); run(g, 0.5); expect(g.glimpse.t).toBe(0);
    g.vision.hunting = false; tryIt();
    const kept = JSON.stringify([g.relics, g.works, [...g.found], stats(g), g.vision, g.sixth]);
    run(g, 0.5);
    expect(g.glimpse.t).toBeGreaterThan(0);
    expect(g.glimpse.fates[1]).toBe(2);
    run(g, GLIMPSE_SECONDS + 1);
    expect(g.glimpse.t).toBe(0);
    expect(JSON.stringify([g.relics, g.works, [...g.found], stats(g), g.vision, g.sixth])).toBe(kept);
    g.glimpse.nextT = 0; run(g, 3);
    expect(g.glimpse.t).toBe(0);
    // The fourth has its quiet and the sixth its two lights: they have no glimpse.
    for (const cleared of [3, 5]) {
      const o = ready(cleared);
      atGate(o); tap(o, { interact: true });
      expect(o.glimpse.fates[cleared + 1]).toBe(0);
    }
  });
});

describe('the music', () => {
  const files = Object.keys(import.meta.glob('../public/audio/*.mp3')).map((f) => f.replace(/^.*\/|\.mp3$/g, ''));
  const used = new Set(Object.values(MUSIC).flatMap((m) => m.tracks.map((t) => t.file)));

  it('has every piece it names, uses every piece it has, and credits them all', () => {
    expect([...used].sort()).toEqual([...files].sort());
    for (const f of used) expect(credits, f).toContain(`\`${f}.mp3\``);
  });

  it('mixes calm music with the chant at home and in the ruins, and keeps to chant in prayer', () => {
    const names = (s: keyof typeof MUSIC) => MUSIC[s].tracks.map((t) => t.file);
    expect(names('prayer')).toEqual(['salve']);
    expect(names('carmel')).toContain('salve');
    expect(names('carmel').length).toBeGreaterThan(1);
    expect(names('ruins')).toContain('dies');
    expect(names('ruins').filter((f) => f !== 'dies').length).toBeGreaterThan(1);
    // A round goes through all of it and starts again; anything else stays where it is.
    let i = 0;
    const heard = names('carmel').map(() => { const f = names('carmel')[i]; i = nextTrack('carmel', i); return f; });
    expect(heard).toEqual(names('carmel'));
    expect(i).toBe(0);
    expect(nextTrack('night', 0)).toBe(0);
  });
});

describe('the volume', () => {
  it('reads what was kept, and falls back to its usual level when that makes no sense', () => {
    expect(readVolume('0.35')).toBe(0.35);
    expect(readVolume('0')).toBe(0); // silence is a choice, and is kept
    expect(readVolume('1')).toBe(1);
    for (const bad of [null, '', ' ', 'loud', 'NaN', '-1', '7', 'Infinity', '{}']) expect(readVolume(bad), String(bad)).toBe(USUAL_VOLUME);
    expect(USUAL_VOLUME).toBeGreaterThan(0);
    expect(USUAL_VOLUME).toBeLessThan(1);
  });
});

describe('the mirrors', () => {
  const faces = (lv: ReturnType<typeof generateDwelling>) => lv.mirrors;

  it('stand in a wall of every dwelling, facing a room on the road, and block nothing', () => {
    for (let depth = 1; depth <= 7; depth++) for (let seed = 1; seed <= (depth === 7 ? 1 : 60); seed++) {
      const lv = depth === 7 ? innermostRoom() : generateDwelling(makeRng(seed), depth), where = `${depth}/${seed}`;
      expect(faces(lv).length, where).toBe(depth === 3 ? 2 : 1);
      for (const m of faces(lv)) {
        expect(Math.abs(m.dx) + Math.abs(m.dz), where).toBe(1);
        const inX = Math.floor((m.x + m.dx * 0.5) / CELL), inY = Math.floor((m.z + m.dz * 0.5) / CELL);
        const wallX = Math.floor((m.x - m.dx * 0.5) / CELL), wallY = Math.floor((m.z - m.dz * 0.5) / CELL);
        expect(cellAt(lv, inX, inY), where).toBe(FLOOR);
        expect(cellAt(lv, wallX, wallY), where).not.toBe(FLOOR);
        expect(lv.rooms.some((q) => inX >= q.x && inX < q.x + q.w && inY >= q.y && inY < q.y + q.h), where).toBe(true);
        if (lv.sealed) {
          expect(lv.sealed.cells, where).not.toContain(wallY * lv.w + wallX);
          expect(Math.hypot(m.x - lv.sealed.arch.x, m.z - lv.sealed.arch.z), where).toBeGreaterThan(CELL * 1.5);
        }
        for (const spot of Object.values(lv.spots)) expect(Math.hypot(m.x - spot.x, m.z - spot.z), where).toBeGreaterThan(2.6);
      }
    }
  });

  it('are in the same place when he comes back, and match on the left and right in the third', () => {
    const a = generateDwelling(makeRng(9), 2), b = generateDwelling(makeRng(9), 2);
    openSealed(b);
    expect(b.mirrors).toEqual(a.mirrors);
    const three = generateDwelling(makeRng(1), 3), middle = (three.w * CELL) / 2 + (three.spots.narrowGate.x - (three.w * CELL) / 2);
    const [l, r] = three.mirrors;
    expect(l.z).toBe(r.z);
    expect(l.x + r.x).toBeCloseTo(middle * 2, 5);
  });

  it('show what the text says of them, and give nothing', () => {
    for (let depth = 1; depth <= 6; depth++) {
      const g = inDwelling(5, depth - 1);
      g.dark.nextT = 1e9; g.glimpse.nextT = 1e9; g.quiet.nextT = 1e9; g.sixth.nextT = 1e9; g.rapture.done = true; g.dusk.done = true;
      g.seenRooms = new Set(g.dwelling.rooms.map((_, i) => i)); g.enemies = []; g.finds = []; g.stands = [];
      const m = g.dwelling.mirrors[0];
      g.player.x = m.x + m.dx * 1.2; g.player.z = m.z + m.dz * 1.2;
      g.events = []; tap(g);
      expect(g.prompt, `${depth}`).toMatch(depth <= 2 ? /mist lies over it/ : /you are not in it/);
      // Everything that is kept, but for the clocks that always run.
      const kept = () => JSON.stringify([{ ...snapshot(g), needT: 0, waitT: 0, openT: 0 }, g.player.hp, stats(g), g.glimpse.fates]);
      const before = kept();
      tap(g, { interact: true });
      expect(types(g), `${depth}`).toEqual(['mirror']);
      expect(kept()).toBe(before);
      g.dark.t = 20; g.events = []; tap(g, { interact: true });
      expect(g.prompt).toBe('It is too dark to see into the mirror.');
      expect(types(g)).not.toContain('mirror');
    }
    for (const key of ['mirrorMist', 'mirrorClear', 'mirrorImage'] as const) {
      expect(QUOTES[key].source).toMatch(/Life|Interior Castle/);
      expect(QUOTES_ES[key].source).toMatch(/Vida|Moradas/);
    }
  });
});

describe('the picture on the screen', () => {
  it('draws as finely as the screen can show, up to a limit, and a lower one on phones', () => {
    expect(pixelRatioFor(1280, 720, 1, false)).toBe(1);
    expect(pixelRatioFor(800, 600, 2, false)).toBe(2);
    expect(pixelRatioFor(800, 600, 3, false)).toBe(2);
    const big = pixelRatioFor(2560, 1440, 2, false);
    expect(2560 * 1440 * big * big).toBeLessThanOrEqual(3.01e6);
    const phone = pixelRatioFor(390, 844, 3, true);
    expect(390 * 844 * phone * phone).toBeLessThanOrEqual(1.21e6);
    expect(phone).toBeGreaterThan(1.5); // the old way drew less than one
    expect(pixelRatioFor(0, 0, 2, false)).toBeGreaterThan(0);
  });

  it('draws a smaller picture when the game is slow, and goes back if that does not help', () => {
    const play = (cost: (scale: number) => number, frames = WINDOW * 12) => {
      const p = newPace();
      let changes = 0;
      for (let i = 0; i < frames; i++) if (keepPace(p, cost(SCALES[p.step]))) changes++;
      return { scale: SCALES[p.step], changes };
    };
    expect(play(() => 16.7)).toEqual({ scale: 1, changes: 0 });
    // Slow because of the number of pixels: it comes down only as far as it must.
    const heavy = play((s) => 40 * s * s);
    expect(heavy.scale).toBeLessThan(1);
    expect(40 * heavy.scale ** 2).toBeLessThanOrEqual(SLOW_MS);
    expect(heavy.scale).toBe(SCALES.find((s) => 40 * s * s <= SLOW_MS));
    // Held at 30 frames a second by the device: a smaller picture would change nothing.
    expect(play(() => 33.3).scale).toBe(1);
    // A long wait, such as another tab or a new dwelling being built, is not slowness.
    const p = newPace();
    for (let i = 0; i < WINDOW * 4; i++) expect(keepPace(p, i % 2 ? 16.7 : 2000)).toBe(false);
  });

  it('puts each thought where it covers no other, and keeps it on the screen', () => {
    for (const [w, h] of [[1280, 720], [390, 844]]) {
      const placed: { x: number; y: number; w: number; h: number }[] = [];
      for (let i = 0; i < 6; i++) {
        const box = { x: w / 2 + i * 4, y: h * 0.7 + i * 9, w: 200, h: 60 };
        const at = clearSpot(box, placed, w, h);
        const b = { ...box, ...at };
        expect(b.x).toBeGreaterThanOrEqual(0); expect(b.x + b.w).toBeLessThanOrEqual(w);
        expect(b.y).toBeGreaterThanOrEqual(0); expect(b.y + b.h).toBeLessThanOrEqual(h);
        for (const o of placed) expect(b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h).toBe(false);
        placed.push(b);
      }
    }
    // When its column is full it goes to one side: the map, a quotation and five thoughts, on a narrow screen.
    for (const [w, h, ui] of [
      [740, 941, [{ x: 545, y: 22, w: 176, h: 176 }, { x: 50, y: 735, w: 640, h: 140 }, { x: 270, y: 700, w: 200, h: 32 }]],
      [375, 812, [{ x: 251, y: 12, w: 112, h: 112 }, { x: 26, y: 400, w: 323, h: 130 }, { x: 26, y: 535, w: 323, h: 32 }]],
    ] as const) {
      const full: { x: number; y: number; w: number; h: number }[] = [...ui];
      for (let i = 0; i < 5; i++) {
        const box = { x: w * 0.5 + i * 3, y: h * 0.45, w: i % 2 ? 130 : 160, h: 86 };
        const b = { ...box, ...clearSpot(box, full, w, h) };
        expect(b.x >= 0 && b.x + b.w <= w && b.y >= 0 && b.y + b.h <= h).toBe(true);
        for (const o of full) expect(b.x < o.x + o.w && o.x < b.x + b.w && b.y < o.y + o.h && o.y < b.y + b.h, `${w} ${i}`).toBe(false);
        full.push(b);
      }
    }
    // With room to spare it stays where the one who says it stands.
    expect(clearSpot({ x: 300, y: 300, w: 200, h: 60 }, [], 1280, 720)).toEqual({ x: 300, y: 300 });
  });
});

describe('the Spanish text', () => {
  it('has every reading title and every label on the map', () => {
    const labels = [...hudSource.matchAll(/mark\([^;]*, '([a-z]+)'\)/g)].map((m) => m[1]);
    expect(labels).toContain('bench');
    const missing = [...READINGS.map((r) => r.title as string), ...labels]
      .filter((t) => !i18n.includes(`'${t}': `) && !i18n.includes(`"${t}": `));
    expect(missing).toEqual([]);
  });

  it('has a line for every fixed sentence the game shows', () => {
    const missing: string[] = [];
    const pieces = [', in the night.', 'one cord']; // parts of longer lines, covered by the rules with patterns
    const sources: [string, RegExp][] = [
      [gameSource, /(?:g\.prompt = |return |\? |: |ask: |after: |title: )'((?:[^'\\]|\\.)*[a-z] [a-z](?:[^'\\]|\\.)*)'/g],
      [mainSource, /(?:toast\(|textContent = |\? |: |fail\()'((?:[^'\\]|\\.)*[a-z] [a-z](?:[^'\\]|\\.)*)'/g],
    ];
    for (const [file, pattern] of sources) {
      for (const m of file.matchAll(pattern)) {
        const line = m[1].replace(/\\'/g, "'");
        if (!pieces.includes(line) && !i18n.includes(`'${line.replace(/'/g, "\\'")}'`) && !i18n.includes(`"${line}"`)) missing.push(line);
      }
    }
    expect(missing).toEqual([]);
  });
});

// Relics: every property gives power and ties one cord.
// Two families, after John's drawing of the Mount: goods of earth and goods
// of heaven. Both are attachments.

import type { Rng } from './rng';

export type Family = 'world' | 'favour';
export type Stat = 'staff' | 'word' | 'vigor' | 'haste' | 'solace';

export interface Affix { stat: Stat; value: number; label: string }
export interface Relic { id: number; name: string; family: Family; affixes: Affix[]; cords: number }
export type Bonus = Record<Stat, number>;

const AFFIXES: Record<Stat, { lo: number; hi: number; label: (v: number) => string }> = {
  staff: { lo: 4, hi: 10, label: (v) => `+${v} staff` },
  word: { lo: 5, hi: 12, label: (v) => `+${v} Word` },
  vigor: { lo: 10, hi: 30, label: (v) => `+${v} health` },
  haste: { lo: 4, hi: 10, label: (v) => `+${v}% pace` },
  solace: { lo: 4, hi: 10, label: (v) => `+${v} recollection` },
};
const STATS = Object.keys(AFFIXES) as Stat[];

const BASES: Record<Family, string[]> = {
  world: ['Iron Gauntlet', "Merchant's Ring", "Captain's Blade", 'Fur-lined Cloak', 'Purse of Reales'],
  favour: ['Sweetness in Prayer', 'Tears of Devotion', 'A Name for Holiness', 'Shelf of Spiritual Books', 'A Sign Asked For'],
};

export const DROP_CHANCE = 0.45;
export const MAX_RELICS = 4;

export function rollRelic(rng: Rng, id: number, depth: number): Relic {
  const family: Family = rng.chance(0.35) ? 'favour' : 'world';
  const r = rng.next();
  const count = r < 0.55 ? 1 : r < 0.88 ? 2 : 3;
  const pool = [...STATS];
  const affixes: Affix[] = [];
  for (let i = 0; i < count; i++) {
    const stat = pool.splice(rng.int(pool.length), 1)[0];
    const spec = AFFIXES[stat];
    const value = Math.round(rng.range(spec.lo, spec.hi) * (1 + 0.1 * depth));
    affixes.push({ stat, value, label: spec.label(value) });
  }
  const grade = count === 3 ? 'Splendid ' : count === 2 ? 'Fine ' : '';
  return { id, name: grade + rng.pick(BASES[family]), family, affixes, cords: affixes.length };
}

/** In the night nothing drops, whatever is struck. */
/** Relics thin out from the fourth dwelling and stop after it. */
export const dropChance = (depth: number): number => (depth <= 3 ? DROP_CHANCE : depth === 4 ? DROP_CHANCE * 0.35 : 0);

export function rollDrop(rng: Rng, opts: { night: boolean; id: number; depth: number }): Relic | null {
  if (opts.night || !rng.chance(dropChance(opts.depth))) return null;
  return rollRelic(rng, opts.id, opts.depth);
}

export function relicBonus(relics: readonly Relic[]): Bonus {
  const bonus: Bonus = { staff: 0, word: 0, vigor: 0, haste: 0, solace: 0 };
  for (const r of relics) for (const a of r.affixes) bonus[a.stat] += a.value;
  return bonus;
}

export const countCords = (relics: readonly Relic[]): number => relics.reduce((n, r) => n + r.cords, 0);

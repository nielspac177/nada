// How the cords weigh on the friar: a multiplier on walking pace
// (1 = unburdened).
//
// John says a slender cord holds the bird as surely as a stout one, so the
// first cord costs the most: one cord already takes an eighth of his pace,
// and each further cord adds only a little. The cost is gentle enough that
// laying relics down stays a choice; the narrow gate is what insists.
export function cordBurden(cords: number): number {
  if (cords <= 0) return 1;
  return Math.max(0.7, 0.88 - 0.02 * (cords - 1));
}

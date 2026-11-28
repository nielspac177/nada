// The guide appears when the friar is going the wrong way. Ignored three
// times, he falls silent. He returns when the friar turns of his own accord.

export type Fault = 'cords' | 'favours' | 'forcing' | 'striking' | 'faint' | 'counting' | 'straining' | 'avoiding' | 'seeking' | 'neglect';
export type Counsel = Fault | 'returned';
export type GuideEvent = 'appear' | 'vanish' | 'silenced' | 'returned';

export interface GuideState {
  silent: boolean;
  ignored: number;
  cooldown: number;
  active: { counsel: Counsel; t: number } | null;
}

export const APPEAR_SECONDS = 12;
export const COOLDOWN_SECONDS = 30;
export const IGNORED_LIMIT = 3;

export const newGuide = (): GuideState => ({ silent: false, ignored: 0, cooldown: 8, active: null });

/** `faults` lists what the friar is doing wrong right now, most urgent first. */
export function stepGuide(g: GuideState, faults: readonly Fault[], dt: number): GuideEvent | null {
  if (g.active) {
    g.active.t -= dt;
    if (g.active.t > 0) return null;
    const counsel = g.active.counsel;
    g.active = null;
    g.cooldown = COOLDOWN_SECONDS;
    if (counsel !== 'returned') {
      if (faults.includes(counsel)) {
        g.ignored++;
        if (g.ignored >= IGNORED_LIMIT) { g.silent = true; return 'silenced'; }
      } else {
        g.ignored = 0;
      }
    }
    return 'vanish';
  }
  g.cooldown -= dt;
  if (g.silent || g.cooldown > 0 || faults.length === 0) return null;
  g.active = { counsel: faults[0], t: APPEAR_SECONDS };
  return 'appear';
}

/** Call when the friar lays everything down or tends his brother unprompted. */
export function guideTurned(g: GuideState): GuideEvent | null {
  g.ignored = 0;
  if (!g.silent) return null;
  g.silent = false;
  g.active = { counsel: 'returned', t: APPEAR_SECONDS };
  return 'returned';
}

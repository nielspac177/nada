// How finely the picture is drawn. No three.js here, so that it can be tested alone.

/** The most points to draw in one frame, on a computer and on a phone or tablet. */
const MOST = 3e6, MOST_TOUCH = 1.2e6;

/** How many points to draw for each one the page counts. */
export function pixelRatioFor(width: number, height: number, device: number, touch: boolean): number {
  const area = Math.max(1, width) * Math.max(1, height);
  return Math.min(device, 2, Math.sqrt((touch ? MOST_TOUCH : MOST) / area));
}

/** How far the picture may be made smaller when the game is slow. */
export const SCALES = [1, 0.85, 0.7, 0.55] as const;
/** A frame that takes longer than this, on average, is slow: under about 40 a second. */
export const SLOW_MS = 25;
/** How many frames are timed before anything is decided. */
export const WINDOW = 90;
/** Longer than this is a pause (another tab, a dwelling being built) and not a slow frame. */
const PAUSE_MS = 500;

export interface Pace { step: number; count: number; sum: number; first: number; done: boolean }
export const newPace = (): Pace => ({ step: 0, count: 0, sum: 0, first: 0, done: false });

/** Counts one frame. True if the picture should now be drawn at `SCALES[pace.step]`. */
export function keepPace(p: Pace, ms: number): boolean {
  if (p.done || !(ms > 0) || ms > PAUSE_MS) return false;
  p.count++; p.sum += ms;
  if (p.count < WINDOW) return false;
  const average = p.sum / p.count;
  p.count = 0; p.sum = 0;
  if (average <= SLOW_MS) return false;
  if (p.step === 0) p.first = average;
  if (p.step < SCALES.length - 1) { p.step++; return true; }
  // As small as it goes, and still slow. If that was no help, the size was not the cause.
  p.done = true;
  if (average < p.first * 0.9) return false;
  p.step = 0;
  return true;
}

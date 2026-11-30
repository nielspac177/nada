// Finds room on the screen for a piece of text. No page here, so that it can be tested alone.

export interface Box { x: number; y: number; w: number; h: number }

const EDGE = 12, GAP = 6;

/** Where to put `box` so that it is on the screen and covers none of the others: as near as can be to where it was wanted. */
export function clearSpot(box: Box, others: readonly Box[], width: number, height: number): { x: number; y: number } {
  const x = Math.max(EDGE, Math.min(width - box.w - EDGE, box.x));
  const y = Math.max(EDGE, Math.min(height - box.h - EDGE, box.y));
  const free = (ax: number, ay: number) => others.every((o) => ax >= o.x + o.w + GAP || o.x >= ax + box.w + GAP || ay >= o.y + o.h + GAP || o.y >= ay + box.h + GAP);
  if (free(x, y)) return { x, y };
  // Against a side of one of the others, or an edge of the screen: whichever free place is nearest.
  const right = width - box.w - EDGE, low = height - box.h - EDGE;
  const xs = [x, EDGE, right, ...others.flatMap((o) => [o.x - box.w - GAP, o.x + o.w + GAP])].filter((v) => v >= EDGE && v <= right);
  const ys = [y, EDGE, low, ...others.flatMap((o) => [o.y - box.h - GAP, o.y + o.h + GAP])].filter((v) => v >= EDGE && v <= low);
  let best = { x, y }, nearest = Infinity;
  for (const ax of xs) for (const ay of ys) {
    const far = Math.hypot(ax - x, ay - y);
    if (far < nearest && free(ax, ay)) { best = { x: ax, y: ay }; nearest = far; }
  }
  return best; // with no room anywhere, where it was wanted
}

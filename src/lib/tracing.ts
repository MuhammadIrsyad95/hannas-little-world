/** Forgiving guided-path tracing. Coordinates are in a 100 x 100 box. */
export type Point = { x: number; y: number };
export type Stroke = Point[];

export const STEP = 3;
/** How far ahead (in resampled points) a finger may skip. Small enough that closed shapes cannot be jumped. */
export const LOOKAHEAD = 5;

export const dist = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);

/** Evenly spaced points along a polyline, keeping both ends. */
export function resample(path: Point[], step = STEP): Stroke {
  if (path.length < 2) return [...path];
  const out: Point[] = [path[0]];
  let carry = 0;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1];
    const b = path[i];
    const len = dist(a, b);
    let d = step - carry;
    while (d <= len) {
      const t = d / len;
      out.push({ x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t });
      d += step;
    }
    carry = (carry + len) % step;
  }
  const end = path[path.length - 1];
  if (dist(out[out.length - 1], end) > step / 3) out.push(end);
  else out[out.length - 1] = end;
  return out;
}

/**
 * Returns the new progress (number of points covered) after the finger is at `p`.
 * Progress only moves forward, and only when the finger is near the next part.
 */
export function advance(stroke: Stroke, progress: number, p: Point, tolerance: number): number {
  let next = progress;
  const limit = Math.min(stroke.length, progress + LOOKAHEAD);
  for (let i = progress; i < limit; i++) {
    if (dist(stroke[i], p) <= tolerance) next = i + 1;
  }
  return next;
}

/** Like `advance`, but interpolates from the previous finger position so fast swipes are not lost. */
export function advanceSegment(stroke: Stroke, progress: number, from: Point, to: Point, tolerance: number): number {
  const n = Math.max(1, Math.ceil(dist(from, to) / STEP));
  let cur = progress;
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    cur = advance(stroke, cur, { x: from.x + (to.x - from.x) * t, y: from.y + (to.y - from.y) * t }, tolerance);
  }
  return cur;
}

export const isStrokeDone = (stroke: Stroke, progress: number) => progress >= stroke.length - 1;

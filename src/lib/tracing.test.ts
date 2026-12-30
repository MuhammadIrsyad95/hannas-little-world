import { describe, expect, it } from "vitest";
import { advance, advanceSegment, isStrokeDone, resample, STEP, dist, type Stroke } from "./tracing";
import { LETTERS, LINES, SHAPES } from "./glyphs";
import { nextLevel } from "../store/useStore";

const all = [...LETTERS, ...LINES, ...SHAPES];

function follow(stroke: Stroke, offset = 0) {
  let progress = 0;
  let prev = stroke[0];
  for (const p of stroke) {
    const next = { x: p.x + offset, y: p.y + offset };
    progress = advanceSegment(stroke, progress, prev, next, 11);
    prev = next;
  }
  return progress;
}

describe("tracing", () => {
  it("resamples evenly and keeps both ends", () => {
    const s = resample([{ x: 0, y: 0 }, { x: 10, y: 0 }]);
    expect(s[0]).toEqual({ x: 0, y: 0 });
    expect(s[s.length - 1]).toEqual({ x: 10, y: 0 });
    s.slice(1).forEach((p, i) => expect(dist(p, s[i])).toBeLessThanOrEqual(STEP * 1.4));
  });

  it("has all 26 letters inside the box", () => {
    expect(LETTERS).toHaveLength(26);
    for (const g of all)
      for (const p of g.strokes.flat()) {
        expect(p.x).toBeGreaterThanOrEqual(5);
        expect(p.x).toBeLessThanOrEqual(95);
        expect(p.y).toBeGreaterThanOrEqual(5);
        expect(p.y).toBeLessThanOrEqual(95);
      }
  });

  it("completes every stroke when followed, even a bit off", () => {
    for (const g of all)
      for (const s of g.strokes) {
        expect(isStrokeDone(s, follow(s)), g.id).toBe(true);
        expect(isStrokeDone(s, follow(s, 4)), g.id).toBe(true);
      }
  });

  it("cannot finish a closed shape by tapping its start", () => {
    for (const g of [SHAPES[0], SHAPES[1], LETTERS.find((l) => l.id === "O")!]) {
      const s = g.strokes[0];
      expect(isStrokeDone(s, advance(s, 0, s[0], 14)), g.id).toBe(false);
    }
  });

  it("ignores touches far from the path", () => {
    const s = LINES[0].strokes[0];
    expect(advance(s, 0, { x: 50, y: 5 }, 14)).toBe(0);
  });
});

describe("adaptive level", () => {
  it("moves up on clean play, down after many mistakes, within 1..5", () => {
    expect(nextLevel(1, 0, 5)).toBe(2);
    expect(nextLevel(3, 0, 5)).toBe(4);
    expect(nextLevel(5, 0, 5)).toBe(5);
    expect(nextLevel(2, 3, 5)).toBe(2);
    expect(nextLevel(2, 8, 5)).toBe(1);
    expect(nextLevel(1, 8, 5)).toBe(1);
  });
});

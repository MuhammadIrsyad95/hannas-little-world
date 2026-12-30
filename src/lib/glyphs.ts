import { resample, type Point, type Stroke } from "./tracing";

/** Polyline from a flat list: L(x1, y1, x2, y2, ...) */
function L(...n: number[]): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i < n.length; i += 2) pts.push({ x: n[i], y: n[i + 1] });
  return pts;
}

/** Elliptical arc. Degrees, 0 = right, 90 = down (screen coordinates). */
function A(cx: number, cy: number, rx: number, ry: number, from: number, to: number): Point[] {
  const steps = Math.max(8, Math.ceil(Math.abs(to - from) / 6));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const a = ((from + ((to - from) * i) / steps) * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
}

const join = (...parts: Point[][]) => parts.flat();

// Uppercase letters, box 100x100, cap top 12, baseline 88. Strokes in writing order.
const RAW_LETTERS: Record<string, Point[][]> = {
  A: [L(50, 12, 22, 88), L(50, 12, 78, 88), L(33, 60, 67, 60)],
  B: [L(28, 12, 28, 88), join(L(28, 12, 50, 12), A(50, 30, 20, 18, -90, 90), L(28, 48)), join(L(28, 48, 52, 48), A(52, 68, 22, 20, -90, 90), L(28, 88))],
  C: [A(54, 50, 30, 38, -45, -315)],
  D: [L(28, 12, 28, 88), join(L(28, 12, 40, 12), A(40, 50, 34, 38, -90, 90), L(28, 88))],
  E: [L(30, 12, 30, 88), L(30, 12, 72, 12), L(30, 50, 65, 50), L(30, 88, 72, 88)],
  F: [L(30, 12, 30, 88), L(30, 12, 72, 12), L(30, 50, 65, 50)],
  G: [join(A(52, 50, 30, 38, -45, -360), L(58, 50))],
  H: [L(27, 12, 27, 88), L(73, 12, 73, 88), L(27, 50, 73, 50)],
  I: [L(50, 12, 50, 88), L(32, 12, 68, 12), L(32, 88, 68, 88)],
  J: [join(L(64, 12, 64, 66), A(45, 66, 19, 22, 0, 180)), L(46, 12, 80, 12)],
  K: [L(28, 12, 28, 88), L(72, 12, 28, 54), L(42, 41, 74, 88)],
  L: [L(32, 12, 32, 88, 74, 88)],
  M: [L(20, 88, 20, 12), L(20, 12, 50, 56, 80, 12), L(80, 12, 80, 88)],
  N: [L(26, 88, 26, 12), L(26, 12, 74, 88), L(74, 88, 74, 12)],
  O: [A(50, 50, 31, 38, -90, -450)],
  P: [L(30, 12, 30, 88), join(L(30, 12, 52, 12), A(52, 32, 22, 20, -90, 90), L(30, 52))],
  Q: [A(50, 48, 31, 36, -90, -450), L(58, 64, 82, 90)],
  R: [L(30, 12, 30, 88), join(L(30, 12, 52, 12), A(52, 31, 21, 19, -90, 90), L(30, 50)), L(48, 50, 74, 88)],
  S: [join(A(50, 31, 22, 19, -20, -270), A(50, 69, 23, 19, -90, 160))],
  T: [L(50, 12, 50, 88), L(22, 12, 78, 12)],
  U: [join(L(26, 12, 26, 62), A(50, 62, 24, 26, 180, 0), L(74, 12))],
  V: [L(22, 12, 50, 88, 78, 12)],
  W: [L(14, 12, 31, 88, 50, 32, 69, 88, 86, 12)],
  X: [L(25, 12, 75, 88), L(75, 12, 25, 88)],
  Y: [L(24, 12, 50, 50), L(76, 12, 50, 50), L(50, 50, 50, 88)],
  Z: [L(26, 12, 74, 12, 26, 88, 74, 88)],
};

export type Glyph = { id: string; label: string; say: string; strokes: Stroke[] };

const glyph = (id: string, label: string, say: string, raw: Point[][]): Glyph => ({
  id,
  label,
  say,
  strokes: raw.map((s) => resample(s)),
});

export const LETTERS: Glyph[] = Object.entries(RAW_LETTERS).map(([ch, raw]) =>
  glyph(ch, ch, `Huruf ${ch.toLowerCase()}`, raw),
);

export const getLetter = (ch: string) => LETTERS.find((g) => g.id === ch)!;

// Digits, same box as the letters.
const RAW_DIGITS: Record<string, Point[][]> = {
  0: [A(50, 50, 24, 38, -90, -450)],
  1: [L(34, 30, 54, 12, 54, 88)],
  2: [join(A(50, 33, 22, 21, 180, 390), L(28, 88, 74, 88))],
  3: [join(A(48, 31, 20, 19, 200, 450), A(48, 69, 22, 19, -90, 160))],
  4: [L(58, 12, 24, 64, 80, 64), L(64, 36, 64, 88)],
  5: [join(L(70, 12, 36, 12, 32, 48), A(50, 65, 24, 23, -140, 140))],
  6: [join(L(64, 12, 44, 32, 32, 52), A(50, 66, 22, 22, 180, -180))],
  7: [L(26, 12, 74, 12, 42, 88)],
  8: [join(A(50, 31, 19, 19, -90, -270), A(50, 69, 22, 19, -90, 270), A(50, 31, 19, 19, 90, -90))],
  9: [join(A(48, 34, 22, 22, 0, -360), L(70, 34, 68, 88))],
};

export const getDigit = (d: string) => glyph(d, d, `Angka ${d}`, RAW_DIGITS[d]);

const wave = Array.from({ length: 61 }, (_, i) => ({ x: 10 + (i * 80) / 60, y: 50 - Math.sin((i / 60) * Math.PI * 4) * 18 }));

export const LINES: Glyph[] = [
  glyph("datar", "➡️", "Garis lurus ke samping", [L(10, 50, 90, 50)]),
  glyph("tegak", "⬇️", "Garis lurus ke bawah", [L(50, 10, 50, 90)]),
  glyph("miring", "↘️", "Garis miring", [L(18, 18, 82, 82)]),
  glyph("lengkung", "🌈", "Garis lengkung", [A(50, 72, 38, 46, 180, 360)]),
  glyph("zigzag", "⚡", "Garis zig zag", [L(10, 66, 30, 34, 50, 66, 70, 34, 90, 66)]),
  glyph("ombak", "🌊", "Garis ombak", [wave]),
];

export const SHAPES: Glyph[] = [
  glyph("lingkaran", "⚪", "Lingkaran", [A(50, 50, 36, 36, -90, 270)]),
  glyph("persegi", "⬜", "Persegi", [L(18, 18, 82, 18, 82, 82, 18, 82, 18, 18)]),
  glyph("segitiga", "🔺", "Segitiga", [L(50, 14, 86, 82, 14, 82, 50, 14)]),
  glyph("hati", "❤️", "Hati", [join(A(32, 37, 18, 18, 0, -180), L(14, 37, 16, 50, 50, 86)), join(A(68, 37, 18, 18, 180, 360), L(86, 37, 84, 50, 50, 86))]),
];

/** The child's name, traced letter by letter. */
export const NAME = "HANNA";

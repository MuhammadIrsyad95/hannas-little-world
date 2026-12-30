import type { AnimalName } from "@/audio/library";
import { getDigit, type Glyph } from "@/lib/glyphs";
import { resample } from "@/lib/tracing";

export const NUMBER_WORDS = [
  "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh",
  "sebelas", "dua belas", "tiga belas", "empat belas", "lima belas", "enam belas", "tujuh belas", "delapan belas", "sembilan belas", "dua puluh",
];

/** A number as one glyph: two-digit numbers put their digits side by side. */
export function numberGlyph(n: number): Glyph {
  const digits = [...String(n)];
  const strokes = digits.flatMap((d, i) =>
    getDigit(d).strokes.map((s) =>
      digits.length === 1 ? s : resample(s.map((p) => ({ x: 28 + i * 44 + (p.x - 50) * 0.62, y: 50 + (p.y - 50) * 0.8 }))),
    ),
  );
  return { id: String(n), label: String(n), say: `Angka ${NUMBER_WORDS[n - 1]}`, strokes };
}

export const WORDS: { word: string; picture: string; voice?: AnimalName }[] = [
  { word: "SAPI", picture: "🐄", voice: "cow" },
  { word: "BOLA", picture: "⚽" },
  { word: "BUKU", picture: "📘" },
  { word: "SUSU", picture: "🥛" },
  { word: "MATA", picture: "👁️" },
  { word: "ROTI", picture: "🍞" },
  { word: "IKAN", picture: "🐟" },
  { word: "KUDA", picture: "🐴" },
  { word: "BEBEK", picture: "🦆", voice: "duck" },
  { word: "AYAM", picture: "🐓", voice: "rooster" },
  { word: "KUCING", picture: "🐈", voice: "cat" },
];

// ---------- connect the dots ----------

export type DotPicture = { name: string; icon: string; closed: boolean; points: [number, number][] };

const pic = (name: string, icon: string, closed: boolean, ...n: number[]): DotPicture => ({
  name,
  icon,
  closed,
  points: Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]] as [number, number]),
});

/** Two pictures per level, with more dots at each level. */
export const DOT_PICTURES: DotPicture[][] = [
  [pic("segitiga", "🔺", true, 50, 14, 86, 80, 14, 80), pic("kotak", "🎁", true, 20, 20, 80, 20, 80, 80, 20, 80)],
  [
    pic("rumah", "🏠", true, 50, 10, 85, 42, 78, 85, 50, 85, 22, 85, 15, 42),
    pic("perahu", "⛵", true, 46, 10, 80, 56, 90, 66, 74, 86, 26, 86, 10, 66, 46, 66),
  ],
  [
    pic("bintang", "⭐", true, 50, 8, 61, 37, 93, 39, 68, 59, 77, 90, 50, 72, 23, 90, 32, 59, 7, 39, 39, 37),
    pic("pohon", "🌲", true, 50, 8, 72, 36, 62, 36, 84, 66, 58, 66, 58, 90, 42, 90, 42, 66, 16, 66, 38, 36, 28, 36),
  ],
  [
    pic("ikan", "🐟", true, 8, 30, 28, 46, 40, 30, 55, 24, 72, 28, 86, 40, 94, 52, 82, 64, 68, 74, 52, 76, 38, 68, 28, 56, 8, 74, 16, 52),
    pic("hati", "❤️", true, 50, 30, 62, 16, 78, 14, 90, 26, 92, 42, 84, 58, 68, 74, 50, 90, 32, 74, 16, 58, 8, 42, 10, 26, 22, 14, 38, 16),
  ],
  [
    pic("kucing", "🐈", true, 22, 10, 40, 27, 50, 25, 60, 27, 78, 10, 80, 30, 88, 44, 89, 58, 82, 73, 69, 84, 50, 89, 31, 84, 18, 73, 11, 58, 12, 44, 20, 30),
    pic("roket", "🚀", true, 50, 5, 62, 18, 68, 34, 68, 52, 84, 70, 84, 86, 66, 76, 60, 80, 66, 95, 50, 86, 34, 95, 40, 80, 34, 76, 16, 86, 16, 70, 32, 52, 32, 34, 38, 18),
  ],
];

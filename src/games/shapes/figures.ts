/** Pictures made of parts, in a 200 x 200 box. Each part is one draggable piece. */
export type Part =
  | { id: string; kind: "poly"; points: [number, number][]; color: string }
  | { id: string; kind: "circle"; cx: number; cy: number; r: number; color: string };

export type Figure = { name: string; parts: Part[] };

const poly = (id: string, color: string, ...n: number[]): Part => ({
  id,
  color,
  kind: "poly",
  points: Array.from({ length: n.length / 2 }, (_, i) => [n[i * 2], n[i * 2 + 1]] as [number, number]),
});
const circle = (id: string, color: string, cx: number, cy: number, r: number): Part => ({ id, color, kind: "circle", cx, cy, r });
const rect = (id: string, color: string, x: number, y: number, w: number, h: number) =>
  poly(id, color, x, y, x + w, y, x + w, y + h, x, y + h);

const RED = "#ff4d5e", YEL = "#ffd23f", BLU = "#3a9bf0", GRN = "#4cc366", ORG = "#ff9233", PUR = "#9b63e8", PNK = "#ff8fb3", BRN = "#a8714a";

// Ordered from few parts to many: level picks from this list.
export const TANGRAMS: Figure[] = [
  { name: "rumah", parts: [rect("a", YEL, 55, 90, 90, 90), poly("b", RED, 40, 90, 100, 30, 160, 90)] },
  { name: "perahu", parts: [poly("a", BRN, 30, 130, 170, 130, 140, 175, 60, 175), poly("b", RED, 95, 30, 95, 125, 35, 125), poly("c", BLU, 105, 55, 105, 125, 160, 125)] },
  {
    name: "pohon cemara",
    parts: [poly("a", GRN, 100, 15, 145, 70, 55, 70), poly("b", GRN, 100, 55, 160, 120, 40, 120), poly("c", GRN, 100, 100, 175, 165, 25, 165), rect("d", BRN, 85, 167, 30, 28)],
  },
  {
    name: "ikan",
    parts: [
      poly("a", ORG, 40, 100, 100, 45, 100, 100), poly("b", YEL, 40, 100, 100, 100, 100, 155), poly("c", BLU, 100, 45, 150, 100, 100, 100),
      poly("d", GRN, 100, 100, 150, 100, 100, 155), poly("e", RED, 150, 100, 190, 65, 190, 135),
    ],
  },
  {
    name: "roket",
    parts: [
      poly("a", RED, 100, 10, 130, 60, 70, 60), rect("b", BLU, 70, 62, 60, 40), rect("c", PUR, 70, 104, 60, 40),
      poly("d", ORG, 68, 110, 68, 150, 35, 165), poly("e", ORG, 132, 110, 132, 150, 165, 165), poly("f", YEL, 75, 146, 125, 146, 100, 192),
    ],
  },
];

export const CONSTRUCTIONS: Figure[] = [
  { name: "es krim", parts: [poly("a", BRN, 65, 100, 135, 100, 100, 185), circle("b", PNK, 100, 75, 40)] },
  { name: "mobil", parts: [rect("a", RED, 25, 95, 150, 50), poly("b", BLU, 60, 93, 80, 55, 130, 55, 150, 93), circle("c", PUR, 60, 155, 22), circle("d", PUR, 140, 155, 22)] },
  {
    name: "rumah",
    parts: [rect("a", YEL, 45, 90, 110, 95), poly("b", RED, 30, 88, 100, 25, 170, 88), rect("c", BRN, 62, 130, 32, 53), rect("d", BLU, 112, 110, 30, 30), circle("e", ORG, 170, 30, 20)],
  },
  {
    name: "bunga",
    parts: [
      rect("a", GRN, 94, 105, 12, 85), circle("b", PNK, 100, 40, 24), circle("c", RED, 62, 75, 24), circle("d", PUR, 138, 75, 24),
      circle("e", ORG, 100, 110, 20), circle("f", YEL, 100, 75, 24), poly("g", GRN, 110, 165, 160, 140, 140, 180),
    ],
  },
  {
    name: "robot",
    parts: [
      rect("a", BLU, 70, 25, 60, 50), rect("b", PUR, 60, 80, 80, 65), rect("c", ORG, 30, 82, 27, 55), rect("d", ORG, 143, 82, 27, 55),
      rect("e", GRN, 68, 148, 26, 45), rect("f", GRN, 106, 148, 26, 45), circle("g", YEL, 85, 48, 9), circle("h", YEL, 115, 48, 9),
    ],
  },
];

export const ANIMAL_FACES: Figure[] = [
  { name: "beruang", parts: [circle("a", BRN, 100, 115, 65), circle("b", BRN, 48, 55, 26), circle("c", BRN, 152, 55, 26)] },
  {
    name: "kucing",
    parts: [circle("a", ORG, 100, 115, 65), poly("b", ORG, 42, 85, 45, 20, 90, 55), poly("c", ORG, 158, 85, 155, 20, 110, 55), poly("d", PNK, 88, 122, 112, 122, 100, 138)],
  },
  {
    name: "katak",
    parts: [circle("a", GRN, 100, 120, 70), circle("b", GRN, 60, 48, 28), circle("c", GRN, 140, 48, 28), poly("d", RED, 65, 135, 135, 135, 100, 170), circle("e", YEL, 100, 100, 10)],
  },
  {
    name: "babi",
    parts: [
      circle("a", PNK, 100, 110, 70), poly("b", RED, 40, 70, 30, 20, 80, 45), poly("c", RED, 160, 70, 170, 20, 120, 45),
      circle("d", ORG, 100, 130, 28), circle("e", PUR, 75, 90, 10), circle("f", PUR, 125, 90, 10),
    ],
  },
  {
    name: "ayam",
    parts: [
      circle("a", YEL, 100, 115, 65), poly("b", RED, 75, 52, 85, 15, 100, 40, 115, 15, 125, 52), circle("c", PUR, 75, 100, 9),
      circle("d", PUR, 125, 100, 9), poly("e", ORG, 82, 118, 118, 118, 100, 145), poly("f", RED, 88, 150, 112, 150, 100, 172), poly("g", ORG, 70, 190, 85, 178, 100, 190),
    ],
  },
];

/** Where a finger should land. */
export function anchor(p: Part): [number, number] {
  if (p.kind === "circle") return [p.cx, p.cy];
  const n = p.points.length;
  return [p.points.reduce((s, q) => s + q[0], 0) / n, p.points.reduce((s, q) => s + q[1], 0) / n];
}

export function bounds(p: Part): [number, number, number, number] {
  if (p.kind === "circle") return [p.cx - p.r, p.cy - p.r, p.r * 2, p.r * 2];
  const xs = p.points.map((q) => q[0]);
  const ys = p.points.map((q) => q[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)];
}

/** Parts that look alike may go in each other's places. */
export function twinKey(p: Part) {
  if (p.kind === "circle") return `c${p.r}${p.color}`;
  const [x, y] = bounds(p);
  return `p${p.color}${p.points.map((q) => `${q[0] - x},${q[1] - y}`).join(";")}`;
}

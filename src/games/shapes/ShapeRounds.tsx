"use client";

import { useEffect, useState } from "react";
import { sample, shuffle } from "@/lib/random";
import { DragBoard, type Piece } from "../colorShape/DragBoard";
import { COLORS, SHAPE_DEFS, ShapeIcon } from "../colorShape/ShapeIcon";
import { Choices, Peek } from "../shared/Choices";
import type { RoundProps } from "../types";
import { anchor, ANIMAL_FACES, bounds, CONSTRUCTIONS, TANGRAMS, twinKey, type Figure, type Part } from "./figures";

// ---------- build a picture from parts (tangram, construction, animal puzzle) ----------

function rectSymmetry(part: Part) {
  if (part.kind !== "poly" || part.points.length !== 4) return 360;
  const upright = part.points.every(([x, y], i) => {
    const [nx, ny] = part.points[(i + 1) % 4];
    return x === nx || y === ny;
  });
  if (!upright) return 360;
  const [, , w, h] = bounds(part);
  return w === h ? 90 : 180;
}

function PartShape({ shape: part, ...rest }: { shape: Part } & React.SVGProps<SVGElement>) {
  const props = rest as Record<string, unknown>;
  return part.kind === "circle" ? (
    <circle cx={part.cx} cy={part.cy} r={part.r} {...props} />
  ) : (
    <polygon points={part.points.join(" ")} {...props} />
  );
}

/**
 * Levels: simplest to richest picture. Guides fade: 1-2 coloured outlines per part,
 * 3 grey outlines, 4 one shadow plus extra pieces, 5 shadow only and turned pieces.
 */
function FigureRound({ figures, prompt, level, demo, setPrompt, onSuccess, onMistake }: RoundProps & { figures: Figure[]; prompt: (name: string) => string }) {
  const [q] = useState(() => {
    const figure = figures[level - 1];
    const extras: Part[] = level >= 4 ? sample(figures.filter((f) => f !== figure).flatMap((f) => f.parts), level - 3) : [];
    const pieces: Piece[] = [
      ...figure.parts.map((p) => ({ part: p, id: p.id, target: twinKey(p) as string | null })),
      ...extras.map((p, i) => ({ part: p, id: `x${i}`, target: null })),
    ].map(({ part, id, target }) => {
      const [x, y, w, h] = bounds(part);
      return {
        id,
        target,
        label: "Potongan gambar",
        node: (
          <svg viewBox={`${x - 4} ${y - 4} ${w + 8} ${h + 8}`} width="100%" height="100%" style={{ pointerEvents: "none" }}>
            <PartShape shape={part} fill={part.color} />
          </svg>
        ),
        ...(level === 5 && part.kind === "poly" && { step: 90, turns: 1 + Math.floor(Math.random() * 3), symmetry: rectSymmetry(part) }),
      };
    });
    return { figure, pieces, order: shuffle(pieces.map((p) => p.id)) };
  });
  useEffect(() => setPrompt(prompt(q.figure.name)), [q, prompt, setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      pieces={q.pieces}
      trayOrder={q.order}
      renderTargets={(zone, placed) => (
        <svg viewBox="0 0 200 200" className="figure">
          {q.figure.parts.map((p) =>
            placed.has(p.id) ? (
              <PartShape key={p.id} shape={p} fill={p.color} stroke="#fff" strokeWidth={1.5} />
            ) : (
              <PartShape
                key={p.id}
                shape={p}
                {...zone(twinKey(p))}
                data-anchor={anchor(p).join(",")}
                fill={level <= 2 ? p.color : "#b9a9d6"}
                fillOpacity={level <= 2 ? 0.22 : 0.45}
                stroke={level <= 2 ? p.color : level === 3 ? "#8a74bd" : "#b9a9d6"}
                strokeWidth={level <= 3 ? 1.5 : 0.5}
                strokeDasharray={level <= 3 ? "4 3" : undefined}
              />
            ),
          )}
        </svg>
      )}
    />
  );
}

const tangramPrompt = (n: string) => `Susun potongan menjadi ${n}.`;
const buildPrompt = (n: string) => `Ayo buat gambar ${n}.`;
const facePrompt = (n: string) => `Lengkapi wajah ${n}.`;

export const TangramRound = (p: RoundProps) => <FigureRound {...p} figures={TANGRAMS} prompt={tangramPrompt} />;
export const ConstructionRound = (p: RoundProps) => <FigureRound {...p} figures={CONSTRUCTIONS} prompt={buildPrompt} />;
export const AnimalPuzzleRound = (p: RoundProps) => <FigureRound {...p} figures={ANIMAL_FACES} prompt={facePrompt} />;

// ---------- shape rotation ----------

const ODD_SHAPES: { id: string; d: string }[] = [
  { id: "L", d: "M20 10 H45 V65 H80 V90 H20 Z" },
  { id: "panah", d: "M50 8 L85 45 H65 V92 H35 V45 H15 Z" },
  { id: "sepatu", d: "M30 8 H60 V55 L92 65 V90 H30 Z" },
  { id: "bendera", d: "M20 8 H32 L85 30 L32 52 V92 H20 Z" },
  { id: "tangga", d: "M10 90 V65 H37 V40 H64 V15 H90 V90 Z" },
  { id: "rumah", d: "M10 45 L40 15 L58 33 V18 H74 V49 L90 65 V90 H10 Z" },
];

const Odd = ({ d, color, mirror }: { d: string; color: string; mirror?: boolean }) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" style={{ pointerEvents: "none", transform: mirror ? "scaleX(-1)" : undefined }}>
    <path d={d} fill={color} stroke="rgba(60,40,90,.25)" strokeWidth="3" />
  </svg>
);

/** Levels: 1, 2, 3 pieces turned in quarter turns; 4 = half-quarter turns; 5 = plus mirrored look-alikes. */
export function RotationRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const step = level >= 4 ? 45 : 90;
    const shapes = sample(ODD_SHAPES, [1, 2, 3, 3, 3][level - 1]);
    const colors = sample(COLORS, shapes.length);
    const pieces: Piece[] = shapes.map((s, i) => ({
      id: s.id,
      label: s.id,
      step,
      turns: 1 + Math.floor(Math.random() * (360 / step - 1)),
      node: <Odd d={s.d} color={colors[i].hex} />,
    }));
    if (level === 5)
      shapes.slice(0, 2).forEach((s, i) =>
        pieces.push({ id: `m${i}`, label: "bayangan cermin", target: null, step, turns: 0, node: <Odd d={s.d} color={colors[i].hex} mirror /> }),
      );
    return { shapes, colors, pieces, order: shuffle(pieces.map((p) => p.id)) };
  });
  useEffect(() => setPrompt("Putar sampai pas, lalu geser ke bayangannya."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      pieces={q.pieces}
      trayOrder={q.order}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {q.shapes.map((s, i) => (
            <div key={s.id} className="hole" {...zone(s.id)}>
              <Odd d={s.d} color={placed.has(s.id) ? q.colors[i].hex : "#b9a9d6"} />
            </div>
          ))}
        </div>
      )}
    />
  );
}

// ---------- silhouette puzzle ----------

const OBJECTS = ["🍎", "🚗", "⭐", "🌳", "✈️", "🍌", "⛵", "🔑", "☂️", "🚲", "🎸", "🦋", "🐘", "🦒", "🐢", "🐇"];
const LOOKALIKES = [["🚗", "🚕", "🚙", "🚌"], ["🍎", "🍅", "🍑", "🍊"], ["🐇", "🐈", "🐕", "🐿️"], ["✈️", "🚁", "🚀", "🛸"], ["🌳", "🌲", "🌴", "🌵"]];

const Silhouette = ({ e, filled }: { e: string; filled: boolean }) => <span className={filled ? "emoji" : "emoji shadow"}>{e}</span>;

/** Levels: 3, 4, 5 distinct shadows; 4 = look-alike outlines; 5 = tilted shadows plus extras. */
export function SilhouetteRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const group = sample(LOOKALIKES, 1)[0];
    const items = level >= 4 ? group : sample(OBJECTS, level + 2);
    const extras = level === 5 ? sample(OBJECTS.filter((o) => !items.includes(o)), 2) : [];
    const tilt = items.map(() => (level === 5 ? sample([-60, -35, 35, 60], 1)[0] : 0));
    return { items, extras, tilt, order: shuffle([...items, ...extras]) };
  });
  useEffect(() => setPrompt("Cocokkan benda dengan bayangannya."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      pieces={q.order.map((e) => ({ id: e, label: e, target: q.items.includes(e) ? e : null, node: <Silhouette e={e} filled /> }))}
      trayOrder={q.order}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {shuffleStable(q.items).map((e) => (
            <div key={e} className="hole" {...zone(e)}>
              <span style={{ display: "block", transform: `rotate(${placed.has(e) ? 0 : q.tilt[q.items.indexOf(e)]}deg)` }}>
                <Silhouette e={e} filled={placed.has(e)} />
              </span>
            </div>
          ))}
        </div>
      )}
    />
  );
}

/** A fixed re-ordering, so shadows are not in the same order as the tray on every render. */
const shuffleStable = <T,>(list: T[]) => [...list].reverse();

// ---------- missing piece ----------

type Tile = { shape: string; color: string; turn: number };
const tileKey = (t: Tile) => `${t.shape}-${t.color}-${t.turn}`;

const TileArt = ({ t }: { t: Tile }) => (
  <div style={{ transform: `rotate(${t.turn}deg)`, width: "100%", height: "100%" }}>
    <ShapeIcon shape={t.shape} color={t.color} />
  </div>
);

/**
 * The grid follows a rule; choose the tile(s) that are missing.
 * Levels: rows of one shape (2x2), 3x3, shape per row and colour per column,
 * turned tiles, then two holes.
 */
export function MissingPieceRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const n = level === 1 ? 2 : 3;
    const shapes = sample(level >= 4 ? ["segitiga", "hati", "bintang"] : SHAPE_DEFS.map((s) => s.id), n);
    const colors = sample(COLORS, 3).map((c) => c.hex);
    const grid: Tile[] = [];
    for (let r = 0; r < n; r++)
      for (let c = 0; c < n; c++)
        grid.push({ shape: shapes[r], color: level <= 2 ? colors[r] : colors[c], turn: level >= 4 ? c * 90 : 0 });
    const holes = sample(grid.map((_, i) => i), level === 5 ? 2 : 1).sort((a, b) => a - b);
    const answers = holes.map((h) => grid[h]);
    const wrong = new Map<string, Tile>();
    for (const a of answers) {
      for (const s of shapes) wrong.set(tileKey({ ...a, shape: s }), { ...a, shape: s });
      for (const c of colors) wrong.set(tileKey({ ...a, color: c }), { ...a, color: c });
      if (level >= 4) for (const t of [90, 180, 270]) wrong.set(tileKey({ ...a, turn: (a.turn + t) % 360 }), { ...a, turn: (a.turn + t) % 360 });
    }
    answers.forEach((a) => wrong.delete(tileKey(a)));
    const options = shuffle([...answers, ...sample([...wrong.values()], [1, 2, 3, 3, 3][level - 1])]);
    return { n, grid, holes, answers, options };
  });
  useEffect(
    () => setPrompt(level === 5 ? "Ada dua yang hilang. Pilih keduanya." : "Potongan mana yang hilang?"),
    [level, setPrompt],
  );

  return (
    <>
      <div className="tile-grid" style={{ gridTemplateColumns: `repeat(${q.n}, 1fr)` }}>
        {q.grid.map((t, i) => (
          <div key={i} className={q.holes.includes(i) ? "tile missing" : "tile"}>
            {q.holes.includes(i) ? <span>?</span> : <TileArt t={t} />}
          </div>
        ))}
      </div>
      <Choices
        compact
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        options={q.options.map((t) => ({
          key: tileKey(t),
          label: `${t.shape}`,
          correct: q.answers.some((a) => tileKey(a) === tileKey(t)),
          node: <TileArt t={t} />,
        }))}
      />
    </>
  );
}

// ---------- pattern builder ----------

const PATTERNS = [
  { unit: [0, 1], length: 4, blanks: 1, extra: 0 },
  { unit: [0, 1], length: 6, blanks: 2, extra: 1 },
  { unit: [0, 1, 2], length: 6, blanks: 2, extra: 0 },
  { unit: [0, 0, 1], length: 9, blanks: 3, extra: 1 },
  { unit: [0, 1, 1, 2], length: 8, blanks: 4, extra: 1 },
];

/** Levels: AB, AB with two gaps, ABC, AAB, ABBC with a model that hides. */
export function PatternRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const spec = PATTERNS[level - 1];
    const shapes = sample(SHAPE_DEFS, 4);
    const colors = sample(COLORS, 4);
    const kind = (i: number) => ({ shape: shapes[i].id, color: colors[i].hex });
    const row = Array.from({ length: spec.length }, (_, i) => spec.unit[i % spec.unit.length]);
    const gaps = Array.from({ length: spec.blanks }, (_, i) => spec.length - spec.blanks + i);
    const pieces: Piece[] = gaps.map((g) => ({
      id: `g${g}`,
      label: shapes[row[g]].name,
      target: `k${row[g]}`,
      node: <ShapeIcon {...kind(row[g])} />,
    }));
    for (let i = 0; i < spec.extra; i++)
      pieces.push({ id: `x${i}`, label: "lain", target: null, node: <ShapeIcon {...kind(3)} /> });
    return { spec, row, gaps, kind, pieces, order: shuffle(pieces.map((p) => p.id)) };
  });
  useEffect(() => setPrompt("Lanjutkan polanya."), [setPrompt]);

  return (
    <>
      {level === 5 && (
        <Peek className="model wide" seconds={5}>
          <div className="pattern">
            {q.spec.unit.map((u, i) => (
              <span key={i}>
                <ShapeIcon {...q.kind(u)} />
              </span>
            ))}
          </div>
        </Peek>
      )}
      <DragBoard
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        pieces={q.pieces}
        trayOrder={q.order}
        renderTargets={(zone, placed) => (
          <div className="pattern">
            {q.row.map((u, i) => {
              // Gaps that hold the same symbol accept any matching piece; fill left to right.
              const gap = q.gaps.indexOf(i);
              const sameBefore = q.gaps.slice(0, gap).filter((g) => q.row[g] === u).length;
              const filled = gap < 0 || q.gaps.filter((g) => q.row[g] === u && placed.has(`g${g}`)).length > sameBefore;
              return filled ? (
                <span key={i}>
                  <ShapeIcon {...q.kind(u)} />
                </span>
              ) : (
                <span key={i} className="gap" {...zone(`k${u}`)}>
                  ?
                </span>
              );
            })}
          </div>
        )}
      />
    </>
  );
}

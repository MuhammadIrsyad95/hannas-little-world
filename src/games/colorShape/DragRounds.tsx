"use client";

import { useEffect, useState } from "react";
import { sample, shuffle } from "@/lib/random";
import { Peek } from "../shared/Choices";
import type { RoundProps } from "../types";
import { DragBoard, type Piece } from "./DragBoard";
import { COLORS, SHAPE_DEFS, ShapeIcon } from "./ShapeIcon";

// Outermost arc first
const RAINBOW = ["merah", "oranye", "kuning", "hijau", "biru", "ungu"].map((id) => COLORS.find((c) => c.id === id)!);

const arc = (r: number) => `M ${200 - r} 200 A ${r} ${r} 0 0 1 ${200 + r} 200`;

/** Levels: 3, 4, 6 missing colours; 4 = no colour guides, copy a small model; 5 = the model hides. */
export function RainbowRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const missing = level >= 3 ? RAINBOW : sample(RAINBOW, level + 2);
    // At 4 and 5 the model is a freshly shuffled order, so it really has to be read.
    const colors = level >= 4 ? shuffle(RAINBOW) : RAINBOW;
    return { missing, colors, order: shuffle(missing.map((c) => c.id)) };
  });
  useEffect(
    () => setPrompt(level >= 4 ? "Lihat contohnya, lalu susun pelangi yang sama." : "Lengkapi pelanginya. Taruh warna yang sama."),
    [level, setPrompt],
  );

  return (
    <>
      {level >= 4 && (
        <Peek className="model" seconds={level === 5 ? 6 : undefined}>
          <svg viewBox="0 0 400 210">
            {q.colors.map((c, i) => (
              <path key={c.id} d={arc(185 - i * 28)} fill="none" stroke={c.hex} strokeWidth="28" />
            ))}
          </svg>
        </Peek>
      )}
      <DragBoard
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        trayOrder={q.order}
        pieces={q.missing.map((c) => ({ id: c.id, label: `Warna ${c.name}`, node: <ShapeIcon shape="lingkaran" color={c.hex} /> }))}
        renderTargets={(zone, placed) => (
          <svg viewBox="0 0 400 210" className="rainbow">
            {q.colors.map((c, i) => {
              const d = arc(185 - i * 28);
              const full = !q.missing.includes(c) || placed.has(c.id);
              return (
                <g key={c.id}>
                  <path
                    d={d}
                    fill="none"
                    stroke={full || level < 4 ? c.hex : "#cfc3e6"}
                    strokeWidth="27"
                    opacity={full ? 1 : level < 4 ? 0.22 : 0.5}
                  />
                  {!full && <path {...zone(c.id)} d={d} fill="none" stroke="transparent" strokeWidth="28" pointerEvents="stroke" />}
                </g>
              );
            })}
          </svg>
        )}
      />
    </>
  );
}

/** Levels: 3, 4 holes; 3 = 5 holes; 4 = extra shapes that do not fit; 5 = pieces must be turned first. */
export function ShapePuzzleRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const turnable = ["segitiga", "bintang", "hati", "persegi"];
    const pool = level === 5 ? SHAPE_DEFS.filter((s) => turnable.includes(s.id)) : SHAPE_DEFS;
    const holes = sample(pool, [3, 4, 5, 3, 4][level - 1]);
    const extras = level === 4 ? sample(SHAPE_DEFS.filter((s) => !holes.includes(s)), 2) : [];
    const colors = sample(COLORS, 6);
    const items = [...holes, ...extras].map((s, i) => ({ shape: s, color: colors[i % 6].hex }));
    const pieces: Piece[] = items.map((i) => ({
      id: i.shape.id,
      label: i.shape.name,
      target: holes.includes(i.shape) ? i.shape.id : null,
      node: <ShapeIcon shape={i.shape.id} color={i.color} />,
      ...(level === 5 && {
        step: 90,
        turns: 1 + Math.floor(Math.random() * 3),
        symmetry: i.shape.id === "persegi" ? 90 : 360,
      }),
    }));
    return { holes, items, pieces, order: shuffle(pieces.map((p) => p.id)) };
  });
  useEffect(
    () => setPrompt(level === 5 ? "Putar bentuknya, lalu masukkan ke tempatnya." : "Masukkan setiap bentuk ke tempatnya."),
    [level, setPrompt],
  );

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      trayOrder={q.order}
      pieces={q.pieces}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {q.holes.map((h) => (
            <div key={h.id} className="hole" {...zone(h.id)}>
              <ShapeIcon shape={h.id} color={placed.has(h.id) ? q.items.find((i) => i.shape === h)!.color : "#b9a9d6"} />
            </div>
          ))}
        </div>
      )}
    />
  );
}

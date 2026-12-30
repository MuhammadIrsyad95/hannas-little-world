"use client";

import { useEffect, useState } from "react";
import { sample, shuffle } from "@/lib/random";
import type { RoundProps } from "../types";
import { DragBoard } from "./DragBoard";
import { COLORS, SHAPE_DEFS, ShapeIcon } from "./ShapeIcon";

// Outermost arc first
const RAINBOW = ["merah", "oranye", "kuning", "hijau", "biru", "ungu"].map((id) => COLORS.find((c) => c.id === id)!);

export function RainbowRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const count = [3, 4, 6][level - 1];
    const missing = level === 3 ? RAINBOW : sample(RAINBOW, count);
    return { missing, order: shuffle(missing.map((c) => c.id)) };
  });
  useEffect(() => setPrompt("Lengkapi pelanginya. Taruh warna yang sama."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      trayOrder={q.order}
      pieces={q.missing.map((c) => ({
        id: c.id,
        label: `Warna ${c.name}`,
        node: <ShapeIcon shape="lingkaran" color={c.hex} />,
      }))}
      renderTargets={(zone, placed) => (
        <svg viewBox="0 0 400 210" className="rainbow">
          {RAINBOW.map((c, i) => {
            const r = 185 - i * 28;
            const d = `M ${200 - r} 200 A ${r} ${r} 0 0 1 ${200 + r} 200`;
            const isMissing = q.missing.includes(c);
            const full = !isMissing || placed.has(c.id);
            return (
              <g key={c.id}>
                <path d={d} fill="none" stroke={c.hex} strokeWidth="27" opacity={full ? 1 : 0.22} />
                {!full && <path {...zone(c.id)} d={d} fill="none" stroke="transparent" strokeWidth="28" pointerEvents="stroke" />}
              </g>
            );
          })}
        </svg>
      )}
    />
  );
}

export function ShapePuzzleRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const shapes = sample(SHAPE_DEFS, level + 2);
    const colors = sample(COLORS, level + 2);
    return {
      items: shapes.map((s, i) => ({ shape: s, color: colors[i].hex })),
      order: shuffle(shapes.map((s) => s.id)),
    };
  });
  useEffect(() => setPrompt("Masukkan setiap bentuk ke tempatnya."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      trayOrder={q.order}
      pieces={q.items.map((i) => ({
        id: i.shape.id,
        label: i.shape.name,
        node: <ShapeIcon shape={i.shape.id} color={i.color} />,
      }))}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {q.items.map((i) => (
            <div key={i.shape.id} className="hole" {...zone(i.shape.id)}>
              <ShapeIcon shape={i.shape.id} color={placed.has(i.shape.id) ? i.color : "#b9a9d6"} />
            </div>
          ))}
        </div>
      )}
    />
  );
}

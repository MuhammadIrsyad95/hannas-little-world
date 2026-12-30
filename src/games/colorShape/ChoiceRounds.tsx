"use client";

import { useEffect, useState, type ReactNode } from "react";
import { sample, shuffle } from "@/lib/random";
import type { RoundProps } from "../types";
import { COLORS, SHAPE_DEFS, ShapeIcon } from "./ShapeIcon";

type Option = { key: string; node: ReactNode; label: string; correct: boolean };

/** Tap-the-right-one. Wrong taps only wiggle; after two, the answer glows. */
function Choices({
  options,
  demo,
  onSuccess,
  onMistake,
  compact,
}: {
  options: Option[];
  demo: boolean;
  onSuccess: () => void;
  onMistake: () => void;
  compact?: boolean;
}) {
  const [wrong, setWrong] = useState(0);
  const [shaking, setShaking] = useState<string | null>(null);
  const [solved, setSolved] = useState(false);
  return (
    <div className={compact ? "choices compact" : "choices"}>
      {options.map((o) => (
        <button
          key={o.key}
          aria-label={o.label}
          className={[
            "choice",
            o.correct && (wrong >= 2 || demo) && !solved ? "hint" : "",
            shaking === o.key ? "shake" : "",
            solved && o.correct ? "correct" : "",
          ].join(" ")}
          onAnimationEnd={() => setShaking(null)}
          onClick={() => {
            if (solved) return;
            if (o.correct) {
              setSolved(true);
              onSuccess();
            } else {
              setShaking(o.key);
              setWrong((w) => w + 1);
              onMistake();
            }
          }}
        >
          {o.node}
          {o.correct && demo && !solved && <span className="hand">👆</span>}
        </button>
      ))}
    </div>
  );
}

export function ColorMatchRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const opts = sample(COLORS, level + 1);
    return { target: opts[0], options: shuffle(opts) };
  });
  useEffect(() => setPrompt(`Sentuh balon warna ${q.target.name}.`), [q, setPrompt]);
  return (
    <>
      <div className="sample" style={{ background: q.target.hex }} aria-label={`Contoh warna ${q.target.name}`} />
      <Choices
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        options={q.options.map((c) => ({
          key: c.id,
          label: `Balon ${c.name}`,
          correct: c.id === q.target.id,
          node: <ShapeIcon shape="balon" color={c.hex} />,
        }))}
      />
    </>
  );
}

export function ShapeMatchRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const opts = sample(SHAPE_DEFS, level + 1);
    return { target: opts[0], options: shuffle(opts), color: sample(COLORS, 1)[0].hex };
  });
  useEffect(() => setPrompt(`Cari bentuk ${q.target.name}.`), [q, setPrompt]);
  return (
    <>
      <div className="sample silhouette">
        <ShapeIcon shape={q.target.id} color="#6d5a94" />
      </div>
      <Choices
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        options={q.options.map((s) => ({
          key: s.id,
          label: s.name,
          correct: s.id === q.target.id,
          node: <ShapeIcon shape={s.id} color={q.color} />,
        }))}
      />
    </>
  );
}

export function FindObjectRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const [shape, otherShape, third] = sample(SHAPE_DEFS, 3);
    const [color, otherColor, thirdColor] = sample(COLORS, 3);
    const target = { shape, color };
    // Distractors share one feature with the target so both words matter.
    const pool = [
      { shape, color: otherColor },
      { shape: otherShape, color },
      { shape: otherShape, color: otherColor },
      { shape: third, color: thirdColor },
      { shape, color: thirdColor },
      { shape: third, color },
      { shape: third, color: otherColor },
    ];
    const count = [3, 5, 7][level - 1];
    return { target, all: shuffle([target, ...(level === 1 ? sample(pool.slice(2, 4), 2) : pool.slice(0, count))]) };
  });
  useEffect(() => setPrompt(`Cari ${q.target.shape.name} warna ${q.target.color.name}.`), [q, setPrompt]);
  return (
    <Choices
      compact
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      options={q.all.map((o) => ({
        key: `${o.shape.id}-${o.color.id}`,
        label: `${o.shape.name} ${o.color.name}`,
        correct: o === q.target,
        node: <ShapeIcon shape={o.shape.id} color={o.color.hex} />,
      }))}
    />
  );
}

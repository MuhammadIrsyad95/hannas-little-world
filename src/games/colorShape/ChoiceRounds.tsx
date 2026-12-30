"use client";

import { useEffect, useState } from "react";
import { sample, shuffle } from "@/lib/random";
import { Choices, Peek } from "../shared/Choices";
import type { RoundProps } from "../types";
import { COLORS, SHAPE_DEFS, ShapeIcon } from "./ShapeIcon";

/**
 * Levels: 2, 3, 4 balloons; 4 = remember the colour after it hides;
 * 5 = listen only and find both balloons of that colour among moving ones.
 */
export function ColorMatchRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const opts = sample(COLORS, [2, 3, 4, 4, 5][level - 1]);
    const target = opts[0];
    const balloons = level === 5 ? [...opts, target] : opts;
    return { target, options: shuffle(balloons.map((c, i) => ({ color: c, key: `${c.id}-${i}` }))) };
  });
  useEffect(
    () =>
      setPrompt(
        level === 5 ? `Dengarkan. Cari dua balon warna ${q.target.name}.` : `Sentuh balon warna ${q.target.name}.`,
      ),
    [q, level, setPrompt],
  );
  return (
    <>
      {level < 5 && (
        <Peek className="sample" seconds={level === 4 ? 2.5 : undefined}>
          <div className="fill" style={{ background: q.target.hex }} aria-label={`Contoh warna ${q.target.name}`} />
        </Peek>
      )}
      <div className={level === 5 ? "floating" : undefined}>
        <Choices
          demo={demo}
          onSuccess={onSuccess}
          onMistake={onMistake}
          options={q.options.map((o) => ({
            key: o.key,
            label: `Balon ${o.color.name}`,
            correct: o.color === q.target,
            node: <ShapeIcon shape="balon" color={o.color.hex} />,
          }))}
        />
      </div>
    </>
  );
}

/**
 * Levels: 2, 3, 4 shapes in one colour; 4 = every option has its own colour and is tilted;
 * 5 = the sample hides and must be remembered.
 */
export function ShapeMatchRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const opts = sample(SHAPE_DEFS, [2, 3, 4, 4, 5][level - 1]);
    const colors = sample(COLORS, 6);
    return {
      target: opts[0],
      options: shuffle(opts).map((s, i) => ({
        shape: s,
        color: level >= 4 ? colors[i % 6].hex : colors[0].hex,
        tilt: level >= 4 ? sample([-35, -20, 20, 35, 180], 1)[0] : 0,
      })),
    };
  });
  useEffect(
    () => setPrompt(level === 5 ? "Ingat bentuknya, lalu cari." : `Cari bentuk ${q.target.name}.`),
    [q, level, setPrompt],
  );
  return (
    <>
      <Peek className="sample silhouette" seconds={level === 5 ? 2.5 : undefined}>
        <ShapeIcon shape={q.target.id} color="#6d5a94" />
      </Peek>
      <Choices
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        options={q.options.map((o) => ({
          key: o.shape.id,
          label: o.shape.name,
          correct: o.shape === q.target,
          node: (
            <div style={{ transform: `rotate(${o.tilt}deg)`, width: "100%", height: "100%" }}>
              <ShapeIcon shape={o.shape.id} color={o.color} />
            </div>
          ),
        }))}
      />
    </>
  );
}

/**
 * Levels: among 3, 4, 6 shapes; 4 = find all of one shape (any colour);
 * 5 = find all with one shape AND colour, in mixed sizes.
 */
export function FindObjectRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const [shape, s2, s3] = sample(SHAPE_DEFS, 3);
    const [color, c2, c3] = sample(COLORS, 3);
    const distractors = [
      { shape, color: c2 },
      { shape: s2, color },
      { shape: s2, color: c2 },
      { shape: s3, color: c3 },
      { shape, color: c3 },
      { shape: s3, color },
      { shape: s2, color: c3 },
    ];
    const target = { shape, color };
    let items: { shape: (typeof SHAPE_DEFS)[number]; color: (typeof COLORS)[number] }[];
    if (level <= 3) items = [target, ...(level === 1 ? sample(distractors.slice(2, 4), 2) : distractors.slice(0, level === 2 ? 3 : 5))];
    else if (level === 4) items = [target, { shape, color: c2 }, { shape, color: c3 }, ...distractors.filter((d) => d.shape !== shape)];
    else items = [target, target, target, ...distractors];
    return {
      shape,
      color,
      items: shuffle(items).map((o, i) => ({ ...o, size: level === 5 ? [62, 80, 100][i % 3] : 100 })),
    };
  });
  useEffect(
    () =>
      setPrompt(
        level === 4
          ? `Cari semua ${q.shape.name}.`
          : level === 5
            ? `Cari semua ${q.shape.name} warna ${q.color.name}.`
            : `Cari ${q.shape.name} warna ${q.color.name}.`,
      ),
    [q, level, setPrompt],
  );
  return (
    <Choices
      compact
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      options={q.items.map((o, i) => ({
        key: `${i}`,
        label: `${o.shape.name} ${o.color.name}`,
        correct: o.shape === q.shape && (level === 4 || o.color === q.color),
        node: (
          <div style={{ width: `${o.size}%`, margin: "auto" }}>
            <ShapeIcon shape={o.shape.id} color={o.color.hex} />
          </div>
        ),
      }))}
    />
  );
}

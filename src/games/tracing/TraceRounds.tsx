"use client";

import { useEffect, useState } from "react";
import { getLetter, LINES, NAME, SHAPES, type Glyph } from "@/lib/glyphs";
import { sample } from "@/lib/random";
import type { RoundProps } from "../types";
import { TracePad } from "./TracePad";



function Trace({ glyph, prompt, ...p }: RoundProps & { glyph: Glyph; prompt: string }) {
  const { setPrompt } = p;
  useEffect(() => setPrompt(prompt), [prompt, setPrompt]);
  return <TracePad glyph={glyph} level={p.level} demo={p.demo} onDone={p.onSuccess} onStruggle={p.onMistake} />;
}

/** One queue per game session so rounds do not repeat. */
function makeQueue(source: () => Glyph[]) {
  let queue: Glyph[] = [];
  return (round: number) => {
    if (round === 0 || !queue.length) queue = source();
    return queue[round % queue.length];
  };
}

const lineQueue = makeQueue(() => sample(LINES.slice(0, 4), 4));
const hardLineQueue = makeQueue(() => [...sample(LINES.slice(0, 4), 2), ...LINES.slice(4)]);
const shapeQueue = makeQueue(() => sample(SHAPES, 3));

export function TraceLinesRound(p: RoundProps) {
  const [glyph] = useState(() => (p.level === 1 ? lineQueue : hardLineQueue)(p.round));
  return <Trace {...p} glyph={glyph} prompt={`Ikuti titik-titiknya. ${glyph.say}.`} />;
}

export function TraceShapesRound(p: RoundProps) {
  const [glyph] = useState(() => shapeQueue(p.round));
  return <Trace {...p} glyph={glyph} prompt={`Gambar bentuk ${glyph.say.toLowerCase()}.`} />;
}

export function TraceLetterRound(p: RoundProps) {
  const glyph = getLetter(p.variant ?? "A");
  return <Trace {...p} glyph={glyph} prompt={`Ayo tulis ${glyph.say.toLowerCase()}.`} />;
}

export function TraceNameRound(p: RoundProps) {
  const glyph = getLetter(NAME[p.round]);
  return (
    <div className="name-trace">
      <div className="name-row" aria-label={NAME}>
        {[...NAME].map((c, i) => (
          <span key={i} className={i < p.round ? "done" : i === p.round ? "now" : ""}>
            {c}
          </span>
        ))}
      </div>
      <Trace {...p} glyph={glyph} prompt={p.round === 0 ? "Ayo tulis namamu, Hanna. Mulai huruf H." : `Sekarang ${glyph.say.toLowerCase()}.`} />
    </div>
  );
}

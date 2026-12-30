"use client";

import { useEffect, useRef, useState } from "react";
import { playAnimal, playSfx, speak } from "@/audio/engine";
import { getLetter } from "@/lib/glyphs";
import { TracePad } from "../tracing/TracePad";
import type { RoundProps } from "../types";
import { DOT_PICTURES, NUMBER_WORDS, numberGlyph, WORDS } from "./data";

export function TraceNumberRound({ level, demo, variant, setPrompt, onSuccess, onMistake }: RoundProps) {
  const n = Number(variant ?? 1);
  const [glyph] = useState(() => numberGlyph(n));
  useEffect(() => setPrompt(`Ayo tulis angka ${NUMBER_WORDS[n - 1]}.`), [n, setPrompt]);
  return (
    <div className="name-trace">
      {/* something to count alongside the numeral */}
      <div className="count-dots" aria-label={`${n} benda`}>
        {Array.from({ length: n }, (_, i) => (
          <span key={i}>🍓</span>
        ))}
      </div>
      <TracePad glyph={glyph} level={level} demo={demo} onDone={onSuccess} onStruggle={onMistake} />
    </div>
  );
}

/** One round per letter. From level 4 the letters still to come are hidden. */
export function TraceWordRound({ round, level, demo, variant, setPrompt, onSuccess, onMistake }: RoundProps) {
  const entry = WORDS.find((w) => w.word === variant) ?? WORDS[0];
  const letter = entry.word[round];
  const glyph = getLetter(letter);
  useEffect(
    () => setPrompt(round === 0 ? `Ayo tulis kata ${entry.word.toLowerCase()}.` : `Sekarang huruf ${letter.toLowerCase()}.`),
    [round, letter, entry, setPrompt],
  );
  return (
    <div className="name-trace">
      <div className="name-row" aria-label={entry.word}>
        <span className="picture">{entry.picture}</span>
        {[...entry.word].map((c, i) => (
          <span key={i} className={i < round ? "done" : i === round ? "now" : ""}>
            {level >= 4 && i > round ? "?" : c}
          </span>
        ))}
      </div>
      <TracePad
        glyph={glyph}
        level={level}
        demo={demo}
        onStruggle={onMistake}
        onDone={() => {
          if (round === entry.word.length - 1 && entry.voice) playAnimal(entry.voice);
          onSuccess();
        }}
      />
    </div>
  );
}

// ---------- connect the dots ----------

/** Levels add dots; 4 and 5 no longer highlight the next one, and 5 adds unnumbered decoys. */
export function ConnectDotsRound({ round, level, setPrompt, onSuccess, onMistake }: RoundProps) {
  const picture = DOT_PICTURES[level - 1][round % 2];
  const [done, setDone] = useState(0);
  const [misses, setMisses] = useState(0);
  const svg = useRef<SVGSVGElement>(null);
  const finished = done === picture.points.length;
  const [decoys] = useState(() =>
    level < 5
      ? []
      : Array.from({ length: 40 }, () => [10 + Math.random() * 80, 10 + Math.random() * 80])
          .filter(([x, y]) => picture.points.every(([a, b]) => Math.hypot(a - x, b - y) > 11))
          .slice(0, 6),
  );
  useEffect(() => setPrompt("Hubungkan titik mulai dari angka satu."), [setPrompt]);

  function reach(e: React.PointerEvent, pressed: boolean) {
    if (finished || (!pressed && e.buttons === 0)) return;
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    const [x, y] = picture.points[done];
    if (Math.hypot(p.x - x, p.y - y) < 7) {
      const n = done + 1;
      setDone(n);
      setMisses(0);
      playSfx("bubble");
      if (n <= 20) speak(NUMBER_WORDS[n - 1]);
      if (n === picture.points.length) {
        playSfx("star");
        onSuccess();
      }
    } else if (pressed && picture.points.slice(done + 1).some(([a, b]) => Math.hypot(p.x - a, p.y - b) < 5)) {
      setMisses((v) => v + 1);
      onMistake();
    }
  }

  const path = picture.points.slice(0, done).join(" ");
  return (
    <svg
      ref={svg}
      viewBox="-6 -6 112 112"
      className="trace-canvas"
      onPointerDown={(e) => reach(e, true)}
      onPointerMove={(e) => reach(e, false)}
    >
      {finished ? (
        <>
          <polygon points={path} fill="#ffe48a" stroke="#ff9233" strokeWidth="2.5" strokeLinejoin="round" />
          <text x="50" y="55" fontSize="24" textAnchor="middle">
            {picture.icon}
          </text>
        </>
      ) : (
        <>
          <polyline points={path} fill="none" stroke="#3a9bf0" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          {decoys.map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2" fill="#c9b8e8" />
          ))}
          {picture.points.map(([x, y], i) => {
            const next = i === done && (level <= 3 || misses >= 2);
            return (
              <g key={i}>
                <circle cx={x} cy={y} r={next ? 5 : 3.6} fill={i < done ? "#4cc366" : next ? "#ffd23f" : "#8b6fe8"} className={next ? "dot-next" : undefined} />
                <text x={x} y={y + 1.5} fontSize="4.2" fontWeight="700" textAnchor="middle" fill={next ? "#46306b" : "#fff"}>
                  {i + 1}
                </text>
              </g>
            );
          })}
        </>
      )}
    </svg>
  );
}

// ---------- free drawing ----------

const INKS = ["#ff4d5e", "#ff9233", "#ffd23f", "#4cc366", "#3a9bf0", "#9b63e8", "#8a5a3a", "#2e2440"];
const STAMPS = ["⭐", "🌸", "🦋", "❤️", "🌳"];
const SIZE = 600;

const MISSIONS = [
  "Gambar apa saja yang kamu suka.",
  "Warnai di dalam bintang besar.",
  "Gambar kupu-kupu. Lihat, sisi satunya ikut tergambar!",
  "Lengkapi separuh rumah yang belum ada.",
  "Lihat contoh bunga, lalu gambar sendiri.",
];

function Guide({ level }: { level: number }) {
  const line = { fill: "none", stroke: "#b9a9d6", strokeWidth: 6, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 600 600" className="guide">
      {level === 2 && <path {...line} d="M300 50 L362 224 L546 230 L400 343 L452 520 L300 416 L148 520 L200 343 L54 230 L238 224 Z" />}
      {level === 3 && <path {...line} strokeDasharray="10 14" d="M300 40 V560" />}
      {level === 4 && (
        <>
          <path {...line} d="M300 90 L90 270 H130 V500 H300 M170 320 H240 V390 H170 Z" />
          <path {...line} strokeDasharray="8 14" d="M300 60 V540" />
        </>
      )}
    </svg>
  );
}

/** Missions: free, colour a shape, mirror drawing, finish the other half, copy a model. */
export function FreeDrawRound({ level, setPrompt, onSuccess }: RoundProps) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [ink, setInk] = useState(INKS[0]);
  const [width, setWidth] = useState(22);
  const [stamp, setStamp] = useState<string | null>(null);
  const last = useRef<Map<number, [number, number]>>(new Map());
  const drawn = useRef(0);
  const [enough, setEnough] = useState(false);
  useEffect(() => setPrompt(MISSIONS[level - 1]), [level, setPrompt]);

  const at = (e: React.PointerEvent): [number, number] => {
    const r = canvas.current!.getBoundingClientRect();
    return [((e.clientX - r.left) / r.width) * SIZE, ((e.clientY - r.top) / r.height) * SIZE];
  };

  function line(a: [number, number], b: [number, number]) {
    const g = canvas.current!.getContext("2d")!;
    g.lineCap = "round";
    g.lineWidth = width;
    g.strokeStyle = ink;
    const draw = (p: [number, number], q: [number, number]) => {
      g.beginPath();
      g.moveTo(...p);
      g.lineTo(q[0] + 0.01, q[1]);
      g.stroke();
    };
    draw(a, b);
    if (level === 3) draw([SIZE - a[0], a[1]], [SIZE - b[0], b[1]]);
    drawn.current += Math.hypot(b[0] - a[0], b[1] - a[1]) + 4;
    if (drawn.current > 250) setEnough(true);
  }

  return (
    <div className="draw">
      {level === 5 && <div className="model flower">🌷</div>}
      <div className="paper">
        <canvas
          ref={canvas}
          width={SIZE}
          height={SIZE}
          aria-label="Kertas gambar"
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            const p = at(e);
            if (stamp) {
              const g = canvas.current!.getContext("2d")!;
              g.font = "80px serif";
              g.textAlign = "center";
              g.textBaseline = "middle";
              g.fillText(stamp, ...p);
              playSfx("pop");
              drawn.current += 100;
              if (drawn.current > 250) setEnough(true);
              return;
            }
            last.current.set(e.pointerId, p);
            line(p, p);
          }}
          onPointerMove={(e) => {
            const prev = last.current.get(e.pointerId);
            if (!prev) return;
            const p = at(e);
            line(prev, p);
            last.current.set(e.pointerId, p);
          }}
          onPointerUp={(e) => last.current.delete(e.pointerId)}
          onPointerCancel={(e) => last.current.delete(e.pointerId)}
        />
        <Guide level={level} />
      </div>
      <div className="tools">
        {INKS.map((c) => (
          <button
            key={c}
            aria-label={`Warna ${c}`}
            className={ink === c && !stamp ? "swatch on" : "swatch"}
            style={{ background: c }}
            onClick={() => {
              setInk(c);
              setStamp(null);
              playSfx("tap");
            }}
          />
        ))}
      </div>
      <div className="tools">
        {[10, 22, 42].map((w) => (
          <button key={w} aria-label={`Kuas ${w}`} className={width === w && !stamp ? "tool on" : "tool"} onClick={() => { setWidth(w); setStamp(null); playSfx("tap"); }}>
            <i style={{ width: w * 0.7, height: w * 0.7 }} />
          </button>
        ))}
        <button aria-label="Penghapus" className={ink === "#ffffff" && !stamp ? "tool on" : "tool"} onClick={() => { setInk("#ffffff"); setStamp(null); playSfx("tap"); }}>
          🧽
        </button>
        {STAMPS.map((s) => (
          <button key={s} aria-label={`Cap ${s}`} className={stamp === s ? "tool on" : "tool"} onClick={() => { setStamp(s); playSfx("tap"); }}>
            {s}
          </button>
        ))}
        <button
          aria-label="Bersihkan kertas"
          className="tool"
          onClick={() => {
            canvas.current!.getContext("2d")!.clearRect(0, 0, SIZE, SIZE);
            drawn.current = 0;
            setEnough(false);
            playSfx("bubble");
          }}
        >
          🗑️
        </button>
      </div>
      <button className="big-btn" onClick={() => (enough ? onSuccess() : speak("Gambar dulu, ya."))}>
        ✅ Selesai
      </button>
    </div>
  );
}

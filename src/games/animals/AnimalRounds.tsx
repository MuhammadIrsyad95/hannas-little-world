"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { playAnimal, playSfx } from "@/audio/engine";
import { sample, shuffle } from "@/lib/random";
import { DragBoard, type Piece } from "../colorShape/DragBoard";
import { Choices, Peek } from "../shared/Choices";
import type { RoundProps } from "../types";
import { Animal, Baby, BABIES, FOODS, HABITATS, NAMES, Print, PRINTS, SOUND_ANIMALS, VOICES } from "./data";

/** Plays the recording for an animal, if there is one. */
const say = (e: string) => {
  const v = VOICES[e];
  if (v) playAnimal(v);
};

const ALL = Object.keys(NAMES).filter((e) => e !== "🐔");

// ---------- matching ----------

/** Levels: same animal from 2, from 4; 3 = from its shadow; 4 = from memory; 5 = memory card pairs. */
export function AnimalMatchRound(p: RoundProps) {
  return p.level === 5 ? <MemoryPairs {...p} /> : <FindSame {...p} />;
}

function FindSame({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const opts = sample(ALL, [2, 4, 4, 6][level - 1]);
    return { target: opts[0], options: shuffle(opts) };
  });
  useEffect(
    () =>
      setPrompt(
        level === 3 ? "Bayangan siapa ini?" : level === 4 ? "Ingat hewannya, lalu cari." : `Cari ${NAMES[q.target]} yang sama.`,
      ),
    [q, level, setPrompt],
  );
  return (
    <>
      <Peek className="sample silhouette" seconds={level === 4 ? 2.5 : undefined}>
        <Animal e={q.target} shadow={level === 3} />
      </Peek>
      <Choices
        compact
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        onPick={say}
        options={q.options.map((e) => ({ key: e, label: NAMES[e], correct: e === q.target, node: <Animal e={e} /> }))}
      />
    </>
  );
}

function MemoryPairs({ setPrompt, onSuccess, onMistake }: RoundProps) {
  const [cards] = useState(() => shuffle(sample(ALL, 4).flatMap((e) => [e, e])));
  const [open, setOpen] = useState<number[]>([]);
  const [found, setFound] = useState<string[]>([]);
  const misses = useRef(0);
  useEffect(() => setPrompt("Buka kartu dan cari pasangannya."), [setPrompt]);

  useEffect(() => {
    if (open.length !== 2) return;
    const [a, b] = open.map((i) => cards[i]);
    const t = setTimeout(
      () => {
        setOpen([]);
        // Exploring is part of the game; only many misses count.
        if (a !== b && ++misses.current > 5) onMistake();
        if (a === b) {
          say(a);
          const f = [...found, a];
          setFound(f);
          if (f.length === 4) onSuccess();
        }
      },
      a === b ? 400 : 1100,
    );
    return () => clearTimeout(t);
    // Only a change of the open cards should start this.
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="cards">
      {cards.map((e, i) => {
        const up = open.includes(i) || found.includes(e);
        return (
          <button
            key={i}
            className={up ? "card-tile up" : "card-tile"}
            aria-label={up ? NAMES[e] : "Kartu tertutup"}
            onClick={() => {
              if (up || open.length === 2) return;
              playSfx("bubble");
              setOpen([...open, i]);
            }}
          >
            {up ? <Animal e={e} /> : "🌱"}
          </button>
        );
      })}
    </div>
  );
}

// ---------- habitat ----------

/** Levels: 2 homes x 1, 2 homes x 2, 3 homes, 3 homes x 2 without names, 4 homes x 2. */
export function HabitatRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const homes = sample(HABITATS, [2, 2, 3, 3, 4][level - 1]);
    const each = [1, 2, 2, 2, 2][level - 1];
    const items = homes.flatMap((h) => sample(h.animals, each).map((e) => ({ e, home: h.id })));
    return { homes, items, order: shuffle(items.map((i) => i.e)) };
  });
  useEffect(() => setPrompt("Antar setiap hewan ke rumahnya."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      onPlace={say}
      pieces={q.items.map((i) => ({ id: i.e, label: NAMES[i.e], target: i.home, node: <Animal e={i.e} /> }))}
      trayOrder={q.order}
      renderTargets={(zone, placed) => (
        <div className="homes">
          {q.homes.map((h) => (
            <div key={h.id} className="home" style={{ background: h.color }} {...zone(h.id)}>
              <span className="home-icon">{h.icon}</span>
              {level < 4 && <b>{h.id}</b>}
              <span className="guests">
                {q.items
                  .filter((i) => i.home === h.id && placed.has(i.e))
                  .map((i) => (
                    <span key={i.e}>{i.e}</span>
                  ))}
              </span>
            </div>
          ))}
        </div>
      )}
    />
  );
}

// ---------- shared "feed / carry one thing to one animal" board ----------

function Pairs({
  round,
  zones,
  pieces,
}: {
  round: RoundProps;
  zones: { key: string; node: React.ReactNode; filled: React.ReactNode }[];
  pieces: Piece[];
}) {
  const [order] = useState(() => shuffle(pieces.map((p) => p.id)));
  return (
    <DragBoard
      demo={round.demo}
      onSuccess={round.onSuccess}
      onMistake={round.onMistake}
      onPlace={say}
      pieces={pieces}
      trayOrder={order}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {zones.map((z) => (
            <div key={z.key} className="hole friend" {...zone(z.key)}>
              {z.node}
              {pieces.some((p) => placed.has(p.id) && (p.target ?? p.id) === z.key) && <span className="given">{z.filled}</span>}
            </div>
          ))}
        </div>
      )}
    />
  );
}

/** Levels: 2, 3, 4 pairs; 4 = plus extra food; 5 = animals are shadows. */
export function FoodRound(p: RoundProps) {
  const { level, setPrompt } = p;
  const [q] = useState(() => {
    const chosen = sample(FOODS, [2, 3, 4, 4, 4][level - 1]);
    const extras = level >= 4 ? sample(FOODS.filter((f) => !chosen.includes(f)), 2) : [];
    return { chosen, extras };
  });
  useEffect(() => setPrompt("Beri makan setiap hewan."), [setPrompt]);
  return (
    <Pairs
      round={p}
      zones={q.chosen.map(([a, f]) => ({ key: a, node: <Animal e={a} shadow={level === 5} />, filled: f }))}
      pieces={[
        ...q.chosen.map(([a, f, name]) => ({ id: a, label: name, node: <Animal e={f} /> })),
        ...q.extras.map(([a, f, name]) => ({ id: a, label: name, target: null, node: <Animal e={f} /> })),
      ]}
    />
  );
}

/** Levels: 2, 3, 4 families; 4 = mothers are shadows; 5 = plus babies whose mother is not here. */
export function BabyRound(p: RoundProps) {
  const { level, setPrompt } = p;
  const [q] = useState(() => {
    const chosen = sample(BABIES, [2, 3, 4, 4, 4][level - 1]);
    const extras = level === 5 ? sample(BABIES.filter((b) => !chosen.includes(b)), 2) : [];
    return { chosen, extras };
  });
  useEffect(() => setPrompt("Antar anak hewan ke induknya."), [setPrompt]);
  return (
    <Pairs
      round={p}
      zones={q.chosen.map(([a]) => ({ key: a, node: <Animal e={a} shadow={level >= 4} />, filled: "💕" }))}
      pieces={[
        ...q.chosen.map(([a, b]) => ({ id: a, label: `anak ${NAMES[a]}`, node: <Baby adult={a} young={b} /> })),
        ...q.extras.map(([a, b]) => ({ id: a, label: `anak ${NAMES[a]}`, target: null, node: <Baby adult={a} young={b} /> })),
      ]}
    />
  );
}

// ---------- footprints ----------

/** Levels: 2, 3 prints; 3 = walking trails; 4 = 4 turned trails; 5 = hoof look-alikes plus extra animals. */
export function FootprintRound(p: RoundProps) {
  const { level, demo, setPrompt, onSuccess, onMistake } = p;
  const [q] = useState(() => {
    const all = Object.keys(PRINTS);
    const hoofs = ["🐄", "🐎", "🐐"];
    const chosen = level === 5 ? [...hoofs, ...sample(all.filter((e) => !hoofs.includes(e)), 1)] : sample(all, [2, 3, 3, 4][level - 1]);
    const extras = level === 5 ? sample(all.filter((e) => !chosen.includes(e)), 2) : [];
    const turns = chosen.map(() => (level >= 4 ? sample([-90, -45, 45, 90, 180], 1)[0] : 0));
    return { chosen, extras, turns, order: shuffle([...chosen, ...extras]) };
  });
  useEffect(() => setPrompt("Jejak siapa ini? Antar hewan ke jejaknya."), [setPrompt]);

  return (
    <DragBoard
      demo={demo}
      onSuccess={onSuccess}
      onMistake={onMistake}
      onPlace={say}
      pieces={q.order.map((e) => ({ id: e, label: NAMES[e], target: q.chosen.includes(e) ? e : null, node: <Animal e={e} /> }))}
      trayOrder={q.order}
      renderTargets={(zone, placed) => (
        <div className="holes">
          {q.chosen.map((e, i) => (
            <div key={e} className="hole trail" {...zone(e)}>
              {placed.has(e) ? (
                <Animal e={e} />
              ) : level >= 3 ? (
                [0, 1, 2].map((n) => (
                  <span key={n} className={`step step-${n}`}>
                    <Print e={e} turn={q.turns[i]} />
                  </span>
                ))
              ) : (
                <Print e={e} />
              )}
            </div>
          ))}
        </div>
      )}
    />
  );
}

// ---------- sounds ----------

/** Levels: choose from 2, 3, 4, 6 animals; 5 = two sounds in a row, tapped in order. */
export function AnimalSoundRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const options = sample(SOUND_ANIMALS, [2, 3, 4, 6, 6][level - 1]);
    const heard = options.slice(0, level === 5 ? 2 : 1);
    return { options: shuffle(options), heard };
  });
  const play = useCallback(() => q.heard.forEach((e, i) => setTimeout(() => say(e), i * 1900)), [q]);
  useEffect(() => {
    setPrompt(level === 5 ? "Dengarkan dua suara. Sentuh sesuai urutannya." : "Suara siapa ini?");
    const t = setTimeout(play, level === 5 ? 3600 : 1800);
    return () => clearTimeout(t);
  }, [level, play, setPrompt]);

  return (
    <>
      <button className="big-btn alt" onClick={play}>
        🔈 Dengar suaranya
      </button>
      <Choices
        compact
        demo={demo}
        onSuccess={onSuccess}
        onMistake={onMistake}
        order={level === 5 ? q.heard : undefined}
        onPick={say}
        options={q.options.map((e) => ({ key: e, label: NAMES[e], correct: q.heard.includes(e), node: <Animal e={e} /> }))}
      />
    </>
  );
}

// ---------- jigsaw ----------

const SCENES = [
  { hero: "🐄", sky: "#bfe6ff", ground: "#9fdc7f", extra: ["☀️", "🌻"] },
  { hero: "🐈", sky: "#ffe3f0", ground: "#d9b38c", extra: ["🌙", "🧶"] },
  { hero: "🐘", sky: "#fff0c2", ground: "#e8c877", extra: ["☀️", "🌴"] },
  { hero: "🦆", sky: "#d5f0ff", ground: "#6fc3f2", extra: ["☁️", "🌷"] },
  { hero: "🐢", sky: "#c9f2ea", ground: "#3fb5c9", extra: ["🐠", "🌿"] },
];

function SceneArt({ scene: s }: { scene: (typeof SCENES)[number] }) {
  return (
    <>
      <rect width="300" height="300" fill={s.sky} />
      <path d="M0 215 Q75 185 150 215 T300 210 V300 H0 Z" fill={s.ground} />
      <text x="150" y="165" fontSize="190" textAnchor="middle" dominantBaseline="middle">
        {s.hero}
      </text>
      <text x="48" y="52" fontSize="60" textAnchor="middle" dominantBaseline="middle">
        {s.extra[0]}
      </text>
      <text x="252" y="255" fontSize="64" textAnchor="middle" dominantBaseline="middle">
        {s.extra[1]}
      </text>
    </>
  );
}

/** One tile: a window onto the whole scene. */
function Crop({
  scene,
  tile,
  w,
  h,
  ...rest
}: { scene: (typeof SCENES)[number]; tile: { x: number; y: number }; w: number; h: number } & React.SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox={`${tile.x} ${tile.y} ${w} ${h}`} {...rest} style={{ pointerEvents: "none" }}>
      <SceneArt scene={scene} />
    </svg>
  );
}

const GRIDS = [
  { cols: 2, rows: 1 },
  { cols: 2, rows: 2 },
  { cols: 3, rows: 2 },
  { cols: 3, rows: 3 },
  { cols: 3, rows: 3 },
];

/** Levels: 2, 4, 6, 9 pieces with a fading guide picture; 5 = 9 pieces that must also be turned. */
export function JigsawRound({ level, demo, setPrompt, onSuccess, onMistake }: RoundProps) {
  const [q] = useState(() => {
    const scene = sample(SCENES, 1)[0];
    const { cols, rows } = GRIDS[level - 1];
    const w = 300 / cols;
    const h = 300 / rows;
    const tiles = Array.from({ length: cols * rows }, (_, i) => ({ id: `t${i}`, x: (i % cols) * w, y: Math.floor(i / cols) * h }));
    return { scene, w, h, tiles, order: shuffle(tiles.map((t) => t.id)), turns: tiles.map(() => Math.floor(Math.random() * 4)) };
  });
  useEffect(
    () => setPrompt(level === 5 ? "Putar dan susun gambarnya." : `Susun gambar ${NAMES[q.scene.hero]}.`),
    [q, level, setPrompt],
  );

  return (
    <>
      {level >= 4 && (
        <div className="model">
          <svg viewBox="0 0 300 300">
            <SceneArt scene={q.scene} />
          </svg>
        </div>
      )}
      <DragBoard
        demo={demo}
        onSuccess={() => {
          say(q.scene.hero);
          onSuccess();
        }}
        onMistake={onMistake}
        pieces={q.tiles.map((t, i) => ({
          id: t.id,
          label: `Potongan ${i + 1}`,
          node: <Crop scene={q.scene} tile={t} w={q.w} h={q.h} width="100%" height="100%" />,
          ...(level === 5 && { step: 90, turns: q.turns[i] }),
        }))}
        trayOrder={q.order}
        renderTargets={(zone, placed) => (
          <svg viewBox="0 0 300 300" className="jigsaw">
            {level <= 3 && (
              <g opacity={[0.4, 0.25, 0.12][level - 1]}>
                <SceneArt scene={q.scene} />
              </g>
            )}
            {q.tiles.map((t) =>
              placed.has(t.id) ? (
                <Crop key={t.id} scene={q.scene} tile={t} w={q.w} h={q.h} x={t.x} y={t.y} width={q.w} height={q.h} />
              ) : (
                <rect key={t.id} {...zone(t.id)} x={t.x} y={t.y} width={q.w} height={q.h} fill="transparent" stroke="#8a74bd" strokeWidth="2" strokeDasharray="7 6" />
              ),
            )}
          </svg>
        )}
      />
    </>
  );
}

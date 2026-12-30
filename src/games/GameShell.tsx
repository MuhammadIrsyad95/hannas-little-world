"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ENCOURAGE, PRAISE, pick, playSfx, speak, stopSpeaking } from "@/audio/engine";
import { Celebration } from "@/components/Celebration";
import { TopBar } from "@/components/TopBar";
import { useStore } from "@/store/useStore";
import type { GameDef } from "./types";

export function GameShell({ game }: { game: GameDef }) {
  const [variant, setVariant] = useState<string | undefined>();
  const [attempt, setAttempt] = useState(0);
  const back = `/dunia/${game.worldId}`;

  if (game.items && !variant) {
    return (
      <main className="page">
        <TopBar back={back} title={game.title} />
        <Picker items={game.items} onPick={setVariant} />
      </main>
    );
  }

  return (
    <main className="page game-page">
      <TopBar back={back} title={game.title} />
      <Session
        key={`${variant}-${attempt}`}
        game={game}
        variant={variant}
        onReplay={() => setAttempt((a) => a + 1)}
        onPickOther={game.items ? () => setVariant(undefined) : undefined}
      />
    </main>
  );
}

function Picker({ items, onPick }: { items: NonNullable<GameDef["items"]>; onPick: (id: string) => void }) {
  useEffect(() => speak("Pilih satu, ya."), []);
  return (
    <div className="picker">
      {items.map((it) => (
        <button
          key={it.id}
          className="picker-item"
          onClick={() => {
            playSfx("tap");
            onPick(it.id);
          }}
        >
          {it.label}
        </button>
      ))}
    </div>
  );
}

type SessionProps = {
  game: GameDef;
  variant?: string;
  onReplay: () => void;
  onPickOther?: () => void;
};

function Session({ game, variant, onReplay, onPickOther }: SessionProps) {
  // Frozen for the whole session so completing the game does not change it mid-screen.
  const [level] = useState(() => useStore.getState().games[game.id]?.level ?? 1);
  const [round, setRound] = useState(0);
  const [prompt, setPromptText] = useState("");
  const [praise, setPraise] = useState("");
  const [done, setDone] = useState<{ sticker: string | null } | null>(null);
  const mistakes = useRef(0);
  const locked = useRef(false);
  const rounds = game.roundsFor?.(variant) ?? game.rounds;
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(
    () => () => {
      clearTimeout(timer.current);
      stopSpeaking();
    },
    [],
  );

  const setPrompt = useCallback((text: string) => {
    setPromptText(text);
    speak(text);
  }, []);

  const onSuccess = useCallback(() => {
    if (locked.current) return;
    locked.current = true;
    const words = pick(PRAISE);
    playSfx("good");
    speak(words, 450);
    setPraise(words);
    timer.current = setTimeout(() => {
      setPraise("");
      if (round + 1 >= rounds) {
        const sticker = useStore.getState().completeGame(game.id, mistakes.current, rounds);
        playSfx("win");
        setDone({ sticker });
      } else {
        locked.current = false;
        setRound(round + 1);
      }
    }, 1600);
  }, [round, rounds, game]);

  const onMistake = useCallback(() => {
    mistakes.current++;
    playSfx("oops");
    if (mistakes.current % 2 === 0) speak(pick(ENCOURAGE), 500);
  }, []);

  if (done) {
    return <Celebration sticker={done.sticker} back={`/dunia/${game.worldId}`} onReplay={onReplay} onPickOther={onPickOther} />;
  }

  const Round = game.Round;
  return (
    <section className="game">
      <div className="prompt-row">
        <button className="round-btn" aria-label="Dengar lagi" onClick={() => speak(prompt)}>
          🔊
        </button>
        <p className="prompt" aria-live="polite">
          {prompt}
        </p>
        <span className="level" aria-label={`Tingkat ${level} dari 5`}>
          {"●".repeat(level)}
          <i>{"●".repeat(5 - level)}</i>
        </span>
      </div>
      <div className="play-area">
        <Round
          key={round}
          round={round}
          level={level}
          demo={round === 0 && level === 1}
          variant={variant}
          setPrompt={setPrompt}
          onSuccess={onSuccess}
          onMistake={onMistake}
        />
      </div>
      {rounds > 1 && (
        <div className="dots" aria-label={`Bagian ${round + 1} dari ${rounds}`}>
          {Array.from({ length: rounds }, (_, i) => (
            <span key={i} className={i < round || (i === round && praise) ? "dot full" : i === round ? "dot now" : "dot"} />
          ))}
        </div>
      )}
      {praise && <div className="praise">⭐ {praise}</div>}
      <Link href={`/dunia/${game.worldId}`} className="sr-only">
        Kembali
      </Link>
    </section>
  );
}

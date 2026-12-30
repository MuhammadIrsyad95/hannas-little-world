"use client";

import { useEffect, useState, type ReactNode } from "react";
import { playSfx } from "@/audio/engine";

export type Option = { key: string; node: ReactNode; label: string; correct: boolean };

type Props = {
  options: Option[];
  demo: boolean;
  onSuccess: () => void;
  onMistake: () => void;
  compact?: boolean;
  /** Correct options must be tapped in this order (keys) */
  order?: string[];
  onPick?: (key: string) => void;
};

/**
 * Tap the right one(s). Wrong taps only wiggle; after two, the answer glows.
 * With several correct options, all of them must be found.
 */
export function Choices({ options, demo, onSuccess, onMistake, compact, order, onPick }: Props) {
  const [wrong, setWrong] = useState(0);
  const [shaking, setShaking] = useState<string | null>(null);
  const [found, setFound] = useState<string[]>([]);
  const need = options.filter((o) => o.correct).length;
  const solved = found.length === need;
  const nextKey = order?.[found.length] ?? options.find((o) => o.correct && !found.includes(o.key))?.key;

  return (
    <div className={compact ? "choices compact" : "choices"}>
      {options.map((o) => (
        <button
          key={o.key}
          aria-label={o.label}
          className={[
            "choice",
            o.key === nextKey && (wrong >= 2 || demo) && !solved ? "hint" : "",
            shaking === o.key ? "shake" : "",
            found.includes(o.key) ? "correct" : "",
          ].join(" ")}
          onAnimationEnd={() => setShaking(null)}
          onClick={() => {
            if (solved || found.includes(o.key)) return;
            if (o.correct && (!order || o.key === nextKey)) {
              const f = [...found, o.key];
              setFound(f);
              setWrong(0);
              onPick?.(o.key);
              if (f.length === need) onSuccess();
              else playSfx("bubble");
            } else {
              setShaking(o.key);
              setWrong((w) => w + 1);
              onMistake();
            }
          }}
        >
          {o.node}
          {o.key === nextKey && demo && !solved && <span className="hand">👆</span>}
        </button>
      ))}
    </div>
  );
}

/** Shows something for a moment, then hides it, so it has to be remembered. */
export function Peek({ children, seconds, className }: { children: ReactNode; seconds?: number; className?: string }) {
  const [hidden, setHidden] = useState(false);
  useEffect(() => {
    if (!seconds) return;
    const t = setTimeout(() => setHidden(true), seconds * 1000);
    return () => clearTimeout(t);
  }, [seconds]);
  if (!hidden) return <div className={className}>{children}</div>;
  return (
    <button
      className={className}
      aria-label="Lihat lagi"
      onClick={() => {
        playSfx("tap");
        setHidden(false);
        setTimeout(() => setHidden(true), 1800);
      }}
    >
      <span className="peek-mark">👀</span>
    </button>
  );
}

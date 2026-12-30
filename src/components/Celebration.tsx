"use client";

import Link from "next/link";
import { useEffect, useMemo } from "react";
import { speak } from "@/audio/engine";

type Props = { sticker: string | null; back: string; onReplay: () => void; onPickOther?: () => void };

export function Celebration({ sticker, back, onReplay, onPickOther }: Props) {
  useEffect(() => {
    const t = setTimeout(() => speak(sticker ? "Hore! Kamu dapat stiker baru!" : "Hore! Kamu hebat, Hanna!"), 700);
    return () => clearTimeout(t);
  }, [sticker]);

  const confetti = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        background: ["#ff6b8b", "#ffd23f", "#3aa8e8", "#5cb85c", "#b255e0"][i % 5],
        animationDelay: `${Math.random() * 0.8}s`,
        animationDuration: `${2 + Math.random() * 1.5}s`,
      })),
    [],
  );

  return (
    <div className="celebrate">
      <div className="confetti" aria-hidden>
        {confetti.map((style, i) => (
          <i key={i} style={style} />
        ))}
      </div>
      <div className="stars" aria-label="Tiga bintang">
        <span>⭐</span>
        <span>⭐</span>
        <span>⭐</span>
      </div>
      <h2>Hore, selesai!</h2>
      {sticker && <div className="new-sticker">{sticker}</div>}
      <div className="actions">
        <button className="big-btn" onClick={onReplay}>
          🔁 Lagi
        </button>
        {onPickOther && (
          <button className="big-btn alt" onClick={onPickOther}>
            🔤 Pilih lain
          </button>
        )}
        <Link className="big-btn alt" href={back}>
          🏠 Kembali
        </Link>
      </div>
    </div>
  );
}

"use client";

import { playSfx } from "@/audio/engine";
import { TopBar } from "@/components/TopBar";
import { STICKERS, useStore } from "@/store/useStore";

export default function Rewards() {
  const owned = useStore((s) => s.stickers);
  return (
    <main className="page">
      <TopBar back="/" title="Buku Stiker" />
      <div className="sticker-book">
        {STICKERS.map((s) => {
          const has = owned.includes(s);
          return (
            <button key={s} className={has ? "sticker" : "sticker empty"} aria-label={has ? `Stiker ${s}` : "Belum didapat"} onClick={() => has && playSfx("good")}>
              {has ? s : "?"}
            </button>
          );
        })}
      </div>
    </main>
  );
}

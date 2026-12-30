"use client";

import Link from "next/link";
import { playSfx } from "@/audio/engine";
import { useStore } from "@/store/useStore";

export function TopBar({ back, title }: { back?: string; title: string }) {
  const stars = useStore((s) => s.stars);
  return (
    <header className="topbar">
      {back ? (
        <Link href={back} className="round-btn" aria-label="Kembali" onClick={() => playSfx("tap")}>
          ⬅️
        </Link>
      ) : (
        <Link href="/orangtua" className="round-btn small" aria-label="Area orang tua">
          👨‍👩‍👧
        </Link>
      )}
      <h1>{title}</h1>
      <Link href="/hadiah" className="star-pill" aria-label={`${stars} bintang. Buka buku stiker`}>
        ⭐ {stars}
      </Link>
    </header>
  );
}

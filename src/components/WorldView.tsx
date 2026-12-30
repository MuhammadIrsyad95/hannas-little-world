"use client";

import dynamic from "next/dynamic";
import Link from "next/link";
import { useEffect, useState } from "react";
import { playKiko, playSfx, speak } from "@/audio/engine";
import { getWorld } from "@/config/worlds";
import { gamesIn } from "@/games/registry";
import { useStore } from "@/store/useStore";
import { TopBar } from "./TopBar";

const WorldScene = dynamic(() => import("@/three/WorldScene"), { ssr: false });

export function WorldView({ worldId }: { worldId: string }) {
  const world = getWorld(worldId)!;
  const games = gamesIn(worldId);
  const stats = useStore((s) => s.games);
  const [calm, setCalm] = useState<boolean | null>(null);

  useEffect(() => playKiko("squeak"), []);
  useEffect(() => setCalm(document.documentElement.dataset.reducedMotion === "true"), []);
  useEffect(() => {
    if (!games.length) speak("Rumah ini masih dibangun. Ayo main di rumah yang lain.");
  }, [games.length]);

  return (
    <main className="page">
      <TopBar back="/" title={world.name} />
      <div className="world-stage">{calm !== null && <WorldScene world={world} calm={calm} />}</div>
      {games.length ? (
        <div className="game-grid">
          {games.map((g) => (
            <Link key={g.id} href={`/main/${g.id}`} className="game-card" style={{ background: world.wall }} onClick={() => playSfx("pop")}>
              <span className="icon">{g.icon}</span>
              <b>{g.title}</b>
              {stats[g.id]?.stars ? <small>⭐ {stats[g.id].stars}</small> : null}
            </Link>
          ))}
        </div>
      ) : (
        <div className="card coming">
          <p className="big">🚧 👷 🧱</p>
          <p>Rumah ini masih dibangun.</p>
          <Link href="/" className="big-btn">
            🏝️ Ke pulau
          </Link>
        </div>
      )}
    </main>
  );
}

"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { playSfx, speak } from "@/audio/engine";
import { TopBar } from "@/components/TopBar";
import { getWorld, WORLDS } from "@/config/worlds";
import type { HubControls } from "@/three/HubScene";

const HubScene = dynamic(() => import("@/three/HubScene"), {
  ssr: false,
  loading: () => <div className="loading">🌱</div>,
});

const SLICE = (Math.PI * 2) / WORLDS.length;
// Remembered between visits so returning from a world keeps the same view.
let savedAngle = 0;

function webglAvailable() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function Home() {
  const router = useRouter();
  const controls = useRef<HubControls>({ angle: savedAngle, focus: null });
  const [list, setList] = useState(false);
  const [calm, setCalm] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    setCalm(document.documentElement.dataset.reducedMotion === "true");
    if (!webglAvailable()) setList(true);
    return () => {
      clearTimeout(timer.current);
      savedAngle = controls.current.angle;
    };
  }, []);

  function choose(id: string) {
    if (controls.current.focus) return;
    controls.current.focus = id;
    controls.current.angle = WORLDS.findIndex((w) => w.id === id) * SLICE;
    playSfx("bubble");
    speak(getWorld(id)!.name.replace("&", "dan"));
    timer.current = setTimeout(() => router.push(`/dunia/${id}`), calm ? 100 : 900);
  }

  const turn = (dir: number) => {
    playSfx("tap");
    controls.current.angle += dir * SLICE * 2;
  };

  /** Drag anywhere to turn the island. */
  function startTurn(e: React.PointerEvent) {
    let last = e.clientX;
    const move = (ev: PointerEvent) => {
      controls.current.angle -= (ev.clientX - last) * 0.006;
      last = ev.clientX;
    };
    const stop = () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", stop);
      window.removeEventListener("pointercancel", stop);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", stop);
    window.addEventListener("pointercancel", stop);
  }

  return (
    <main className="hub">
      <TopBar title="Hanna's Little World" />
      {list ? (
        <div className="world-grid">
          {WORLDS.map((w) => (
            <button key={w.id} className="world-card" style={{ background: w.wall }} onClick={() => router.push(`/dunia/${w.id}`)}>
              <span>{w.icon}</span>
              <b>{w.name}</b>
            </button>
          ))}
        </div>
      ) : (
        <div className="hub-canvas" onPointerDown={startTurn}>
          <HubScene controls={controls} calm={calm} onChoose={choose} />
        </div>
      )}
      <nav className="hub-nav">
        {!list && (
          <button className="round-btn" aria-label="Putar ke kiri" onClick={() => turn(-1)}>
            ◀️
          </button>
        )}
        <button className="round-btn" aria-label={list ? "Lihat pulau 3D" : "Lihat daftar"} onClick={() => setList(!list)}>
          {list ? "🏝️" : "🗂️"}
        </button>
        {!list && (
          <button className="round-btn" aria-label="Putar ke kanan" onClick={() => turn(1)}>
            ▶️
          </button>
        )}
      </nav>
    </main>
  );
}

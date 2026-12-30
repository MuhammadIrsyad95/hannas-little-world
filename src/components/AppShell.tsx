"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { playSfx, setMusicTheme, setVolumes, speak, stopSpeaking, unlockAudio } from "@/audio/engine";
import { getWorld, HUB_MUSIC } from "@/config/worlds";
import { getGame } from "@/games/registry";
import { useStore } from "@/store/useStore";
import { ParentGate } from "./ParentGate";

/** Start gate (needed before audio may play), per-route music, and the session timer. */
export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const settings = useStore((s) => s.settings);
  const [ready, setReady] = useState(false);
  const [started, setStarted] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [asking, setAsking] = useState(false);
  const parentArea = pathname.startsWith("/orangtua");

  useEffect(() => {
    void Promise.resolve(useStore.persist.rehydrate()).then(() => setReady(true));
    window.speechSynthesis?.getVoices(); // warm up the voice list
  }, []);

  useEffect(() => {
    setVolumes(settings);
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    document.documentElement.dataset.reducedMotion = String(settings.reducedMotion || media.matches);
  }, [settings]);

  useEffect(() => {
    const [, section, id] = pathname.split("/");
    const worldId = section === "dunia" ? id : section === "main" ? getGame(id)?.worldId : undefined;
    const theme = getWorld(worldId ?? "")?.music ?? HUB_MUSIC;
    // Quieter, music-free screens for parents
    if (started) setMusicTheme(parentArea ? null : theme);
    stopSpeaking();
  }, [pathname, started, parentArea]);

  const resting = settings.sessionMinutes > 0 && seconds >= settings.sessionMinutes * 60 && !parentArea;

  useEffect(() => {
    if (!started || resting || parentArea) return;
    const t = setInterval(() => {
      if (document.hidden) return;
      setSeconds((s) => {
        if ((s + 1) % 60 === 0) useStore.getState().addPlayMinute();
        return s + 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [started, resting, parentArea]);

  useEffect(() => {
    if (!resting) return;
    setMusicTheme(null);
    speak("Waktunya istirahat, Hanna. Sampai jumpa lagi!");
  }, [resting]);

  if (!ready) return <div className="splash">🌱</div>;

  if (!started && !parentArea)
    return (
      <div className="splash">
        <div className="logo">
          <small>✨ Selamat datang di ✨</small>
          <h1>Hanna&apos;s Little World</h1>
        </div>
        <button
          className="play-btn"
          onClick={() => {
            unlockAudio();
            playSfx("win");
            setStarted(true);
            if (pathname === "/") speak("Halo, Hanna! Sentuh rumah untuk bermain.");
          }}
        >
          ▶️ Main
        </button>
      </div>
    );

  if (resting)
    return (
      <div className="splash">
        <div style={{ fontSize: "5rem" }}>😴🌙</div>
        <h1>Waktunya istirahat</h1>
        <p>Sampai jumpa lagi, Hanna!</p>
        {asking ? (
          <ParentGate
            onPass={() => {
              setSeconds(0);
              setAsking(false);
            }}
            onCancel={() => setAsking(false)}
          />
        ) : (
          <button className="link-btn" onClick={() => setAsking(true)}>
            Orang tua: lanjutkan
          </button>
        )}
      </div>
    );

  return <>{children}</>;
}

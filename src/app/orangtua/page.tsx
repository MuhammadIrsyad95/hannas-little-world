"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { hasIndonesianVoice, playSfx, speak, unlockAudio } from "@/audio/engine";
import { ParentGate } from "@/components/ParentGate";
import { GAMES, getGame } from "@/games/registry";
import { todayKey, useStore, type Settings } from "@/store/useStore";

const SLIDERS: { key: "music" | "ambience" | "voice" | "sfx"; label: string }[] = [
  { key: "music", label: "Musik" },
  { key: "ambience", label: "Suara alam" },
  { key: "voice", label: "Suara petunjuk" },
  { key: "sfx", label: "Efek suara" },
];

export default function ParentArea() {
  const [open, setOpen] = useState(false);
  if (!open)
    return (
      <main className="page center">
        <ParentGate onPass={() => setOpen(true)} />
        <Link href="/" className="link-btn">
          Kembali ke permainan
        </Link>
      </main>
    );
  return <Dashboard />;
}

function Dashboard() {
  const { settings, setSettings, setLevel, games, recent, playMinutes, stars, stickers, resetProgress } = useStore();
  const [voiceOk, setVoiceOk] = useState(true);

  useEffect(() => {
    const check = () => setVoiceOk(hasIndonesianVoice());
    const t = setTimeout(check, 600);
    window.speechSynthesis?.addEventListener("voiceschanged", check);
    return () => {
      clearTimeout(t);
      window.speechSynthesis?.removeEventListener("voiceschanged", check);
    };
  }, []);

  const categories = [...new Set(GAMES.map((g) => g.category))].map((c) => {
    const inCategory = GAMES.filter((g) => g.category === c);
    return {
      name: c,
      total: inCategory.length,
      tried: inCategory.filter((g) => games[g.id]?.plays).length,
      plays: inCategory.reduce((n, g) => n + (games[g.id]?.plays ?? 0), 0),
    };
  });

  return (
    <main className="page parent">
      <header className="topbar">
        <Link href="/" className="round-btn" aria-label="Kembali">
          ⬅️
        </Link>
        <h1>Area Orang Tua</h1>
        <span className="star-pill">⭐ {stars}</span>
      </header>

      <section className="card">
        <h2>Ringkasan</h2>
        <p>
          Bermain hari ini: <b>{playMinutes[todayKey()] ?? 0} menit</b> · Stiker: <b>{stickers.length}</b>
        </p>
        {categories.map((c) => (
          <div key={c.name} className="progress">
            <span>
              {c.name}: {c.tried}/{c.total} permainan, {c.plays}× selesai
            </span>
            <progress value={c.tried} max={c.total} />
          </div>
        ))}
      </section>

      <section className="card">
        <h2>Permainan dan tingkat kesulitan</h2>
        <p>Tingkat naik otomatis; bisa juga Anda pilih di sini.</p>
        {GAMES.map((g) => (
          <label key={g.id} className="row">
            <span>
              {g.title} <small>({games[g.id]?.plays ?? 0}× selesai)</small>
            </span>
            <select value={games[g.id]?.level ?? 1} onChange={(e) => setLevel(g.id, Number(e.target.value))}>
              {[1, 2, 3, 4, 5].map((l) => (
                <option key={l} value={l}>
                  Tingkat {l}
                </option>
              ))}
            </select>
          </label>
        ))}
      </section>

      <section className="card">
        <h2>Terakhir dimainkan</h2>
        {recent.length === 0 && <p>Belum ada.</p>}
        <ul>
          {recent.map((r) => (
            <li key={r.at}>
              {getGame(r.gameId)?.title ?? r.gameId} · {new Date(r.at).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}
            </li>
          ))}
        </ul>
      </section>

      <section className="card">
        <h2>Suara</h2>
        {SLIDERS.map(({ key, label }) => (
          <label key={key} className="row">
            <span>{label}</span>
            <input type="range" min={0} max={1} step={0.05} value={settings[key]} onChange={(e) => setSettings({ [key]: Number(e.target.value) } as Partial<Settings>)} />
          </label>
        ))}
        <button
          className="big-btn alt"
          onClick={() => {
            unlockAudio();
            playSfx("good");
            speak("Halo Hanna, ayo bermain!", 900);
          }}
        >
          🔊 Tes suara
        </button>
        {!voiceOk && (
          <p className="notice">
            Perangkat ini belum punya suara Bahasa Indonesia, sehingga petunjuk bisa terdengar beraksen asing atau tidak berbunyi. Tambahkan suara
            Indonesia di pengaturan bahasa / teks-ke-suara perangkat.
          </p>
        )}
      </section>

      <section className="card">
        <h2>Waktu dan tampilan</h2>
        <label className="row">
          <span>Lama satu sesi</span>
          <select value={settings.sessionMinutes} onChange={(e) => setSettings({ sessionMinutes: Number(e.target.value) })}>
            {[10, 15, 20, 30, 45].map((m) => (
              <option key={m} value={m}>
                {m} menit
              </option>
            ))}
            <option value={0}>Tanpa batas</option>
          </select>
        </label>
        <label className="row">
          <span>Kurangi gerakan</span>
          <input type="checkbox" checked={settings.reducedMotion} onChange={(e) => setSettings({ reducedMotion: e.target.checked })} />
        </label>
        <button
          className="link-btn"
          onClick={() => {
            if (window.confirm("Hapus semua bintang, stiker, dan riwayat di perangkat ini?")) resetProgress();
          }}
        >
          Hapus semua kemajuan
        </button>
        <p>Semua data hanya tersimpan di perangkat ini. Tidak ada akun, iklan, atau pengiriman data.</p>
      </section>
    </main>
  );
}

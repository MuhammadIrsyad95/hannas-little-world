import { LETTERS, NAME } from "@/lib/glyphs";
import { ColorMatchRound, FindObjectRound, ShapeMatchRound } from "./colorShape/ChoiceRounds";
import { RainbowRound, ShapePuzzleRound } from "./colorShape/DragRounds";
import { TraceLetterRound, TraceLinesRound, TraceNameRound, TraceShapesRound } from "./tracing/TraceRounds";
import type { GameDef } from "./types";

/** Adding a game = one Round component + one entry here. Only finished games are listed. */
export const GAMES: GameDef[] = [
  { id: "cocok-warna", worldId: "warna-bentuk", title: "Cocokkan Warna", icon: "🎈", category: "Warna & Bentuk", rounds: 5, Round: ColorMatchRound },
  { id: "cocok-bentuk", worldId: "warna-bentuk", title: "Cocokkan Bentuk", icon: "🔺", category: "Warna & Bentuk", rounds: 5, Round: ShapeMatchRound },
  { id: "pelangi", worldId: "warna-bentuk", title: "Susun Pelangi", icon: "🌈", category: "Warna & Bentuk", rounds: 2, Round: RainbowRound },
  { id: "cari-benda", worldId: "warna-bentuk", title: "Cari Benda", icon: "🔍", category: "Warna & Bentuk", rounds: 4, Round: FindObjectRound },
  { id: "puzzle-bentuk", worldId: "warna-bentuk", title: "Puzzle Bentuk", icon: "🧩", category: "Warna & Bentuk", rounds: 3, Round: ShapePuzzleRound },
  { id: "garis", worldId: "huruf", title: "Garis & Lengkung", icon: "〰️", category: "Menulis & Huruf", rounds: 4, Round: TraceLinesRound },
  { id: "jiplak-bentuk", worldId: "huruf", title: "Gambar Bentuk", icon: "⭕", category: "Menulis & Huruf", rounds: 3, Round: TraceShapesRound },
  { id: "huruf-az", worldId: "huruf", title: "Huruf A–Z", icon: "🔤", category: "Menulis & Huruf", rounds: 1, items: LETTERS.map((l) => ({ id: l.id, label: l.label })), Round: TraceLetterRound },
  { id: "nama-hanna", worldId: "huruf", title: "Tulis HANNA", icon: "💖", category: "Menulis & Huruf", rounds: NAME.length, Round: TraceNameRound },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
export const gamesIn = (worldId: string) => GAMES.filter((g) => g.worldId === worldId);

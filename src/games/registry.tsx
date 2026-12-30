import { LETTERS, NAME } from "@/lib/glyphs";
import { AnimalMatchRound, AnimalSoundRound, BabyRound, FoodRound, FootprintRound, HabitatRound, JigsawRound } from "./animals/AnimalRounds";
import { ColorMatchRound, FindObjectRound, ShapeMatchRound } from "./colorShape/ChoiceRounds";
import { RainbowRound, ShapePuzzleRound } from "./colorShape/DragRounds";
import { AnimalPuzzleRound, ConstructionRound, MissingPieceRound, PatternRound, RotationRound, SilhouetteRound, TangramRound } from "./shapes/ShapeRounds";
import { TraceLetterRound, TraceLinesRound, TraceNameRound, TraceShapesRound } from "./tracing/TraceRounds";
import type { GameDef } from "./types";
import { WORDS } from "./writing/data";
import { ConnectDotsRound, FreeDrawRound, TraceNumberRound, TraceWordRound } from "./writing/WritingRounds";

const shapes = { worldId: "warna-bentuk", category: "Warna & Bentuk" } as const;
const puzzle = { worldId: "warna-bentuk", category: "Puzzle" } as const;
const animal = { worldId: "alam", category: "Hewan & Alam" } as const;
const writing = { worldId: "huruf", category: "Menulis & Huruf" } as const;

/** Adding a game = one Round component + one entry here. Only finished games are listed. */
export const GAMES: GameDef[] = [
  { ...shapes, id: "cocok-warna", title: "Cocokkan Warna", icon: "🎈", rounds: 5, Round: ColorMatchRound },
  { ...shapes, id: "cocok-bentuk", title: "Cocokkan Bentuk", icon: "🔺", rounds: 5, Round: ShapeMatchRound },
  { ...shapes, id: "pelangi", title: "Susun Pelangi", icon: "🌈", rounds: 2, Round: RainbowRound },
  { ...shapes, id: "cari-benda", title: "Cari Benda", icon: "🔍", rounds: 4, Round: FindObjectRound },
  { ...puzzle, id: "puzzle-bentuk", title: "Puzzle Bentuk", icon: "🧩", rounds: 3, Round: ShapePuzzleRound },
  { ...puzzle, id: "tangram", title: "Tangram", icon: "🔶", rounds: 1, Round: TangramRound },
  { ...puzzle, id: "puzzle-hewan", title: "Puzzle Wajah Hewan", icon: "🐻", rounds: 1, Round: AnimalPuzzleRound },
  { ...puzzle, id: "putar-bentuk", title: "Putar Bentuk", icon: "🔄", rounds: 3, Round: RotationRound },
  { ...puzzle, id: "bayangan", title: "Cocokkan Bayangan", icon: "👥", rounds: 3, Round: SilhouetteRound },
  { ...puzzle, id: "bagian-hilang", title: "Bagian Hilang", icon: "❔", rounds: 4, Round: MissingPieceRound },
  { ...puzzle, id: "pola", title: "Lanjutkan Pola", icon: "🔁", rounds: 3, Round: PatternRound },
  { ...puzzle, id: "susun-gambar", title: "Susun Gambar", icon: "🚗", rounds: 1, Round: ConstructionRound },

  { ...animal, id: "cocok-hewan", title: "Cocokkan Hewan", icon: "🐘", rounds: 4, Round: AnimalMatchRound },
  { ...animal, id: "rumah-hewan", title: "Rumah Hewan", icon: "🏡", rounds: 2, Round: HabitatRound },
  { ...animal, id: "makanan-hewan", title: "Makanan Hewan", icon: "🥕", rounds: 3, Round: FoodRound },
  { ...animal, id: "anak-hewan", title: "Anak Hewan", icon: "🐥", rounds: 3, Round: BabyRound },
  { ...animal, id: "jejak-hewan", title: "Jejak Kaki", icon: "🐾", rounds: 2, Round: FootprintRound },
  { ...animal, id: "suara-hewan", title: "Suara Hewan", icon: "🔊", rounds: 5, Round: AnimalSoundRound },
  { ...animal, id: "jigsaw-hewan", title: "Jigsaw Hewan", icon: "🖼️", rounds: 2, Round: JigsawRound },

  { ...writing, id: "garis", title: "Garis & Lengkung", icon: "〰️", rounds: 4, Round: TraceLinesRound },
  { ...writing, id: "jiplak-bentuk", title: "Gambar Bentuk", icon: "⭕", rounds: 3, Round: TraceShapesRound },
  { ...writing, id: "huruf-az", title: "Huruf A–Z", icon: "🔤", rounds: 1, items: LETTERS.map((l) => ({ id: l.id, label: l.label })), Round: TraceLetterRound },
  { ...writing, id: "nama-hanna", title: "Tulis HANNA", icon: "💖", rounds: NAME.length, Round: TraceNameRound },
  { ...writing, id: "angka-20", title: "Angka 1–20", icon: "🔢", rounds: 1, items: Array.from({ length: 20 }, (_, i) => ({ id: String(i + 1), label: String(i + 1) })), Round: TraceNumberRound },
  { ...writing, id: "tulis-kata", title: "Tulis Kata", icon: "📝", rounds: 4, roundsFor: (w) => w?.length ?? 4, items: WORDS.map((w) => ({ id: w.word, label: w.picture })), Round: TraceWordRound },
  { ...writing, id: "titik", title: "Hubungkan Titik", icon: "✨", rounds: 2, Round: ConnectDotsRound },
  { ...writing, id: "gambar-bebas", title: "Gambar Bebas", icon: "🎨", rounds: 1, Round: FreeDrawRound },
];

export const getGame = (id: string) => GAMES.find((g) => g.id === id);
export const gamesIn = (worldId: string) => GAMES.filter((g) => g.worldId === worldId);

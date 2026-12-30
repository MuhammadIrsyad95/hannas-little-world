import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export const STICKERS = [
  "🦄", "🐳", "🦋", "🌻", "🚀", "🐢", "🍓", "🌈", "🐧", "🎈",
  "🐞", "🍉", "🐰", "⭐", "🚂", "🐠", "🌷", "🦊", "🍩", "🐘",
  "🪁", "🐤", "🍭", "🐙",
];

export type Settings = {
  music: number;
  voice: number;
  sfx: number;
  ambience: number;
  sessionMinutes: number; // 0 = no limit
  reducedMotion: boolean;
};

export type Recent = { gameId: string; at: number };

export type GameStat = { plays: number; level: number; stars: number };

type State = {
  settings: Settings;
  stars: number;
  stickers: string[];
  games: Record<string, GameStat>;
  recent: Recent[];
  /** Minutes played, keyed by local date */
  playMinutes: Record<string, number>;
  setSettings: (s: Partial<Settings>) => void;
  /** Returns the newly collected sticker, if any */
  completeGame: (gameId: string, mistakes: number, rounds: number) => string | null;
  addPlayMinute: () => void;
  /** Parent override of a game's difficulty */
  setLevel: (gameId: string, level: number) => void;
  resetProgress: () => void;
};

export const MAX_LEVEL = 5;

export function nextLevel(level: number, mistakes: number, rounds: number): number {
  if (mistakes <= Math.floor(rounds / 4)) return Math.min(MAX_LEVEL, level + 1);
  if (mistakes > rounds) return Math.max(1, level - 1);
  return level;
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const emptyProgress = { stars: 0, stickers: [] as string[], games: {}, recent: [] as Recent[], playMinutes: {} };

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      settings: { music: 0.35, voice: 1, sfx: 0.7, ambience: 0.6, sessionMinutes: 20, reducedMotion: false },
      ...emptyProgress,
      setSettings: (s) => set({ settings: { ...get().settings, ...s } }),
      completeGame: (gameId, mistakes, rounds) => {
        const { games, stars, stickers, recent } = get();
        const prev = games[gameId] ?? { plays: 0, level: 1, stars: 0 };
        // Finishing always earns all stars: there is no failing.
        const earned = 3;
        const sticker = STICKERS.find((s) => !stickers.includes(s)) ?? null;
        set({
          stars: stars + earned,
          stickers: sticker ? [...stickers, sticker] : stickers,
          games: {
            ...games,
            [gameId]: {
              plays: prev.plays + 1,
              level: nextLevel(prev.level, mistakes, rounds),
              stars: prev.stars + earned,
            },
          },
          recent: [{ gameId, at: Date.now() }, ...recent].slice(0, 12),
        });
        return sticker;
      },
      addPlayMinute: () => {
        const k = todayKey();
        const pm = get().playMinutes;
        set({ playMinutes: { ...pm, [k]: (pm[k] ?? 0) + 1 } });
      },
      setLevel: (gameId, level) => {
        const prev = get().games[gameId] ?? { plays: 0, level: 1, stars: 0 };
        set({ games: { ...get().games, [gameId]: { ...prev, level } } });
      },
      resetProgress: () => set({ ...emptyProgress }),
    }),
    {
      name: "hanna-little-world",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // Settings saved before a new option existed still get its default.
      merge: (saved, current) => {
        const old = (saved ?? {}) as Partial<State>;
        return { ...current, ...old, settings: { ...current.settings, ...old.settings } };
      },
    },
  ),
);

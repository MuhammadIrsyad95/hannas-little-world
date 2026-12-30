/** Every audio file the app can play. Sources and licences: public/audio/CREDITS.md */
const files = (folder: string, ...names: string[]) => names.map((n) => `/audio/${folder}/${n}.mp3`);

export type SfxName = "tap" | "pop" | "bubble" | "step" | "good" | "oops" | "win" | "star" | "sticker";

type SfxDef = {
  files: string[];
  /** Ignore repeats that arrive sooner than this (ms) */
  gap: number;
  /** Sounds in the same group replace each other instead of piling up */
  group?: "feedback";
  /** Random pitch variation, only for sounds without a tune */
  jitter?: number;
};

export const SFX: Record<SfxName, SfxDef> = {
  tap: { files: files("sfx", "tap-1", "tap-2"), gap: 70, jitter: 0.06 },
  pop: { files: files("sfx", "pop-1", "pop-2"), gap: 90, jitter: 0.08 },
  bubble: { files: files("sfx", "bubble-1", "bubble-2"), gap: 120, jitter: 0.06 },
  step: { files: files("sfx", "step-1", "step-2"), gap: 160, jitter: 0.12 },
  good: { files: files("sfx", "good-1", "good-2", "good-3"), gap: 250, group: "feedback" },
  oops: { files: files("sfx", "oops-1", "oops-2"), gap: 350, group: "feedback" },
  win: { files: files("sfx", "win-1", "win-2"), gap: 800, group: "feedback" },
  star: { files: files("sfx", "star-1", "star-2"), gap: 200, jitter: 0.04 },
  sticker: { files: files("sfx", "sticker"), gap: 500 },
};

export type KikoSound = "hello" | "giggle" | "squeak";

export const KIKO: Record<KikoSound, string[]> = {
  hello: files("kiko", "hello"),
  giggle: files("kiko", "giggle-1", "giggle-2"),
  squeak: files("kiko", "squeak"),
};

export type AnimalName = "rooster" | "cat" | "cow" | "goat" | "dog" | "duck";
export const animalFile = (n: AnimalName) => `/audio/animals/${n}.mp3`;
export const ANIMALS = (["rooster", "cat", "cow", "goat", "dog", "duck"] as const).map(animalFile);

export type MusicName = "cheerful" | "playful" | "calm" | "ukulele";
export type AmbienceName = "birds" | "wind" | "stream" | "rain" | "crickets";

export const musicFile = (n: MusicName) => `/audio/music/${n}.mp3`;
export const ambienceFile = (n: AmbienceName) => `/audio/ambience/${n}.mp3`;

export const ALL_FILES: string[] = [
  ...Object.values(SFX).flatMap((s) => s.files),
  ...Object.values(KIKO).flat(),
  ...ANIMALS,
  ...(["cheerful", "playful", "calm", "ukulele"] as const).map(musicFile),
  ...(["birds", "wind", "stream", "rain", "crickets"] as const).map(ambienceFile),
];

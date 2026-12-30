export type Roof = "cone" | "dome" | "pyramid" | "flat";

export type World = {
  id: string;
  name: string;
  /** Spoken / English-free short description for children and parents */
  blurb: string;
  icon: string;
  wall: string;
  roof: string;
  roofShape: Roof;
  /** Seed for the world's background music */
  music: { root: number; tempo: number; seed: number };
};

export const WORLDS: World[] = [
  { id: "warna-bentuk", name: "Dunia Warna & Bentuk", blurb: "Warna, bentuk, dan pelangi", icon: "🎨", wall: "#ffd1dc", roof: "#ff6b8b", roofShape: "dome", music: { root: 60, tempo: 96, seed: 11 } },
  { id: "pasangan", name: "Dunia Pasangan", blurb: "Mencari yang cocok", icon: "🧩", wall: "#d5f0ff", roof: "#3aa8e8", roofShape: "cone", music: { root: 62, tempo: 92, seed: 23 } },
  { id: "angka", name: "Dunia Angka", blurb: "Berhitung 1 sampai 20", icon: "🔢", wall: "#fff0b8", roof: "#f5a524", roofShape: "pyramid", music: { root: 65, tempo: 100, seed: 37 } },
  { id: "alam", name: "Dunia Hewan & Alam", blurb: "Hewan, buah, dan cuaca", icon: "🦁", wall: "#d9f5c5", roof: "#5cb85c", roofShape: "cone", music: { root: 57, tempo: 88, seed: 41 } },
  { id: "kreatif", name: "Dunia Kreatif", blurb: "Membangun dan menghias", icon: "🏡", wall: "#ffe0c2", roof: "#ff8c42", roofShape: "pyramid", music: { root: 64, tempo: 104, seed: 53 } },
  { id: "otak", name: "Taman Pikir", blurb: "Labirin dan pola", icon: "🌀", wall: "#e6dcff", roof: "#8b6fe8", roofShape: "dome", music: { root: 59, tempo: 90, seed: 61 } },
  { id: "huruf", name: "Dunia Menulis", blurb: "Garis, huruf, dan nama", icon: "✏️", wall: "#c9f2ea", roof: "#1fb8a0", roofShape: "pyramid", music: { root: 67, tempo: 84, seed: 71 } },
  { id: "membaca", name: "Dunia Membaca", blurb: "Suku kata dan kata", icon: "📚", wall: "#ffd9cf", roof: "#e8604c", roofShape: "flat", music: { root: 60, tempo: 86, seed: 83 } },
  { id: "matematika", name: "Dunia Berhitung", blurb: "Tambah, kurang, sama dengan", icon: "➕", wall: "#dbe4ff", roof: "#5b7cfa", roofShape: "flat", music: { root: 62, tempo: 98, seed: 97 } },
  { id: "tebak", name: "Dunia Tebak-tebakan", blurb: "Tebak apa ini", icon: "❓", wall: "#ffe3f4", roof: "#e256ae", roofShape: "dome", music: { root: 65, tempo: 108, seed: 101 } },
  { id: "memori", name: "Dunia Ingatan", blurb: "Kartu dan urutan", icon: "🃏", wall: "#e3f7ff", roof: "#2d9cb8", roofShape: "cone", music: { root: 58, tempo: 82, seed: 113 } },
  { id: "gambar", name: "Dunia Menggambar", blurb: "Gambar dan warnai", icon: "🖍️", wall: "#f4ffd1", roof: "#94c11f", roofShape: "cone", music: { root: 63, tempo: 94, seed: 127 } },
  { id: "musik", name: "Dunia Musik", blurb: "Alat musik dan lagu", icon: "🎵", wall: "#f1dcff", roof: "#b255e0", roofShape: "dome", music: { root: 60, tempo: 112, seed: 131 } },
];

export const HUB_MUSIC = { root: 60, tempo: 90, seed: 7 };

export const getWorld = (id: string) => WORLDS.find((w) => w.id === id);

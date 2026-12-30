import type { AnimalName } from "@/audio/library";

export const NAMES: Record<string, string> = {
  "🐓": "ayam", "🐔": "ayam", "🐈": "kucing", "🐄": "sapi", "🐐": "kambing", "🐕": "anjing", "🦆": "bebek",
  "🐟": "ikan", "🐳": "paus", "🐙": "gurita", "🦀": "kepiting", "🐒": "monyet", "🐅": "harimau", "🐿️": "tupai", "🦉": "burung hantu",
  "🐦": "burung", "🦋": "kupu-kupu", "🐝": "lebah", "🦅": "elang", "🐖": "babi", "🐎": "kuda", "🐇": "kelinci", "🐭": "tikus",
  "🐼": "panda", "🐑": "domba", "🐻": "beruang", "🐘": "gajah", "🦒": "jerapah", "🐢": "kura-kura", "🐸": "katak",
};

/** The animals that have a real recording. */
export const VOICES: Record<string, AnimalName> = {
  "🐓": "rooster", "🐔": "rooster", "🐈": "cat", "🐄": "cow", "🐐": "goat", "🐕": "dog", "🦆": "duck",
};
export const SOUND_ANIMALS = ["🐓", "🐈", "🐄", "🐐", "🐕", "🦆"];

export const HABITATS = [
  { id: "peternakan", icon: "🏡", color: "#ffe9a8", animals: ["🐄", "🐓", "🐐", "🐖", "🐎"] },
  { id: "air", icon: "🌊", color: "#bfe3ff", animals: ["🐟", "🐳", "🐙", "🦀"] },
  { id: "hutan", icon: "🌳", color: "#cdeeb8", animals: ["🐒", "🐅", "🐿️", "🦉", "🐘"] },
  { id: "udara", icon: "☁️", color: "#eadcff", animals: ["🐦", "🦋", "🐝", "🦅"] },
];

export const FOODS: [animal: string, food: string, foodName: string][] = [
  ["🐇", "🥕", "wortel"], ["🐒", "🍌", "pisang"], ["🐕", "🦴", "tulang"], ["🐈", "🐟", "ikan"], ["🐄", "🌿", "rumput"],
  ["🐭", "🧀", "keju"], ["🐝", "🌸", "bunga"], ["🐿️", "🌰", "kacang"], ["🐼", "🎋", "bambu"], ["🐓", "🌽", "jagung"],
];

/** Adult and young. Where no young emoji exists the adult is drawn small with a bottle. */
export const BABIES: [adult: string, baby: string | null][] = [
  ["🐔", "🐥"], ["🦋", "🐛"], ["🐈", null], ["🐕", null], ["🐄", null], ["🐖", null], ["🐑", null], ["🐇", null], ["🐻", null], ["🐘", null],
];

export const Animal = ({ e, shadow }: { e: string; shadow?: boolean }) => <span className={shadow ? "emoji shadow" : "emoji"}>{e}</span>;

export const Baby = ({ adult, young }: { adult: string; young: string | null }) =>
  young ? (
    <span className="emoji small">{young}</span>
  ) : (
    <span className="baby">
      <span className="emoji small">{adult}</span>
      <i>🍼</i>
    </span>
  );

// ---------- footprints (original drawings) ----------

const toe = (x: number, y: number, rx = 6, ry = 8) => <ellipse key={`${x}${y}`} cx={x} cy={y} rx={rx} ry={ry} />;

export const PRINTS: Record<string, React.ReactNode> = {
  "🐈": (
    <>
      <ellipse cx="50" cy="66" rx="17" ry="14" />
      {[toe(26, 46), toe(41, 32), toe(59, 32), toe(74, 46)]}
    </>
  ),
  "🐕": (
    <>
      <path d="M50 52 C68 52 80 72 70 82 C62 90 57 80 50 80 C43 80 38 90 30 82 C20 72 32 52 50 52 Z" />
      {[toe(22, 46, 8, 11), toe(39, 28, 8, 11), toe(61, 28, 8, 11), toe(78, 46, 8, 11)]}
      <path d="M36 12 l3 7 h-6 Z M58 12 l3 7 h-6 Z" />
    </>
  ),
  "🦆": <path d="M50 90 L14 30 C24 34 30 34 36 26 C40 34 46 34 50 20 C54 34 60 34 64 26 C70 34 76 34 86 30 Z" />,
  "🐓": <path d="M46 58 L18 30 L24 24 L46 46 V12 H54 V46 L76 24 L82 30 L54 58 V72 L62 88 L54 92 L50 80 L46 92 L38 88 L46 72 Z" />,
  "🐄": (
    <>
      <path d="M46 18 C20 24 16 70 34 84 C44 90 46 80 46 66 Z" />
      <path d="M54 18 C80 24 84 70 66 84 C56 90 54 80 54 66 Z" />
    </>
  ),
  "🐎": <path d="M22 86 C10 50 18 14 50 14 C82 14 90 50 78 86 L64 82 C72 54 70 30 50 30 C30 30 28 54 36 82 Z" />,
  "🐐": (
    <>
      <path d="M47 16 L28 72 C30 84 44 84 47 76 Z" />
      <path d="M53 16 L72 72 C70 84 56 84 53 76 Z" />
    </>
  ),
  "🐘": (
    <>
      <ellipse cx="50" cy="60" rx="32" ry="30" />
      {[toe(22, 30, 8, 9), toe(40, 18, 9, 10), toe(61, 18, 9, 10), toe(79, 30, 8, 9)]}
    </>
  ),
};

export const Print = ({ e, color = "#7a5636", turn = 0 }: { e: string; color?: string; turn?: number }) => (
  <svg viewBox="0 0 100 100" width="100%" height="100%" fill={color} style={{ pointerEvents: "none", transform: `rotate(${turn}deg)` }}>
    {PRINTS[e]}
  </svg>
);

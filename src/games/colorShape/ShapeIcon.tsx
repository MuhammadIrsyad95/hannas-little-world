export const COLORS = [
  { id: "merah", name: "merah", hex: "#ff4d5e" },
  { id: "kuning", name: "kuning", hex: "#ffd23f" },
  { id: "biru", name: "biru", hex: "#3a9bf0" },
  { id: "hijau", name: "hijau", hex: "#4cc366" },
  { id: "oranye", name: "oranye", hex: "#ff9233" },
  { id: "ungu", name: "ungu", hex: "#9b63e8" },
];

export const SHAPE_DEFS = [
  { id: "lingkaran", name: "lingkaran" },
  { id: "persegi", name: "persegi" },
  { id: "segitiga", name: "segitiga" },
  { id: "bintang", name: "bintang" },
  { id: "hati", name: "hati" },
];

export function ShapeIcon({ shape, color, size = "100%" }: { shape: string; color: string; size?: number | string }) {
  const common = { fill: color, stroke: "rgba(60,40,90,.25)", strokeWidth: 4, strokeLinejoin: "round" as const };
  return (
    <svg viewBox="0 0 100 100" width={size} height={size} aria-hidden style={{ display: "block", pointerEvents: "none" }}>
      {shape === "lingkaran" && <circle cx="50" cy="50" r="42" {...common} />}
      {shape === "persegi" && <rect x="11" y="11" width="78" height="78" rx="10" {...common} />}
      {shape === "segitiga" && <path d="M50 9 L93 86 L7 86 Z" {...common} />}
      {shape === "bintang" && <path d="M50 6 L62 37 L95 39 L69 60 L78 93 L50 74 L22 93 L31 60 L5 39 L38 37 Z" {...common} />}
      {shape === "hati" && <path d="M50 90 C5 60 3 33 14 20 C26 6 44 11 50 27 C56 11 74 6 86 20 C97 33 95 60 50 90 Z" {...common} />}
      {shape === "balon" && (
        <>
          <path d="M50 76 q-8 10 2 20" fill="none" stroke="#8a7ca8" strokeWidth="2.5" />
          <ellipse cx="50" cy="42" rx="30" ry="36" {...common} />
          <ellipse cx="39" cy="28" rx="7" ry="11" fill="#fff" opacity=".45" />
        </>
      )}
    </svg>
  );
}

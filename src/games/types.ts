import type { ComponentType, ReactNode } from "react";

export type RoundProps = {
  round: number;
  /** 1 (easiest) .. 3 */
  level: number;
  /** Show the gesture demonstration (first round at level 1) */
  demo: boolean;
  /** Selected item for games with a picker, e.g. a letter */
  variant?: string;
  /** Set the on-screen + spoken instruction */
  setPrompt: (text: string) => void;
  onSuccess: () => void;
  onMistake: () => void;
};

export type Category = "Warna & Bentuk" | "Puzzle" | "Hewan & Alam" | "Menulis & Huruf";

export type GameDef = {
  id: string;
  worldId: string;
  title: string;
  icon: ReactNode;
  category: Category;
  rounds: number;
  /** Overrides `rounds` when the length depends on the chosen item */
  roundsFor?: (variant?: string) => number;
  /** When present the child chooses one before playing */
  items?: { id: string; label: string }[];
  Round: ComponentType<RoundProps>;
};

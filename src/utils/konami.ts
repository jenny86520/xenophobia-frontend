/**
 * The home page's Konami code (spec site-easter-eggs 首頁的 Konami code): ↑ ↑ ↓ ↓ ← → ← → B A.
 * It fires when the last ten keys are the sequence, so a wrong key or an extra ↑ never spoils
 * a full entry typed afterwards.
 */

export const KONAMI_SEQUENCE = [
  "arrowup",
  "arrowup",
  "arrowdown",
  "arrowdown",
  "arrowleft",
  "arrowright",
  "arrowleft",
  "arrowright",
  "b",
  "a",
] as const;

/** `KeyboardEvent.key` in lower case, so B and A match either case. */
export function normalizeKey(key: string): string {
  return key.toLowerCase();
}

/** The history with `key` added, keeping only the last ten. */
export function pushKey(history: readonly string[], key: string): string[] {
  return [...history, normalizeKey(key)].slice(-KONAMI_SEQUENCE.length);
}

export function isKonami(history: readonly string[]): boolean {
  return history.length === KONAMI_SEQUENCE.length && KONAMI_SEQUENCE.every((key, i) => history[i] === key);
}

export type EasterEggId = "defuse" | "ice-rain" | "legend";

export type EasterEgg = {
  id: EasterEggId;
  /** Announced as 「彩蛋：<name>」. */
  name: string;
  /** The last words of the animation, and the whole static card with reduced motion. */
  ending: string;
};

export const EASTER_EGGS: readonly EasterEgg[] = [
  { id: "defuse", name: "下包拆彈", ending: "DEFUSED・反恐小組獲勝" },
  { id: "ice-rain", name: "冰炫風雨", ending: "這些冰炫風是假的，真的要去商店買" },
  { id: "legend", name: "傳奇登場", ending: "你是傳奇！" },
];

/** One of the three, each equally likely; repeats allowed. `random` is in [0, 1), like Math.random. */
export function pickEgg(random: () => number = Math.random): EasterEgg {
  const index = Math.min(Math.floor(random() * EASTER_EGGS.length), EASTER_EGGS.length - 1);
  return EASTER_EGGS[index];
}

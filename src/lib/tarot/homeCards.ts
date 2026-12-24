import type { Dictionary } from "@/lang";

export const HOME_CARDS = {
  love: { label: "love", category: "love", spread: "love" },
  "yes-no": { label: "yesNo", category: "decision", spread: "yesno" },
  "one-card": { label: "oneCard", category: "instant-answer", spread: "triplet" },
  "three-cards": { label: "threeCards", category: "instant-answer", spread: "triplet" },
  work: { label: "work", category: "work", spread: "my-job" },
  family: { label: "family", category: "instant-answer", spread: "celtic-cross" },
  money: { label: "money", category: "instant-answer", spread: "celtic-cross" },
} as const satisfies Record<string, { label: keyof Dictionary["cards"]; category: string; spread: string }>;

export type HomeCardSlug = keyof typeof HOME_CARDS;

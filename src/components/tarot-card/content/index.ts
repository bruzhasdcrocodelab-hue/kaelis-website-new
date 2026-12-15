import type { Locale } from "@/lang";
import en from "./en";
import ru from "./ru";
import uk from "./uk";

// Temporary sample interpretations until Tarot Card Pages supports the new sections.
export function getCardContent(locale: Locale, name: string) {
  return { en, ru, uk }[locale](name);
}

export type CardContent = ReturnType<typeof getCardContent>;

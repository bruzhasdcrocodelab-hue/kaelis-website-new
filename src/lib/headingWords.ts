import type { Locale } from "@/lang";

export function splitHeadingWords(title: string, locale: Locale): string[] {
  // Keep the nonbreaking spaces used inside French guillemets in the same word group.
  const separator = locale === "fr" ? /[^\S\u00a0\u202f]+/ : /\s+/;
  return title.replace(/\u00ad/g, "").trim().split(separator);
}

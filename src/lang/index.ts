import en, { type Dictionary } from "./en";
import ru from "./ru";
import uk from "./uk";
import es from "./es";
import pl from "./pl";
import de from "./de";
import fr from "./fr";
import type { Locale } from "./locales";

export { htmlLang, locales, type Locale } from "./locales";
export type { Dictionary };

export const defaultLocale: Locale = "en";
export const dictionaries: Record<Locale, Dictionary> = { en, ru, uk, es, pl, de, fr };

export function pluralizeCardCount(
  locale: Locale,
  count: number,
  words: { cardWordOne: string; cardWordFew: string; cardWordMany: string },
): string {
  const form = new Intl.PluralRules(locale).select(count);
  if (form === "one") return words.cardWordOne;
  if (form === "few") return words.cardWordFew;
  return words.cardWordMany;
}

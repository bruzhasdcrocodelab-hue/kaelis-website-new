import { cardTextParts } from "@/lib/tarotCardText";
import type { Locale } from "@/lang";
import type { TarotCardEditorialContent } from "@/lib/tarotCardPages";
import en from "./en";
import ru from "./ru";
import uk from "./uk";
import es from "./es";
import pl from "./pl";
import de from "./de";
import fr from "./fr";

export function getCardContent(
  locale: Locale,
  name: string,
  page: TarotCardEditorialContent,
) {
  const ui = { en, ru, uk, es, pl, de, fr }[locale](name);
  const contexts = page.contexts ?? [];
  const nav = [
    { id: "meaning", icon: "book", label: ui.nav.meaning },
    { id: "yes", icon: "yes", label: ui.nav.yes },
    { id: "day", icon: "sun", label: ui.nav.day },
    ...contexts.map((t) => ({
      id: t.anchor,
      icon: t.icon,
      label: t.navigation,
    })),
    { id: "pairs", icon: "cards", label: ui.nav.pairs },
    { id: "example", icon: "star", label: ui.nav.example },
    { id: "faq", icon: "faq", label: ui.nav.faq },
  ] as const;
  return {
    ...ui,
    hero: { ...ui.hero, ...page.hero },
    upright: page.meaning.upright,
    reversed: page.meaning.reversed,
    yes: { ...ui.yes, ...page.yes },
    day: { ...ui.day, ...page.day },
    nav,
    contexts,
    related: page.related,
    pairs: { ...ui.pairs, items: page.pairs },
    example: { ...ui.example, ...page.example },
    symbols: { ...ui.symbols, ...page.symbols },
    person: { ...ui.person, text: page.person },
    advice: { ...ui.advice, text: page.advice },
    faq: (page.faq ?? []).map(({ question, answer }) => ({
      question: cardTextParts(question),
      answer: cardTextParts(answer),
    })),
    complete: Boolean(
      page.yes &&
      page.day &&
      contexts.length === 2 &&
      contexts.every((t) => t.sections?.length) &&
      page.pairs?.length &&
      page.example?.cards?.length === 3 &&
      page.symbols?.items?.length &&
      page.faq?.length,
    ),
  };
}
export type CardContent = ReturnType<typeof getCardContent>;

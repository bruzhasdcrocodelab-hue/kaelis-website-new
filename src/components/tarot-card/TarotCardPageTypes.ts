import type { ComponentProps } from "react";
import FaqSection from "@/components/faq/FaqSection";
import type { Locale } from "@/lang";
import type { TarotGuideCard } from "@/lib/tarotCards";
import { cardPageCopy } from "@/lib/tarotCardPage";
import type { TarotCardEditorialContent } from "@/lib/tarotCardPages";

type TarotCardPageStrings = ReturnType<typeof cardPageCopy>;
type TarotFaqItems = ComponentProps<typeof FaqSection>["items"];

export type TarotCardSectionProps = {
  locale: Locale;
  card: TarotGuideCard;
  previous?: TarotGuideCard;
  next?: TarotGuideCard;
  cards?: TarotGuideCard[];
  d: any;
  t: TarotCardPageStrings;
  name: string;
  title: string;
  isHermit: boolean;
  faqItems: TarotFaqItems;
  positionLabels: string[];
};

export type TarotHeroSectionProps = {
  dictionary: import("@/lang").Dictionary;
  locale: Locale;
  card: TarotGuideCard;
  d: any;
  t: TarotCardPageStrings;
  name: string;
  sectionName: string;
  major: boolean;
  deckName: string;
};

import type { Locale, Dictionary } from "@/lang";
import type { BreadcrumbItem } from "@/components/seo/Breadcrumbs";
import type { TarotGuideCard } from "@/lib/tarotCards";
import type { TarotDeckInfo } from "@/lib/tarotCardPages";
import type { CardContent } from "./content";

export type CardPageProps = {
  locale: Locale;
  dictionary: Dictionary;
  breadcrumbs: BreadcrumbItem[];
  card: TarotGuideCard;
  cards: TarotGuideCard[];
  previous?: TarotGuideCard;
  next?: TarotGuideCard;
  deckInfo?: TarotDeckInfo;
  roman?: string;
  content: CardContent;
};

export type SectionProps = Pick<CardPageProps, "locale" | "card" | "content">;

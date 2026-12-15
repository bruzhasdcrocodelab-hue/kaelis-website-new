import "server-only";
import type { PortableTextBlock } from "@portabletext/types";
import { sanityClient } from "@/lib/articles/client";
import type { Locale } from "@/lang";
import { getCard } from "@/lib/tarotCardPage";
import { tarotGuideCards, type TarotGuideCard, type TarotCardSection } from "@/lib/tarotCards";

export type TarotInternalLink = { label: string; href: string };

export type TarotExample = {
  cardSlug?: string;
  cardTitle?: string;
  heading?: string;
  question?: string;
  cardDescriptionLabel?: string;
  quickReadLabel?: string;
  quickReadText?: string;
  fullDescriptionLabel?: string;
  details?: Array<{ _key?: string; title: string; text: string }>;
  askLabel?: string;
  readingHref?: string;
};

export type TarotCardEditorialContent = {
  hero: {
    h1: string;
    roman?: string;
    lead: string;
    description: string;
    image?: { alt?: string; url?: string };
  };
  meaning: {
    heading: string;
    introduction: string;
    searchKeywords: string[];
    upright: { keywords?: string[]; text?: string; selfPrompt: string };
    reversed: { keywords?: string[]; text?: string; selfPrompt: string };
  };
  topics: {
    heading: string;
    items: Array<{
      _key?: string;
      title: string;
      iconPath?: string;
      uprightText: string;
      reversedText: string;
      link?: TarotInternalLink;
    }>;
  };
  spreads: {
    heading: string;
    description: PortableTextBlock[];
    example?: TarotExample;
    cards: Array<{
      _key?: string;
      heading: string;
      question: string;
      description: PortableTextBlock[];
      positions: Array<{ _key?: string; title: string; text: string }>;
      readingHref?: string;
      buttonLabel?: string;
    }>;
    relatedLinks?: TarotInternalLink[];
  };
  symbols: {
    heading: string;
    description: string;
    items: Array<{ _key?: string; title: string; text: string }>;
    note?: string;
  };
  combinations: {
    heading: string;
    description: string;
    items: Array<{ _key?: string; title: string; text: string }>;
  };
  faq: {
    heading: string;
    items: Array<{
      _key: string;
      question: PortableTextBlock[];
      answer: PortableTextBlock[];
    }>;
  };
  action: {
    heading: string;
    description: string;
    link: TarotInternalLink;
  };
};

export type TarotCardPageRecord = {
  language: "en" | "ru" | "ua";
  cardSlug: string;
  content: TarotCardEditorialContent;
  seo?: {
    title?: string;
    description?: string;
    keywords?: string;
    ogType?: "website";
    twitterCard?: "summary" | "summary_large_image";
    noIndex?: boolean;
    image?: { alt?: string; url?: string };
  };
};

export type TarotDeckInfo = {
  deckName: string;
  categories: Record<TarotCardSection, string>;
};

type RawCardPage = Partial<TarotCardPageRecord> & {
  content?: Partial<TarotCardEditorialContent>;
};

const cardPageProjection = `{
  language,
  cardSlug,
  "content": {
    "hero": hero { h1, roman, lead, description, "image": image { altText, "url": image.asset->url } },
    "meaning": meaning { heading, introduction, searchKeywords, upright { keywords, text, selfPrompt }, reversed { keywords, text, selfPrompt } },
    "topics": topics { heading, items[] { _key, title, iconPath, uprightText, reversedText, link { label, href } } },
    "spreads": spreads {
      heading,
      description,
      example { cardSlug, cardTitle, heading, question, cardDescriptionLabel, quickReadLabel, quickReadText, fullDescriptionLabel, details[]{_key, title, text}, askLabel, readingHref },
      cards[] { _key, heading, question, description, positions[]{_key, title, text}, readingHref, buttonLabel },
      relatedLinks[]{_key, label, href}
    },
    "symbols": symbols { heading, description, items[]{_key, title, text}, note },
    "combinations": combinations { heading, description, items[]{_key, title, text} },
    "faq": faq { heading, items[]{_key, question, answer} },
    "action": action { heading, description, link { label, href } }
  },
  seo { title, description, keywords, ogType, twitterCard, noIndex, "image": image { "alt": altText, "url": image.asset->url } }
}`;

function sanityLocale(locale: Locale) {
  return locale === "uk" ? "ua" : locale;
}

function isComplete(page: RawCardPage | null): page is TarotCardPageRecord {
  const content = page?.content;
  return Boolean(
    page?.cardSlug &&
      content?.hero?.h1 && content.hero.lead && content.hero.description &&
      content.meaning?.heading && content.meaning.introduction &&
      content.meaning.upright?.selfPrompt && content.meaning.reversed?.selfPrompt &&
      content.topics?.heading && content.topics.items?.length &&
      content.spreads?.heading && content.spreads.description?.length && content.spreads.cards?.length &&
      content.symbols?.heading && content.symbols.description && content.symbols.items?.length &&
      content.combinations?.heading && content.combinations.description && content.combinations.items?.length &&
      content.faq?.heading && content.faq.items?.length &&
      content.action?.heading && content.action.description && content.action.link?.href &&
      page.seo?.title && page.seo.description,
  );
}

export async function getTarotCardPage(locale: Locale, cardSlug: string): Promise<TarotCardPageRecord | null> {
  const page = await sanityClient.fetch<RawCardPage | null>(
    `*[_type == "tarotCardPage" && language == $locale && cardSlug == $cardSlug][0]${cardPageProjection}`,
    { locale: sanityLocale(locale), cardSlug },
  );
  return isComplete(page) ? page : null;
}

export async function getTarotDeckInfo(locale: Locale): Promise<TarotDeckInfo | null> {
  return sanityClient.fetch<TarotDeckInfo | null>(
    `*[_type == "tarotDeckInfo" && language == $locale][0]{deckName, categories}`,
    { locale: sanityLocale(locale) },
  );
}

export async function getTarotGuideCards(locale: Locale): Promise<TarotGuideCard[]> {
  const pages = await sanityClient.fetch<Array<{
    cardSlug: string;
    meaning?: TarotCardEditorialContent["meaning"];
    image?: string;
  }>>(
    `*[_type == "tarotCardPage" && language == $locale]{cardSlug, meaning, "image": hero.image.asset->url}`,
    { locale: sanityLocale(locale) },
  );
  const pageBySlug = new Map(pages.map((page) => [page.cardSlug, page]));

  return tarotGuideCards.map((card) => {
    const page = pageBySlug.get(card.slug);
    const localizedCard = getCard(card.slug) ?? card;
    const upright = page?.meaning?.upright?.keywords?.filter(Boolean) ?? [];
    const reversed = page?.meaning?.reversed?.keywords?.filter(Boolean) ?? [];
    const searchKeywords = page?.meaning?.searchKeywords?.filter(Boolean) ?? [];
    return {
      ...localizedCard,
      image: page?.image || localizedCard.image,
      keywords: searchKeywords.length ? searchKeywords : localizedCard.keywords,
      meanings: {
        ...localizedCard.meanings,
        [locale]: {
          upright: upright.length ? upright.join(", ") : localizedCard.meanings[locale].upright,
          reversed: reversed.length ? reversed.join(", ") : localizedCard.meanings[locale].reversed,
        },
      },
    };
  });
}

export async function getTarotCardSeoIndex(): Promise<Array<{
  language: "en" | "ru" | "ua";
  cardSlug: string;
  noIndex?: boolean;
}>> {
  return sanityClient.fetch(
    `*[_type == "tarotCardPage"]{language, cardSlug, "noIndex": seo.noIndex}`,
  );
}

import {
  keywordText,
  cardTextParts,
  type CardText,
  type CardKeyword,
} from "./tarotCardText";
import { faqTextToPlainText } from "./faq/content";
import "server-only";
import { sanityClient } from "@/lib/articles/client";
import { cache } from "react";
import { isUrlLocale, toLocale, toUrlLocale, type UrlLocale } from "@/lib/routing";
import type { Locale } from "@/lang";
import { getCard } from "@/lib/tarotCardPage";
import {
  tarotGuideCards,
  type TarotGuideCard,
  type TarotCardSection,
} from "@/lib/tarotCards";

type Paragraph = { title: string; text: CardText };
type Orientation = {
  keywords: CardKeyword[];
  text: CardText;
  example: CardText;
};
type Answer = { answer: CardText; text: CardText; note: CardText };
type Topic = {
  anchor: string;
  navigation: string;
  label: CardText;
  heading: string;
  icon: "heart" | "work" | "star" | "sun" | "book" | "moon" | "cards";
  question: CardText;
  action: string;
  href: string;
  sections: Paragraph[];
};
type Question = { question: CardText; answer: CardText };

export type TarotCardEditorialContent = {
  hero: {
    h1: string;
    roman?: string;
    lead: CardText;
    intro: CardText;
    image?: { alt?: string; url?: string };
  };
  meaning: {
    searchKeywords: string[];
    upright: Orientation;
    reversed: Orientation;
  };
  yes: Answer;
  day: Answer;
  contexts: Topic[];
  related?: { text: CardText; label: string; href: string } | null;
  pairs: Array<{ slug: string; question: CardText; text: CardText }>;
  example: {
    heading: string;
    cards: string[];
    text: CardText;
    detail: CardText;
    quote: CardText;
  };
  symbols: {
    positionY?: number;
    heading: string;
    intro: CardText;
    text: CardText;
    items: Paragraph[];
  };
  person: CardText;
  advice: CardText;
  faq: Question[];
};

export type TarotCardPageRecord = {
  language: UrlLocale;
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

export async function getTarotCardPage(locale: Locale, cardSlug: string) {
  // Published legacy documents only have the hero and two orientations in common.
  return sanityClient.fetch<TarotCardPageRecord | null>(
    `*[_type == "tarotCardPage" && language == $locale && cardSlug == $cardSlug][0]{
      language,cardSlug,
      "content":{
        "hero":hero{h1,roman,lead,"intro":coalesce(intro,description),"image":image{"alt":altText,"url":asset->url}},
        "meaning":meaning{searchKeywords,upright{keywords,text,"example":coalesce(example,selfPrompt)},reversed{keywords,text,"example":coalesce(example,selfPrompt)}},
        yes,day,contexts,related,pairs,example,symbols,person,advice,"faq":faq[]{question,answer}
      },
      seo {title,description,keywords,ogType,twitterCard,noIndex,"image":image{"alt":altText,"url":image.asset->url}}
    }`,
    { locale: toUrlLocale(locale), cardSlug },
  );
}

export async function getTarotDeckInfo(
  locale: Locale,
): Promise<TarotDeckInfo | null> {
  return sanityClient.fetch<TarotDeckInfo | null>(
    `*[_type == "tarotDeckInfo" && language == $locale][0]{deckName, categories}`,
    { locale: toUrlLocale(locale) },
  );
}

export async function getTarotGuideCards(
  locale: Locale,
): Promise<TarotGuideCard[]> {
  const pages = await sanityClient.fetch<
    Array<{
      cardSlug: string;
      meaning?: TarotCardEditorialContent["meaning"];
      image?: string;
      alt?: string;
      name?: string;
      hasPage: boolean;
    }>
  >(
    `*[_type == "tarotCardPage" && language == $locale]{cardSlug,"hasPage":defined(hero.h1) && defined(meaning.upright) && defined(meaning.reversed),"name":hero.h1,"alt":hero.image.altText,meaning{searchKeywords,upright{keywords},reversed{keywords}}, "image": hero.image.asset->url}`,
    { locale: toUrlLocale(locale) },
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
      name: {
        ...localizedCard.name,
        [locale]: page?.name || localizedCard.name[locale],
      },
      alt: page?.alt,
      hasPage: page?.hasPage ?? false,
      image: page?.image || localizedCard.image,
      keywords: searchKeywords.length ? searchKeywords : localizedCard.keywords,
      meanings: {
        ...localizedCard.meanings,
        [locale]: {
          upright: upright.length
            ? upright
                .map((keyword) =>
                  faqTextToPlainText(cardTextParts(keywordText(keyword))),
                )
                .join(", ")
            : localizedCard.meanings[locale].upright,
          reversed: reversed.length
            ? reversed
                .map((keyword) =>
                  faqTextToPlainText(cardTextParts(keywordText(keyword))),
                )
                .join(", ")
            : localizedCard.meanings[locale].reversed,
        },
      },
    };
  });
}

export const getTarotCardSeoIndex = cache(async (): Promise<
  Array<{
    language: UrlLocale;
    cardSlug: string;
    noIndex?: boolean;
  }>
> => {
  return sanityClient.fetch(
    `*[_type == "tarotCardPage" && defined(hero.h1) && defined(meaning.upright) && defined(meaning.reversed)]{language, cardSlug, "noIndex": seo.noIndex}`,
  );
});

export function getIndexableCardLocales(pages: Awaited<ReturnType<typeof getTarotCardSeoIndex>>, slug: string) {
  return pages.flatMap(page =>
    page.cardSlug === slug && !page.noIndex && isUrlLocale(page.language) ? [toLocale(page.language)] : [],
  );
}

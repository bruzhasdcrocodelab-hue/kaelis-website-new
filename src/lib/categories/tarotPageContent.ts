import "server-only";
import { cache } from "react";
import { isUrlLocale, toLocale, toUrlLocale } from "@/lib/routing";
import type {Locale} from "@/lang";
import {sanityClient} from "@/lib/articles/client";
import { defaultSpreadSlug, redirectsDefaultSpread } from "./catalog";
import type {TarotPageContent} from "./tarotPage";

type RawImage = {
  alt?: string;
  image?: {
    asset?: {
      url?: string;
      metadata?: {
        dimensions?: {
          width?: number;
          height?: number;
        };
      };
    };
  };
};

type RawTarotPage = Omit<TarotPageContent, "seo"> & {
  faq?: Array<Omit<TarotPageContent["faq"][number], "question" | "answer" | "questionText" | "answerText"> & {
    question?: TarotPageContent["faq"][number]["question"] | string;
    answer?: TarotPageContent["faq"][number]["answer"] | string;
    questionText?: string;
    answerText?: string;
  }>;
  seo?: Omit<TarotPageContent["seo"], "image"> & { image?: RawImage };
};

const imageProjection = `{
  "alt": altText,
  image {
    asset->{
      url,
      metadata { dimensions { width, height } }
    }
  }
}`;

const tarotPageProjection = `{
  "id": _id,
  hero,
  spreadsSection,
  learning,
  exampleQuestions[]{_key, text},
  example,
  faq[] { _key, question, answer, "questionText": pt::text(question), "answerText": pt::text(answer) },
  seo {
    title,
    description,
    keywords,
    ogType,
    twitterCard,
    noIndex,
    "image": image ${imageProjection}
  }
}`;

function mapImage(image?: RawImage): TarotPageContent["seo"]["image"] {
  const asset = image?.image?.asset;
  if (!asset?.url) return undefined;
  return {
    alt: image?.alt ?? "",
    url: asset.url,
    width: asset.metadata?.dimensions?.width,
    height: asset.metadata?.dimensions?.height,
  };
}

function legacyTextToPortableText(value: string): TarotPageContent["faq"][number]["question"] {
  return [{ _key: "legacy", _type: "block", children: [{ _key: "legacy", _type: "span", text: value, marks: [] }], markDefs: [], style: "normal" }];
}

function mapFaqItem(item: NonNullable<RawTarotPage["faq"]>[number]): TarotPageContent["faq"][number] | null {
  if (!item._key || !item.question || !item.answer) return null;
  const question = typeof item.question === "string" ? legacyTextToPortableText(item.question) : item.question;
  const answer = typeof item.answer === "string" ? legacyTextToPortableText(item.answer) : item.answer;
  return {
    _key: item._key,
    question,
    answer,
    questionText: item.questionText ?? (typeof item.question === "string" ? item.question : ""),
    answerText: item.answerText ?? (typeof item.answer === "string" ? item.answer : ""),
  };
}

function mapTarotPage(page: RawTarotPage | null): TarotPageContent | null {
  if (!page?.hero?.h1 || !page.hero.shortDescription || !(page.hero.descriptionContent?.length || page.hero.description) || !page.learning?.content?.length || !page.seo?.title || !page.seo.description) return null;
  return {
    id: page.id,
    hero: page.hero,
    spreadsSection: page.spreadsSection,
    learning: page.learning,
    exampleQuestions: page.exampleQuestions ?? [],
    example: page.example,
    faq: (page.faq ?? []).flatMap((item) => {
      const mapped = mapFaqItem(item);
      return mapped ? [mapped] : [];
    }),
    seo: {
      title: page.seo.title,
      description: page.seo.description,
      h1: page.hero.h1,
      keywords: page.seo.keywords,
      ogType: page.seo.ogType,
      twitterCard: page.seo.twitterCard,
      noIndex: page.seo.noIndex,
      image: mapImage(page.seo.image),
    },
  };
}

export async function getTarotPage(locale: Locale, categorySlug: string, spreadSlug?: string): Promise<TarotPageContent | null> {
  const page = await sanityClient.fetch<RawTarotPage | null>(
    `*[_type == "tarotPage" && language == $locale && categorySlug == $categorySlug && coalesce(spreadSlug, "") == $spreadSlug][0]${tarotPageProjection}`,
    { locale: toUrlLocale(locale), categorySlug, spreadSlug: spreadSlug ?? "" },
  );
  return mapTarotPage(page);
}

export async function getTarotPageCards(locale: Locale, categorySlug: string): Promise<Record<string, Pick<TarotPageContent["hero"], "shortDescription" | "iconPath">>> {
  const pages = await sanityClient.fetch<Array<{ spreadSlug?: string; hero?: Pick<TarotPageContent["hero"], "shortDescription" | "iconPath"> }>>(
    `*[_type == "tarotPage" && language == $locale && categorySlug == $categorySlug && defined(spreadSlug)]{ spreadSlug, hero { shortDescription, iconPath } }`,
    { locale: toUrlLocale(locale), categorySlug },
  );
  return Object.fromEntries(pages.flatMap((page) => page.spreadSlug && page.hero?.shortDescription ? [[page.spreadSlug, page.hero]] : []));
}

export async function getTarotCategoryCards(locale: Locale): Promise<Record<string, Pick<TarotPageContent["hero"], "shortDescription">>> {
  const pages = await sanityClient.fetch<Array<{ categorySlug?: string; hero?: Pick<TarotPageContent["hero"], "shortDescription"> }>>(
    `*[_type == "tarotPage" && language == $locale && !defined(spreadSlug)]{ categorySlug, hero { shortDescription } }`,
    { locale: toUrlLocale(locale) },
  );
  return Object.fromEntries(pages.flatMap((page) => page.categorySlug && page.hero?.shortDescription ? [[page.categorySlug, page.hero]] : []));
}

export const getTarotPageRoutes = cache(async (
  options?: { includeRedirects?: boolean },
): Promise<Array<{ locale: Locale; path: string; updatedAt: string; noIndex?: boolean }>> => {
  const pages = await sanityClient.fetch<Array<{ language?: string; noIndex?: boolean; categorySlug?: string; spreadSlug?: string; _updatedAt: string }>>(
    `*[_type == "tarotPage" && defined(categorySlug) && defined(hero.h1) && defined(hero.shortDescription) && (count(hero.descriptionContent) > 0 || defined(hero.description)) && count(learning.content) > 0 && defined(seo.title) && defined(seo.description)]{ language, categorySlug, spreadSlug, _updatedAt, "noIndex": seo.noIndex }`,
  );
  return pages.flatMap((page) => {
    if (!page.language || !isUrlLocale(page.language) || !page.categorySlug) return [];
    if (!options?.includeRedirects && page.spreadSlug && redirectsDefaultSpread(page.categorySlug)
      && page.spreadSlug === defaultSpreadSlug(page.categorySlug, [])) return [];
    return [{
      locale: toLocale(page.language),
      path: `/tarot/${page.categorySlug}${page.spreadSlug ? `/${page.spreadSlug}` : ""}`,
      updatedAt: page._updatedAt,
      noIndex: page.noIndex,
    }];
  });
});

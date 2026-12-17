import type { Metadata } from "next";
import { notFound } from "next/navigation";
import RouteAnalytics from "@/components/RouteAnalytics";
import JsonLd from "@/components/seo/JsonLd";
import TarotCardsPageView, {
  tarotCardsCopy,
} from "@/components/tarot-cards/TarotCardsPageView";
import { dictionaries } from "@/lang";
import { isUrlLocale, localizedHref, toLocale } from "@/lib/routing";
import { ogImagePath, siteOrigin } from "@/lib/seo";
import { getTarotGuideCards } from "@/lib/tarotCardPages";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string }> };

const seo = {
  en: {
    title: "Tarot Card Meanings: All 78 Cards | Kaelis",
    description:
      "Explore all 78 Tarot card meanings. Search the deck, browse the Major Arcana and four suits, and learn what cards mean upright and reversed.",
  },
  ru: {
    title: "Значения всех 78 карт Таро — справочник | Kaelis",
    description:
      "Изучите значения всех 78 карт Таро. Ищите карту по названию, выбирайте арканы и масти, узнавайте значения в прямом и перевёрнутом положении.",
  },
  uk: {
    title: "Значення всіх 78 карт Таро — довідник | Kaelis",
    description:
      "Дізнайтеся значення всіх 78 карт Таро. Шукайте карти за назвою, переглядайте аркани й масті, читайте значення у прямому та перевернутому положенні.",
  },
} as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isUrlLocale(locale)) return {};
  const language = toLocale(locale);
  const entry = seo[language];
  const canonical = localizedHref(language, "/tarot/cards");
  return {
    metadataBase: new URL(siteOrigin),
    title: { absolute: entry.title },
    description: entry.description,
    alternates: {
      canonical,
      languages: {
        en: localizedHref("en", "/tarot/cards"),
        ru: localizedHref("ru", "/tarot/cards"),
        uk: localizedHref("uk", "/tarot/cards"),
        "x-default": localizedHref("en", "/tarot/cards"),
      },
    },
    openGraph: {
      type: "website",
      title: entry.title,
      description: entry.description,
      url: canonical,
      locale:
        language === "uk" ? "uk_UA" : language === "ru" ? "ru_RU" : "en_US",
      images: [
        { url: ogImagePath, width: 1200, height: 630, alt: entry.title },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [ogImagePath],
    },
  };
}

export default async function TarotCardsPage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const title = seo[language].title;
  const cards = await getTarotGuideCards(language);
  return (
    <>
      <RouteAnalytics pathname={`/${locale}/tarot/cards`} pageTitle={title} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description: seo[language].description,
          url: new URL(
            localizedHref(language, "/tarot/cards"),
            siteOrigin,
          ).toString(),
          mainEntity: {
            "@type": "ItemList",
            numberOfItems: cards.length,
            itemListElement: cards.map((card, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: card.name[language],
              url: new URL(
                localizedHref(language, `/tarot/cards/${card.slug}`),
                siteOrigin,
              ).toString(),
            })),
          },
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: [
            {
              "@type": "ListItem",
              position: 1,
              name: dictionaries[language].header.logo,
              item: new URL(
                localizedHref(language, "/"),
                siteOrigin,
              ).toString(),
            },
            {
              "@type": "ListItem",
              position: 2,
              name: tarotCardsCopy[language].title,
              item: new URL(
                localizedHref(language, "/tarot/cards"),
                siteOrigin,
              ).toString(),
            },
          ],
        }}
      />
      <TarotCardsPageView
        dictionary={dictionaries[language]}
        locale={language}
        cards={cards}
      />
    </>
  );
}

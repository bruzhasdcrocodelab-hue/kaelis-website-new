import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import RouteAnalytics from "@/components/RouteAnalytics";
import TarotCardPageView from "@/components/tarot-card/TarotCardPageView";
import { getCardContent } from "@/components/tarot-card/content";
import { cache } from "react";
import { faqTextToPlainText } from "@/lib/faq/content";
import { dictionaries, type Locale } from "@/lang";
import { cardPageCopy, getCard } from "@/lib/tarotCardPage";
import {
  getTarotCardPage,
  getTarotDeckInfo,
  getTarotGuideCards,
} from "@/lib/tarotCardPages";
import { tarotGuideCards } from "@/lib/tarotCards";
import { isUrlLocale, localizedHref, toLocale } from "@/lib/routing";
import { ogImagePath, siteOrigin } from "@/lib/seo";

export const revalidate = 3600;

type Props = { params: Promise<{ locale: string; slug: string }> };

function openGraphImageUrl(source: string) {
  const image = new URL(source, siteOrigin);
  if (image.hostname === "cdn.sanity.io") {
    image.searchParams.set("w", "1200");
    image.searchParams.set("h", "630");
    image.searchParams.set("fit", "fill");
    // Sanity needs an explicit transparent background to pad portrait artwork.
    image.searchParams.set("bg", "00000000");
    image.searchParams.set("auto", "format");
  }
  return image.toString();
}

const seoCopy = {
  en: {
    title: (name: string) =>
      `${name} Tarot Card Meaning: Upright, Reversed & Reading | Kaelis`,
    description: (name: string) =>
      `Discover what ${name} means in a Tarot reading. Explore its upright and reversed meanings, love and work interpretations, and how to read it in a spread.`,
  },
  ru: {
    title: (name: string) =>
      `${name} Таро — значение карты в раскладах | Kaelis`,
    description: (name: string) =>
      `Что означает карта Таро «${name}» в прямом и перевёрнутом положении, в любви и работе. Примеры чтения в раскладах и сочетания с другими картами.`,
  },
  uk: {
    title: (name: string) =>
      `${name} Таро — значення карти в розкладах | Kaelis`,
    description: (name: string) =>
      `Що означає карта Таро «${name}» у прямому та перевернутому положенні, у коханні й роботі. Приклади читання в розкладах і поєднання з іншими картами.`,
  },
} as const;

export function generateStaticParams() {
  return ["en", "ru", "ua"].flatMap((locale) =>
    tarotGuideCards.map((card) => ({ locale, slug: card.slug })),
  );
}

const resolveCard = cache(async (language: Locale, slug: string) => {
  const card = getCard(slug);
  if (!card) return null;
  const page = await getTarotCardPage(language, slug);
  if (
    !page?.content.hero?.h1 ||
    !page.content.meaning?.upright ||
    !page.content.meaning.reversed
  )
    return null;
  const name = page.content.hero.h1;
  const path = `/tarot/cards/${slug}`;
  return {
    card,
    name,
    path,
    hero: page.content.hero,
    editorial: page.content,
    seo: page?.seo,
    title: page?.seo?.title || seoCopy[language].title(name),
    description: page?.seo?.description || seoCopy[language].description(name),
    canonical: localizedHref(language, path),
  };
});

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale)) return {};
  const language = toLocale(locale);
  const data = await resolveCard(language, slug);
  if (!data) return {};
  const { name, path, title, description, canonical, seo, hero } = data;
  const image = openGraphImageUrl(
    seo?.image?.url || hero?.image?.url || ogImagePath,
  );
  const keywords = seo?.keywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  return {
    metadataBase: new URL(siteOrigin),
    title: { absolute: title },
    description,
    keywords,
    robots: seo?.noIndex ? { index: false, follow: false } : undefined,
    alternates: {
      canonical,
      languages: {
        en: localizedHref("en", path),
        ru: localizedHref("ru", path),
        uk: localizedHref("uk", path),
        "x-default": localizedHref("en", path),
      },
    },
    openGraph: {
      type: seo?.ogType ?? "article",
      title,
      description,
      url: canonical,
      locale:
        language === "uk" ? "uk_UA" : language === "ru" ? "ru_RU" : "en_US",
      images: [
        {
          url: image,
          width: 1200,
          height: 630,
          alt: seo?.image?.alt ?? hero?.image?.alt ?? name,
        },
      ],
    },
    twitter: {
      card: seo?.twitterCard ?? "summary_large_image",
      title,
      description,
      images: [image],
    },
  };
}

export default async function TarotCardPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const [data, deckInfo, cards] = await Promise.all([
    resolveCard(language, slug),
    getTarotDeckInfo(language),
    getTarotGuideCards(language),
  ]);
  if (!data) notFound();
  const { card, hero, name, title, description, canonical, path } = data;
  const index = cards.findIndex((entry) => entry.slug === slug);
  const image = hero?.image?.url || cards[index]?.image || card.image;
  const dictionary = dictionaries[language];
  const breadcrumbs = [
    { label: dictionary.header.logo, href: "/" },
    { label: cardPageCopy(language).breadcrumb, href: "/tarot/cards" },
    { label: name },
  ];
  const url = new URL(canonical, siteOrigin).toString();
  const content = getCardContent(language, name, data.editorial);
  return (
    <>
      <RouteAnalytics pathname={canonical} pageTitle={title} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Article",
          headline: `${name} ${content.hero.suffix}`,
          description,
          image: new URL(image, siteOrigin).toString(),
          mainEntityOfPage: url,
          inLanguage: language,
          author: { "@type": "Organization", name: "Kaelis" },
          publisher: {
            "@type": "Organization",
            name: "Kaelis",
            url: siteOrigin,
          },
        }}
      />
      {content.complete && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: content.faq.map((item) => ({
              "@type": "Question",
              name: faqTextToPlainText(item.question),
              acceptedAnswer: {
                "@type": "Answer",
                text: faqTextToPlainText(item.answer),
              },
            })),
          }}
        />
      )}
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement: breadcrumbs.map((item, i) => ({
            "@type": "ListItem",
            position: i + 1,
            name: item.label,
            item: new URL(
              localizedHref(language, item.href ?? path),
              siteOrigin,
            ).toString(),
          })),
        }}
      />
      <TarotCardPageView
        dictionary={dictionary}
        locale={language}
        card={{
          ...card,
          image,
          alt: hero?.image?.alt,
          name: { ...card.name, [language]: name },
        }}
        breadcrumbs={breadcrumbs}
        previous={cards[index - 1]}
        next={cards[index + 1]}
        cards={cards}
        content={content}
        deckInfo={deckInfo ?? undefined}
        roman={hero?.roman}
      />
    </>
  );
}

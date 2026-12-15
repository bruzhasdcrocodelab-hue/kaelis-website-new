import type { Metadata } from "next";
import { notFound } from "next/navigation";
import JsonLd from "@/components/seo/JsonLd";
import RouteAnalytics from "@/components/RouteAnalytics";
import TarotCardPageView from "@/components/tarot-card/TarotCardPageView";
import { getDefaultTarotCardPageContent } from "@/components/tarot-card/tarotCardPageDefaults";
import { dictionaries } from "@/lang";
import { getCard } from "@/lib/tarotCardPage";
import { getTarotCardPage, getTarotDeckInfo, getTarotGuideCards } from "@/lib/tarotCardPages";
import { tarotGuideCards } from "@/lib/tarotCards";
import { isUrlLocale, localizedHref, toLocale } from "@/lib/routing";
import { ogImagePath, siteOrigin } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

function openGraphImageUrl(source: string) {
  const image = new URL(source, siteOrigin);
  if (image.hostname === "cdn.sanity.io") {
    image.searchParams.set("w", "1200");
    image.searchParams.set("h", "630");
    image.searchParams.set("fit", "crop");
    image.searchParams.set("auto", "format");
  }
  return image.toString();
}

const seoCopy = {
  en: { title: (name: string) => `${name} Tarot Card Meaning: Upright, Reversed & Reading | Kaelis`, description: (name: string) => `Discover what ${name} means in a Tarot reading. Explore its upright and reversed meanings, love and work interpretations, and how to read it in a spread.` },
  ru: { title: (name: string) => `${name} Таро — значение карты в раскладах | Kaelis`, description: (name: string) => `Что означает карта Таро «${name}» в прямом и перевёрнутом положении, в любви и работе. Примеры чтения в раскладах и сочетания с другими картами.` },
  uk: { title: (name: string) => `${name} Таро — значення карти в розкладах | Kaelis`, description: (name: string) => `Що означає карта Таро «${name}» у прямому та перевернутому положенні, у коханні й роботі. Приклади читання в розкладах і поєднання з іншими картами.` },
} as const;

export function generateStaticParams() {
  return ["en", "ru", "ua"].flatMap((locale) => tarotGuideCards.map((card) => ({ locale, slug: card.slug })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale)) return {};
  const language = toLocale(locale);
  const card = getCard(slug);
  if (!card) return {};
  const page = await getTarotCardPage(language, slug);
  const path = `/tarot/cards/${slug}`;
  const title = page?.seo?.title ?? seoCopy[language].title(card.name[language]);
  const description = page?.seo?.description ?? seoCopy[language].description(card.name[language]);
  const canonical = localizedHref(language, path);
  const image = openGraphImageUrl(page?.seo?.image?.url ?? page?.content.hero.image?.url ?? ogImagePath);
  const keywords = page?.seo?.keywords
    ?.split(",")
    .map((keyword) => keyword.trim())
    .filter(Boolean);
  return {
    metadataBase: new URL(siteOrigin),
    title: { absolute: title },
    description,
    keywords,
    robots: page?.seo?.noIndex ? { index: false, follow: false } : undefined,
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
      type: page?.seo?.ogType ?? "website",
      title,
      description,
      url: canonical,
      locale: language === "uk" ? "uk_UA" : language === "ru" ? "ru_RU" : "en_US",
      images: [{
        url: image,
        width: 1200,
        height: 630,
        alt: page?.seo?.image?.alt ?? card.name[language],
      }],
    },
    twitter: { card: page?.seo?.twitterCard ?? "summary_large_image", title, description, images: [image] },
  };
}

export default async function TarotCardPage({ params }: Props) {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const card = getCard(slug);
  if (!card) notFound();
  const [page, deckInfo, cards] = await Promise.all([
    getTarotCardPage(language, slug),
    getTarotDeckInfo(language),
    getTarotGuideCards(language),
  ]);
  const cardsBySlug = new Map(cards.map((entry) => [entry.slug, entry]));
  const catalogCard = cardsBySlug.get(slug) ?? card;
  const meaning = page?.content.meaning;
  const pageCard = page ? {
    ...catalogCard,
    image: page.content.hero.image?.url || catalogCard.image,
    name: { ...catalogCard.name, [language]: page.content.hero.h1 || catalogCard.name[language] },
    keywords: meaning?.searchKeywords?.length ? meaning.searchKeywords : catalogCard.keywords,
    meanings: {
      ...catalogCard.meanings,
      [language]: {
        upright: meaning?.upright.text || catalogCard.meanings[language].upright,
        reversed: meaning?.reversed.text || catalogCard.meanings[language].reversed,
      },
    },
  } : catalogCard;
  const index = tarotGuideCards.findIndex((entry) => entry.slug === slug);
  const previous = index > 0 ? cardsBySlug.get(tarotGuideCards[index - 1].slug) : undefined;
  const next = index < tarotGuideCards.length - 1 ? cardsBySlug.get(tarotGuideCards[index + 1].slug) : undefined;
  const path = `/tarot/cards/${slug}`;
  const title = page?.seo?.title ?? seoCopy[language].title(card.name[language]);
  const description = page?.seo?.description ?? seoCopy[language].description(card.name[language]);
  const url = new URL(localizedHref(language, path), siteOrigin).toString();
  const image = openGraphImageUrl(page?.seo?.image?.url ?? page?.content.hero.image?.url ?? ogImagePath);
  const pageContent = page?.content ?? getDefaultTarotCardPageContent(language, pageCard);
  const faqText = (blocks: unknown[]) => blocks
    .map(block => {
      const children = (block as { children?: unknown[] }).children ?? [];
      return children.map(child => {
        if (typeof child !== "object" || child === null || !("text" in child)) return "";
        return typeof child.text === "string" ? child.text : "";
      }).join("");
    })
    .join(" ")
    .replace(/\s+/g, " ")
    .trim();
  const faqEntities = pageContent.faq.items.map(item => ({
    "@type": "Question",
    name: faqText(item.question),
    acceptedAnswer: { "@type": "Answer", text: faqText(item.answer) },
  })).filter(item => item.name && item.acceptedAnswer.text);
  return <>
    <RouteAnalytics pathname={`/${locale}${path}`} pageTitle={title} />
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "Article",
      headline: pageContent.hero.h1 || card.name[language],
      description,
      image: new URL(image, siteOrigin).toString(),
      mainEntityOfPage: url,
      inLanguage: language,
      author: { "@type": "Organization", name: "Kaelis" },
      publisher: { "@type": "Organization", name: "Kaelis" },
    }} />
    {faqEntities.length > 0 && <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqEntities,
    }} />}
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: dictionaries[language].header.logo, item: new URL(localizedHref(language, "/"), siteOrigin).toString() },
        { "@type": "ListItem", position: 2, name: language === "ru" ? "Карты Таро" : language === "uk" ? "Карти Таро" : "Tarot Cards", item: new URL(localizedHref(language, "/tarot/cards"), siteOrigin).toString() },
        { "@type": "ListItem", position: 3, name: card.name[language], item: url },
      ],
    }} />
    <TarotCardPageView dictionary={dictionaries[language]} locale={language} card={pageCard} previous={previous} next={next} cards={cards} pageContent={pageContent} deckInfo={deckInfo ?? undefined} />
  </>;
}

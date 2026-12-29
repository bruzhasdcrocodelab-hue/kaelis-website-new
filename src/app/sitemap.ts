import type { MetadataRoute } from "next";
import { locales, type Locale } from "@/lang/locales";
import { articleSlugBase, languageAlternates, localizedHref } from "@/lib/routing";
import { getArticleSlugs } from "@/lib/articles/content";
import { getTarotPageRoutes } from "@/lib/categories/tarotPageContent";
import { getIndexableCardLocales, getTarotCardSeoIndex } from "@/lib/tarotCardPages";
import { tarotGuideCards } from "@/lib/tarotCards";
import { policyHref, policyKeys } from "@/lib/policies/catalog";
import { siteOrigin } from "@/lib/seo";

// ISR - кеширование: sitemap, 24 часа.
export const revalidate = 86400;

const staticPaths = ["/", "/faq", "/tarot", "/tarot/cards", "/articles"];

function entry(locale: Locale, path: string, pathFor: (locale: Locale) => string | undefined) {
  return {
    url: new URL(localizedHref(locale, path), siteOrigin).href,
    alternates: { languages: languageAlternates(pathFor, siteOrigin) },
  };
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [articles, allTarotPages, cardPages] = await Promise.all([
    getArticleSlugs(),
    getTarotPageRoutes(),
    getTarotCardSeoIndex(),
  ]);
  const tarotPages = allTarotPages.filter(page => !page.noIndex);
  return [
    ...staticPaths.flatMap(path => locales.map(locale => entry(locale, path, () => path))),
    ...policyKeys.flatMap(key => locales.map(locale => entry(locale, policyHref(locale, key), target => policyHref(target, key)))),
    ...articles.map(article => ({
      ...entry(article.locale, `/articles/${article.slug}`, target => {
        const match = articles.find(item => item.locale === target && articleSlugBase(item.slug) === articleSlugBase(article.slug));
        return match ? `/articles/${match.slug}` : undefined;
      }),
      lastModified: new Date(article.updatedAt),
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...tarotPages.map(page => ({
      ...entry(page.locale, page.path, target =>
        tarotPages.some(item => item.locale === target && item.path === page.path) ? page.path : undefined,
      ),
      lastModified: new Date(page.updatedAt),
    })),
    ...tarotGuideCards.flatMap(card => {
      const path = `/tarot/cards/${card.slug}`;
      const available = getIndexableCardLocales(cardPages, card.slug);
      return available.map(locale => entry(locale, path, target => available.includes(target) ? path : undefined));
    }),
  ];
}

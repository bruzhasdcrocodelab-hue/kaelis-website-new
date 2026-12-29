import { notFound, permanentRedirect } from "next/navigation";
import { isUrlLocale, languageAlternates, localizedHref, toLocale, toUrlLocale } from "@/lib/routing";
import RouteAnalytics from "@/components/RouteAnalytics";
import CatalogProvider from "@/components/categories/CatalogProvider";
import CategoryPageView from "@/components/categories-page/CategoryPageView";
import ArticleSection from "@/components/article/ArticleSection/ArticleSection";
import { dictionaries } from "@/lang";
import { categoryHref, defaultSpreadSlug, redirectsDefaultSpread, resolveCatalogPath } from "@/lib/categories/catalog";
import { loadPublicCategories, loadPublicSpreads } from "@/lib/categories/server";
import { pageMetadataFromEntry, siteOrigin } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import { faqPageContent } from "@/lib/faq/content";
import { getTarotPage, getTarotPageCards, getTarotPageRoutes } from "@/lib/categories/tarotPageContent";

type Props = { params: Promise<{ locale: string; slug: string[] }> };

// ISR - кеширование: страницы категорий и раскладов, 24 часа.
export const revalidate = 86400;

export async function generateStaticParams() {
  const routes = await getTarotPageRoutes({ includeRedirects: true });
  return routes.map(route => ({
    locale: toUrlLocale(route.locale),
    slug: route.path.slice("/tarot/".length).split("/"),
  }));
}

export async function generateMetadata({ params }: Props) {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale) || slug.length > 2) notFound();
  const content = await getTarotPage(toLocale(locale), slug[0], slug[1]);
  if (!content) notFound();
  const path = `/tarot/${slug.join("/")}`;
  const routes = await getTarotPageRoutes();
  const languages = languageAlternates((target) =>
    routes.some(route => route.locale === target && route.path === path && !route.noIndex) ? path : undefined,
  );
  return pageMetadataFromEntry(toLocale(locale), path, content.seo, languages);
}

export default async function Category({ params }: Props) {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale) || slug.length > 2) notFound();
  const language = toLocale(locale);
  const [content, categories] = await Promise.all([
    getTarotPage(language, slug[0], slug[1]),
    loadPublicCategories(language),
  ]);
  if (!content) notFound();
  const category = categories.find((item) => item.slug === slug[0]);
  if (!category) notFound();
  const spreads = await loadPublicSpreads(language, category.id);
  const defaultSlug = defaultSpreadSlug(category.slug, spreads);
  const allSpreads = slug.length === 1 && defaultSlug && !spreads.some((spread) => spread.slug === defaultSlug)
    ? await loadPublicSpreads(language, null)
    : undefined;
  const defaultSpread = allSpreads?.find((spread) => spread.slug === defaultSlug);
  const resolved = resolveCatalogPath(categories, spreads, slug, defaultSpread);
  if (!resolved) notFound();
  if (slug.length === 2 && redirectsDefaultSpread(category.slug) && slug[1] === defaultSlug) {
    permanentRedirect(categoryHref(category.slug, language));
  }
  const current = resolved.spread ?? resolved.category;
  const categoryName = resolved.category.name;
  const currentName = current.name;
  const spreadCards = await getTarotPageCards(language, resolved.category.slug);
  const breadcrumbs = [
    { name: dictionaries[language].header.logo, path: "/" },
    { name: dictionaries[language].header.allTarotSpreads, path: "/tarot" },
    ...(slug.length === 2 ? [{ name: categoryName, path: `/tarot/${resolved.category.slug}` }] : []),
    { name: slug.length === 1 ? categoryName : currentName, path: `/tarot/${slug.join("/")}` },
  ];
  return <CatalogProvider locale={language} initialCatalog={{
    categories,
    spreadsByCategory: { [category.id]: spreads },
    ...(allSpreads ? { allSpreads } : {}),
  }}>
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: breadcrumbs.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        item: new URL(localizedHref(language, item.path), siteOrigin).toString(),
      })),
    }} />
    {content.faq.length ? <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: content.faq.map((item) => ({
        "@type": "Question",
        name: item.questionText,
        acceptedAnswer: { "@type": "Answer", text: item.answerText },
      })),
    }} /> : null}
    <RouteAnalytics pathname={`/${locale}/tarot/${slug.join("/")}`} pageTitle={content.seo.title} />
    <CategoryPageView
      dictionary={dictionaries[language]}
      locale={language}
      path={slug}
      content={content}
      faqHeading={faqPageContent[language].heading}
      spreadCards={spreadCards}
    >
      <ArticleSection locale={language} pageId={content.id} />
    </CategoryPageView>
  </CatalogProvider>;
}

import { notFound } from "next/navigation";
import { cache } from "react";
import { isUrlLocale, toLocale } from "@/lib/routing";
import RouteAnalytics from "@/components/RouteAnalytics";
import CatalogProvider from "@/components/categories/CatalogProvider";
import CategoriesListView from "@/components/categories-list-page/CategoriesListView";
import TarotCatalogLinks, { getTarotCatalogLinkGroups } from "@/components/seo/TarotCatalogLinks";
import { dictionaries, type Locale } from "@/lang";
import { loadPublicTarotCatalog } from "@/lib/categories/server";
import { getSeo, pageMetadata, pageMetadataFromEntry, pageTitle } from "@/lib/seo";
import { getTarotCategoryCards, getTarotPageRoutes } from "@/lib/categories/tarotPageContent";

// ISR - кеширование: каталог категорий и раскладов, 24 часа.
export const revalidate = 86400;

const getCatalogIndex = cache(async (language: Locale) => {
  const [catalog, routes] = await Promise.all([
    loadPublicTarotCatalog(language),
    getTarotPageRoutes(),
  ]);
  const publishedPaths = new Set(routes.filter(route => route.locale === language).map(route => route.path));
  const publishedCategories = catalog.categories.filter(category => publishedPaths.has(`/tarot/${category.slug}`));
  const groups = getTarotCatalogLinkGroups(language, publishedCategories, catalog.spreadsByCategory, publishedPaths);
  return { catalog, publishedCategories, groups };
});

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const entry = getSeo(language, "/tarot");
  if (language !== "ru" || !entry) return pageMetadata(language, "/tarot");

  const { groups } = await getCatalogIndex(language);
  const count = groups.reduce((total, group) => total + group.links.length, 0);
  const form = new Intl.PluralRules(language).select(count);
  const noun = form === "one" ? "расклад" : form === "few" ? "расклада" : "раскладов";
  const description = entry.description.replace("Десятки раскладов", `${count} ${noun}`);
  return pageMetadataFromEntry(language, "/tarot", { ...entry, description });
}

export default async function Categories({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const [{ catalog, publishedCategories, groups }, categoryCards] = await Promise.all([
    getCatalogIndex(language),
    getTarotCategoryCards(language),
  ]);
  return <CatalogProvider locale={language} initialCatalog={catalog}>
    <RouteAnalytics pathname={`/${locale}/tarot`} pageTitle={pageTitle(language, "/tarot")} />
    <CategoriesListView dictionary={dictionaries[language]} locale={language} categoryCards={categoryCards} publishedSlugs={publishedCategories.map(category => category.slug)}>
      <TarotCatalogLinks locale={language} groups={groups} />
    </CategoriesListView>
  </CatalogProvider>;
}

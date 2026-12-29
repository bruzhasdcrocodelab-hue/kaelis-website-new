import { notFound } from "next/navigation";
import type { Metadata } from "next";
import ArticlePageView from "@/components/article/ArticlePageView";
import RouteAnalytics from "@/components/RouteAnalytics";
import JsonLd from "@/components/seo/JsonLd";
import { dictionaries } from "@/lang";
import { getArticle, getArticleSlugs, getArticleTranslations } from "@/lib/articles/content";
import { isUrlLocale, languageAlternates, localizedHref, toLocale, toUrlLocale } from "@/lib/routing";
import { ogImagePath, openGraphLocale, siteOrigin } from "@/lib/seo";

// ISR - кеширование: страницы статей, 7 дней.
export const revalidate = 604800;

type Props = { params: Promise<{ locale: string; slug: string }> };

async function resolve(params: Props["params"]) {
  const { locale, slug } = await params;
  if (!isUrlLocale(locale) || !/^[a-z0-9][a-z0-9-]*$/.test(slug)) return null;
  const language = toLocale(locale);
  const expectedSuffix = locale;
  if (!slug.endsWith(`-${expectedSuffix}`)) return null;
  const article = await getArticle(language, slug);
  return article ? { locale, language, slug, article } : null;
}

export async function generateStaticParams() {
  const slugs = await getArticleSlugs();
  return slugs.map(item => ({ locale: toUrlLocale(item.locale), slug: item.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const data = await resolve(params);
  if (!data) notFound();
  const { language, slug, article } = data;
  const canonical = localizedHref(language, `/articles/${slug}`);
  const translations = new Map((await getArticleTranslations(slug)).map(item => [item.locale, `/articles/${item.slug}`]));
  const image = article.seo.image ?? article.cover;
  const imageUrl = image?.url ?? ogImagePath;
  const title = article.seo.title || article.title;
  const description = article.seo.description || article.description;
  return {
    metadataBase: new URL(siteOrigin),
    title: { absolute: title },
    description,
    keywords: article.seo.keywords.split(",").map(keyword => keyword.trim()).filter(Boolean),
    alternates: {
      canonical,
      languages: languageAlternates(target => translations.get(target)),
    },
    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      locale: openGraphLocale(language),
      publishedTime: article.date,
      modifiedTime: article.updatedAt,
      images: [{ url: imageUrl, width: image?.width ?? 1200, height: image?.height ?? 630, alt: image?.alt || article.title }],
    },
    twitter: {
      card: article.seo.twitterCard === "summary" ? "summary" : "summary_large_image",
      title,
      description,
      images: [imageUrl],
    },
  };
}

export default async function ArticlePage({ params }: Props) {
  const data = await resolve(params);
  if (!data) notFound();
  const { locale, language, slug, article } = data;
  const canonical = new URL(localizedHref(language, `/articles/${slug}`), siteOrigin).toString();
  const breadcrumbs = [
    { name: dictionaries[language].header.logo, path: "/" },
    { name: dictionaries[language].articles.title, path: "/articles" },
    { name: article.title, path: `/articles/${slug}` },
  ];
  const image = article.seo.image ?? article.cover;
  return <>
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
    <JsonLd data={{
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: article.title,
      description: article.seo.description || article.description,
      datePublished: article.date,
      dateModified: article.updatedAt,
      mainEntityOfPage: canonical,
      inLanguage: language,
      ...(image ? { image: image.url } : {}),
      publisher: { "@type": "Organization", name: "Kaelis", url: siteOrigin },
    }} />
    <RouteAnalytics pathname={`/${locale}/articles/${slug}`} pageTitle={article.seo.title || article.title} />
    <ArticlePageView dictionary={dictionaries[language]} locale={language} article={article} />
  </>;
}

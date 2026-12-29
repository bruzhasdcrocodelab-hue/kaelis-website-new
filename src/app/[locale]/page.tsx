import { notFound } from "next/navigation";
import { isUrlLocale, toLocale } from "@/lib/routing";
import RouteAnalytics from "@/components/RouteAnalytics";
import CatalogProvider from "@/components/categories/CatalogProvider";
import HomePageView from "@/components/main-page/HomePageView";
import JsonLd from "@/components/seo/JsonLd";
import { dictionaries, htmlLang, locales } from "@/lang";
import { getSocialData } from "@/lib/config/social_links";
import { pageMetadata, pageTitle, siteOrigin } from "@/lib/seo";

const siteUrl = new URL("/", siteOrigin).href;
const organizationId = `${siteUrl}#organization`;
const websiteId = `${siteUrl}#website`;
const socialProfiles = [
  ...new Set(
    locales.flatMap(locale =>
      getSocialData(locale).map(({ href }) => {
        const url = new URL(href);
        return `${url.origin}${url.pathname}`;
      }),
    ),
  ),
  "https://pl.pinterest.com/kaelismedia/",
];
const siteLanguages = locales.map(locale => htmlLang[locale]);

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  return pageMetadata(toLocale(locale), "/");
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  return (
    <CatalogProvider locale={language}>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": organizationId,
          name: "Kaelis",
          alternateName: ["Kaelis AI", "KaelisAI"],
          url: siteUrl,
          logo: new URL("/Icon.png", siteUrl).href,
          sameAs: socialProfiles,
        }}
      />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "WebSite",
          "@id": websiteId,
          name: "Kaelis",
          alternateName: ["Kaelis AI", "KaelisAI"],
          url: siteUrl,
          inLanguage: siteLanguages,
          publisher: { "@id": organizationId },
        }}
      />
      <RouteAnalytics pathname={`/${locale}`} pageTitle={pageTitle(language, "/")} />
      <HomePageView dictionary={dictionaries[language]} locale={language} />
    </CatalogProvider>
  );
}

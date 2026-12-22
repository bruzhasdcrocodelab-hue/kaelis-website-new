import { notFound } from "next/navigation";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import localFont from "next/font/local";
import { isUrlLocale, localizedHref, toLocale, urlLocales } from "@/lib/routing";
import GuestAuth from "@/components/GuestAuth";
import SiteProviders from "@/components/SiteProviders";
import JsonLd from "@/components/seo/JsonLd";
import { siteOrigin } from "@/lib/seo";
import { htmlLang } from "@/lang";
import { GOOGLE_ANALYTICS_ID } from "@/lib/config/constants";
import AnalyticsBootstrap from "@/components/AnalyticsBootstrap";
import "../globals.css";

const cormorantGaramond = Cormorant_Garamond({
  variable: "--font-cormorant-garamond",
  subsets: ["latin", "latin-ext", "cyrillic"],
  style: ["normal", "italic"],
});

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext", "cyrillic"],
  style: "normal",
});

const baskervvilleSc = localFont({
  variable: "--font-baskervville-sc",
  weight: "400",
  src: "../fonts/BaskervvilleSC-Regular.ttf",
});

export function generateStaticParams() {
  return urlLocales.map(locale => ({ locale }));
}

export default async function LocaleLayout({ children, params }: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const url = new URL(localizedHref(language), siteOrigin).toString();
  return <html lang={htmlLang[language]} className={`${baskervvilleSc.variable} ${cormorantGaramond.variable} ${manrope.variable} h-full antialiased`}>
    <head>
      {/* Keep the legacy Bing AI preference during Microsoft's transition. */}
      <meta name="bingbot" content="noarchive" />
      <meta name="google-site-verification" content="g-jH6mhfzaLWhtC-UJdgtCxQA1kFZ06dp-Vqyn5w5zQ" />
      <meta name="p:domain_verify" content="b5232c348e81fab7431587158e2e07e5" />
    </head>
    <body className="min-h-full flex flex-col">
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Organization",
        name: "Kaelis",
        url: siteOrigin,
      }} />
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "WebSite",
        name: "Kaelis",
        url,
        inLanguage: language,
      }} />
      <GuestAuth />
      <SiteProviders locale={language}>{children}</SiteProviders>
      <AnalyticsBootstrap measurementId={GOOGLE_ANALYTICS_ID} />
    </body>
  </html>;
}

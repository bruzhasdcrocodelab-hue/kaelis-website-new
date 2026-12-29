import { notFound } from "next/navigation";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/manrope";
import { isUrlLocale, toLocale, urlLocales } from "@/lib/routing";
import GuestAuth from "@/components/GuestAuth";
import SiteProviders from "@/components/SiteProviders";
import { htmlLang } from "@/lang";
import { GOOGLE_ANALYTICS_ID } from "@/lib/config/constants";
import AnalyticsBootstrap from "@/components/AnalyticsBootstrap";
import "../globals.css";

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
  return <html lang={htmlLang[language]} className="h-full antialiased">
    <head>
      {/* Keep the legacy Bing AI preference during Microsoft's transition. */}
      <meta name="bingbot" content="noarchive" />
      <meta name="google-site-verification" content="g-jH6mhfzaLWhtC-UJdgtCxQA1kFZ06dp-Vqyn5w5zQ" />
      <meta name="p:domain_verify" content="b5232c348e81fab7431587158e2e07e5" />
    </head>
    <body className="min-h-full flex flex-col">
      <GuestAuth />
      <SiteProviders locale={language}>{children}</SiteProviders>
      <AnalyticsBootstrap measurementId={GOOGLE_ANALYTICS_ID} />
    </body>
  </html>;
}

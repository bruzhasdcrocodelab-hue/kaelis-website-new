import { notFound } from "next/navigation";
import RouteAnalytics from "@/components/RouteAnalytics";
import BlogPageView from "@/components/article/BlogPageView";
import { dictionaries } from "@/lang";
import { getArticles } from "@/lib/articles/content";
import { isUrlLocale, languageAlternates, localizedHref, toLocale } from "@/lib/routing";
import { openGraphLocale, siteOrigin } from "@/lib/seo";

// ISR - кеширование: каталог статей, 6 часов.
export const revalidate = 21600;

type Props = { params: Promise<{ locale: string }> };

const blogSeo = {
  en: {
    title: "Articles on Tarot, Astrology, Numerology — Kaelis",
    heading: "Tarot, Astrology and Numerology Guides",
    description: "Read expert materials on Tarot, astrology, numerology, and mystical practices — articles, spreads, and tutorials on Kaelis.",
  },
  ru: {
    title: "Статьи о Таро, астрологии, нумерологии — Kaelis",
    heading: "Статьи о Таро, астрологии и нумерологии",
    description: "Читай экспертные материалы про Таро, астрологию, нумерологию и мистические практики — статьи, расклады, обучение на Kaelis.",
  },
  uk: {
    title: "Статті про Таро, астрологію, нумерологію — Kaelis",
    heading: "Статті про Таро, астрологію та нумерологію",
    description: "Читай експертні матеріали про Таро, астрологію, нумерологію та містичні практики — статті, розклади, навчання на Kaelis.",
  },
  es: {
    title: "Artículos sobre tarot, astrología y numerología – Kaelis",
    heading: "Artículos sobre tarot, astrología y numerología",
    description: "Descubre artículos sobre tarot, astrología y numerología, con guías y ejemplos de tiradas en Kaelis."
  },
  pl: {
    title: "Artykuły o tarocie, astrologii i numerologii – Kaelis",
    heading: "Artykuły o tarocie, astrologii i numerologii",
    description: "Przeczytaj artykuły o tarocie, astrologii i numerologii. Poznaj rozkłady i praktyczne wskazówki Kaelis."
  },
  de: {
    title: "Artikel über Tarot, Astrologie und Numerologie – Kaelis",
    heading: "Artikel über Tarot, Astrologie und Numerologie",
    description: "Lies Fachartikel über Tarot, Astrologie und Numerologie und entdecke Legungen und Anleitungen auf Kaelis."
  },
  fr: {
    title: "Articles sur le tarot, l’astrologie et la numérologie",
    heading: "Articles sur le tarot, l’astrologie et la numérologie",
    description: "Découvrez les articles de Kaelis sur le tarot, l’astrologie et la numérologie, avec des guides et des exemples de tirages."
  },
} as const;

const blogOgImages = {
  en: { url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg", alt: "A woman studies an open book of tarot spread illustrations, with a card from KaelisAI’s themed tarot deck beside it." },
  ru: { url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg", alt: "Женщина изучает открытую книгу с иллюстрациями раскладов Таро; рядом лежит карта из тематической колоды KaelisAI." },
  uk: { url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg", alt: "Жінка вивчає відкриту книгу з ілюстраціями розкладів Таро; поруч лежить карта з тематичної колоди KaelisAI." },
  es: {
    url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg",
    alt: "Una mujer estudia un libro abierto con tiradas de tarot. A su lado hay una carta de la baraja KaelisAI.",
  },
  pl: {
    url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg",
    alt: "Kobieta ogląda ilustracje rozkładów tarota w otwartej książce. Obok leży karta z talii KaelisAI.",
  },
  de: {
    url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg",
    alt: "Eine Frau betrachtet ein aufgeschlagenes Buch mit Tarot-Legungen. Daneben liegt eine Karte aus dem KaelisAI-Deck.",
  },
  fr: {
    url: "https://cdn.sanity.io/images/jcsmje02/production/9c675ab1cae747c5a268092a2612c96f8746f830-1200x630.jpg",
    alt: "Une femme étudie un livre ouvert sur les tirages de tarot. À côté se trouve une carte du jeu KaelisAI.",
  },
} as const;

export async function generateMetadata({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) return {};
  const language = toLocale(locale);
  const entry = blogSeo[language];
  const canonical = localizedHref(language, "/articles");
  return {
    metadataBase: new URL(siteOrigin),
    title: { absolute: entry.title },
    description: entry.description,
    alternates: {
      canonical,
      languages: languageAlternates(() => "/articles"),
    },
    openGraph: {
      type: "website",
      title: entry.title,
      description: entry.description,
      url: canonical,
      locale: openGraphLocale(language),
      images: [{ ...blogOgImages[language], width: 1200, height: 630 }],
    },
    twitter: {
      card: "summary_large_image",
      title: entry.title,
      description: entry.description,
      images: [blogOgImages[language].url],
    },
  };
}

export default async function ArticlesPage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();
  const language = toLocale(locale);
  const { articles, categories } = await getArticles(language);
  return <>
    <RouteAnalytics pathname={`/${locale}/articles`} pageTitle={blogSeo[language].title} />
    <BlogPageView
      dictionary={dictionaries[language]}
      locale={language}
      heading={blogSeo[language].heading}
      articles={articles}
      categories={categories}
    />
  </>;
}

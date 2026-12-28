import { notFound } from "next/navigation";
import AdaptiveHeroTitle from "@/components/global/AdaptiveHeroTitle/AdaptiveHeroTitle";
import Footer from "@/components/global/Footer";
import HeroPattern from "@/components/global/HeroPattern";
import Header from "@/components/global/Header/Header";
import PlansCatalog from "@/components/plans/PlansCatalog";
import RouteAnalytics from "@/components/RouteAnalytics";
import { dictionaries } from "@/lang";
import { isUrlLocale, toLocale } from "@/lib/routing";
import styles from "../profile/ProfilePage.module.css";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function PlansPage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();

  const language = toLocale(locale);
  const dictionary = dictionaries[language];
  const copy = dictionary.plansPage;

  return (
    <div className={styles.page}>
      <RouteAnalytics pathname={`/${locale}/plans`} pageTitle={copy.title} />
      <section className={styles.hero}>
        <HeroPattern className={styles.pattern} />
        <Header dictionary={dictionary.header} locale={language} />
        <div className={styles.intro}>
          <p className={styles.eyebrow}>{copy.eyebrow}</p>
          <AdaptiveHeroTitle
            className="font-bona-terms-title"
            title={copy.title}
            locale={language}
          />
          <p className={styles.subtitle}>{copy.subtitle}</p>
        </div>
      </section>
      <main className={styles.main}>
        <div className={styles.content}>
          <PlansCatalog locale={language} />
        </div>
      </main>
      <Footer dictionary={dictionary.footer} locale={language} />
    </div>
  );
}

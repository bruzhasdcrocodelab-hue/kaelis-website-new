import type { Metadata } from "next";
import { notFound } from "next/navigation";
import AdaptiveHeroTitle from "@/components/global/AdaptiveHeroTitle/AdaptiveHeroTitle";
import Footer from "@/components/global/Footer";
import Header from "@/components/global/Header";
import { dictionaries } from "@/lang";
import { isUrlLocale, toLocale } from "@/lib/routing";
import AccountForm from "./AccountForm";
import { content } from "./content";
import styles from "./page.module.css";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();

  return {
    title: `${content[toLocale(locale)].title} | Kaelis`,
    robots: { index: false, follow: false },
  };
}

export default async function AccountManagementPage({ params }: Props) {
  const { locale } = await params;
  if (!isUrlLocale(locale)) notFound();

  const language = toLocale(locale);
  const dictionary = dictionaries[language];
  const copy = content[language];

  return (
    <div className={styles.page}>
      <div className={styles.hero}>
        <Header dictionary={dictionary.header} locale={language} />
        <AdaptiveHeroTitle
          className={`font-bona-terms-title ${styles.title}`}
          title={copy.title}
          locale={language}
        />
      </div>
      <main className={styles.main}>
        <AccountForm copy={copy} />
      </main>
      <Footer dictionary={dictionary.footer} locale={language} />
    </div>
  );
}

import Footer from "@/components/global/Footer/Footer";
import type { Dictionary, Locale } from "@/lang";
import type { TarotGuideCard } from "@/lib/tarotCards";
import { cardPageCopy } from "@/lib/tarotCardPage";
import { tarotCardPageContent } from "../tarotCardPageContent";
import styles from "./TarotCardPageView.module.css";
import HeroSection from "../HeroSection";
import { CardMeaningSection } from "../MeaningSection";
import { CardTopicsSection } from "../TopicsSection";
import { CardSpreadsSection } from "../SpreadsSection";
import { CardSymbolsSection } from "../SymbolsSection";
import { CardCombinationsSection } from "../CombinationsSection";
import { CardFaqSection } from "../FaqSection";
import { CardActionSection } from "../ActionSection";

export default function TarotCardPageView({
  dictionary,
  locale,
  card,
  previous,
  next,
}: {
  dictionary: Dictionary;
  locale: Locale;
  card: TarotGuideCard;
  previous?: TarotGuideCard;
  next?: TarotGuideCard;
}) {
  const t = cardPageCopy(locale);
  const d = tarotCardPageContent[locale];
  const name = card.name[locale];
  const isHermit = card.slug === "the-hermit";
  const major = card.section === "major";
  const sectionName = major
    ? locale === "ru"
      ? "Старшие арканы"
      : locale === "uk"
        ? "Старші аркани"
        : "Major Arcana"
    : card.section;
  const title = isHermit ? name : `${name} Tarot`;
  const faqItems = d.pageFaq.map((question, index) => ({
    question,
    answer:
      index === 0
        ? [
            { text: d.pageFaqAnswers[index] },
            { text: " " },
            {
              text:
                locale === "ru"
                  ? "Расклад «Да или нет»"
                  : locale === "uk"
                    ? "Розклад «Так чи ні»"
                    : "Yes or No reading",
              href: "/tarot/decision/yesno",
            },
          ]
        : d.pageFaqAnswers[index],
  }));
  const positionLabels = isHermit ? d.positions : d.positions;
  const sectionProps = {
    locale,
    card,
    previous,
    next,
    d,
    t,
    name,
    title,
    isHermit,
    faqItems,
    positionLabels,
  };
  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#content">
        {locale === "ru"
          ? "Перейти к содержанию"
          : locale === "uk"
            ? "Перейти до змісту"
            : "Skip to content"}
      </a>
      <div className={styles.shell}>
        <HeroSection
          dictionary={dictionary}
          locale={locale}
          card={card}
          d={d}
          t={t}
          name={name}
          sectionName={sectionName}
          major={major}
        />
        <main id="content" className={styles.content}>
          <article className={`${styles.wrap} ${styles.sections}`}>
            <CardMeaningSection {...sectionProps} />
            <CardTopicsSection {...sectionProps} />
            <CardSpreadsSection {...sectionProps} />
            <CardSymbolsSection {...sectionProps} />
            <CardCombinationsSection {...sectionProps} />
            <CardFaqSection {...sectionProps} />
            <CardActionSection {...sectionProps} />
          </article>
          <Footer dictionary={dictionary.footer} locale={locale} />
        </main>
      </div>
    </div>
  );
}

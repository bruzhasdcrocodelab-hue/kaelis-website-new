import Footer from "@/components/global/Footer/Footer";
import type { Dictionary, Locale } from "@/lang";
import type { TarotGuideCard } from "@/lib/tarotCards";
import { cardPageCopy } from "@/lib/tarotCardPage";
import { getDefaultTarotCardPageContent } from "../tarotCardPageDefaults";
import type { TarotCardEditorialContent, TarotDeckInfo } from "@/lib/tarotCardPages";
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
  cards = [],
  pageContent,
  deckInfo,
}: {
  dictionary: Dictionary;
  locale: Locale;
  card: TarotGuideCard;
  previous?: TarotGuideCard;
  next?: TarotGuideCard;
  cards?: TarotGuideCard[];
  pageContent?: TarotCardEditorialContent;
  deckInfo?: TarotDeckInfo;
}) {
  const t = cardPageCopy(locale);
  const d = pageContent ?? getDefaultTarotCardPageContent(locale, card);
  const name = d.hero.h1 || card.name[locale];
  const major = card.section === "major";
  const sectionName = deckInfo?.categories[card.section] || (major
    ? locale === "ru" ? "Старшие арканы" : locale === "uk" ? "Старші аркани" : "Major Arcana"
    : card.section);
  const legacyViewData = {
    ...d,
    roman: d.hero.roman,
    deck: deckInfo?.deckName ?? (locale === "ru" ? "Колода Райдера — Уэйта — Смит" : locale === "uk" ? "Колода Райдера — Вейта — Сміт" : "Rider–Waite–Smith deck"),
    sections: [d.topics.heading, d.spreads.heading, d.symbols.heading, d.combinations.heading],
    topics: d.topics.items.map((item) => item.title),
    topicText: d.topics.items.map((item) => item.uprightText),
    topicCards: d.topics.items,
    topicsHeading: d.topics.heading,
    spreadIntro: d.spreads.description,
    tripletQuestion: d.spreads.cards[0]?.question ?? "",
    celticQuestion: d.spreads.cards[1]?.question ?? "",
    positionText: d.spreads.cards.flatMap((spread) => spread.positions.map((position) => position.text)),
    positions: d.spreads.cards.flatMap((spread) => spread.positions.map((position) => position.title)),
    readingLinks: d.spreads.relatedLinks?.map((link) => link.label) ?? [],
    readingLinkItems: d.spreads.relatedLinks ?? [],
    symbols: d.symbols.items.map((item) => item.title),
    symbolText: d.symbols.items.map((item) => item.text),
    symbolNote: d.symbols.note,
    symbolDescription: d.symbols.description,
    symbolItems: d.symbols.items,
    symbolsHeading: d.symbols.heading,
    symbolsDescription: d.symbols.description,
    comboNames: d.combinations.items.map((item) => item.title),
    comboText: d.combinations.items.map((item) => item.text),
    combinationIntro: d.combinations.description,
    combinationsHeading: d.combinations.heading,
    combinationItems: d.combinations.items,
    faqHeading: d.faq.heading,
    ctaTitle: d.action.heading,
    ctaBody: d.action.description,
    actionLink: d.action.link,
    example: d.spreads.example,
    spreadCards: d.spreads.cards,
  };
  const faqItems = d.faq.items.map((item) => ({
    _key: item._key,
    question: item.question,
    answer: item.answer,
  }));
  const sectionProps = {
    locale,
    card,
    previous,
    next,
    cards,
    d: legacyViewData,
    t,
    name,
    title: name,
    isHermit: card.slug === "the-hermit",
    faqItems,
    positionLabels: legacyViewData.positions,
  };

  return (
    <div className={styles.page}>
      <a className={styles.skip} href="#content">
        {locale === "ru" ? "Перейти к содержанию" : locale === "uk" ? "Перейти до змісту" : "Skip to content"}
      </a>
      <div className={styles.shell}>
        <HeroSection dictionary={dictionary} locale={locale} card={card} d={legacyViewData} t={t} name={name} sectionName={sectionName} major={major} deckName={legacyViewData.deck} />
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

import Header from "@/components/global/Header/Header";
import Footer from "@/components/global/Footer/Footer";
import FaqSection from "@/components/faq/FaqSection";
import { cardPageCopy } from "@/lib/tarotCardPage";
import type { CardPageProps } from "../TarotCardPageTypes";
import { ArtworkProvider } from "../CardArtwork/CardArtwork";
import HeroSection from "../HeroSection";
import CardIcon from "../CardIcon";
import SectionNavigation from "./SectionNavigation";
import { CardMeaningSection } from "../MeaningSection";
import { CardTopicsSection } from "../TopicsSection";
import { CardCombinationsSection } from "../CombinationsSection";
import { CardSpreadsSection } from "../SpreadsSection";
import { CardSymbolsSection } from "../SymbolsSection";
import { CardActionSection } from "../ActionSection";
import styles from "./TarotCardPageView.module.css";

export default function TarotCardPageView(props: CardPageProps) {
  const { dictionary, locale, card, content, cards, previous, next } = props;
  const t = cardPageCopy(locale);
  const section = { card, locale, content };
  const labels = {
    zoom: t.enlarge,
    close: t.close,
    flip: content.hero.flip,
    reversed: t.reversed,
  };
  return (
    <div className={styles.page}>
      <link
        rel="preload"
        as="image"
        href="/images/backgrounds/tarot-card-sky.svg"
        fetchPriority="high"
      />
      <a className={styles.skip} href="#main">
        {content.skip}
      </a>
      <ArtworkProvider
        key={card.slug}
        src={card.image}
        name={card.alt || card.name[locale]}
        labels={labels}
      >
        <div className={styles.sky}>
          <Header dictionary={dictionary.header} locale={locale} />
          <HeroSection {...props} />
        </div>
        <main id="main">
          {content.complete && (
            <SectionNavigation label={content.navigation} items={content.nav} />
          )}
          <article aria-label={content.meaning}>
            <CardMeaningSection {...section} />
            {content.complete && (
              <>
                <CardTopicsSection content={content} />
                <CardCombinationsSection {...section} cards={cards} />
                <CardSpreadsSection {...section} cards={cards} />
                <CardSymbolsSection content={content} />
                <div className={styles.light} id="faq">
                  <div className={styles.block}>
                    <div className={styles.orn}>
                      <CardIcon name="star" filled />
                    </div>
                    <FaqSection
                      className={styles.faq}
                      heading={t.faq}
                      items={content.faq}
                    />
                  </div>
                </div>
              </>
            )}
            <CardActionSection
              locale={locale}
              previous={previous}
              next={next}
              pager={content.pager}
            />
          </article>
        </main>
      </ArtworkProvider>
      <Footer dictionary={dictionary.footer} locale={locale} />
    </div>
  );
}

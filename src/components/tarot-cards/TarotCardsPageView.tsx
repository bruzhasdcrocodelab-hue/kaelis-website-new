import Image from "next/image";
import AdaptiveHeroTitle from "@/components/global/AdaptiveHeroTitle/AdaptiveHeroTitle";
import Header from "@/components/global/Header";
import Footer from "@/components/global/Footer";
import MainButton from "@/components/global/MainButton";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import type { Dictionary, Locale } from "@/lang";
import type { TarotGuideCard } from "@/lib/tarotCards";
import TarotCardsCatalog from "./TarotCardsCatalog";
import styles from "./TarotCardsPageView.module.css";

const copy = {
  en: {
    title: "Tarot Card Meanings",
    description: "Explore all 78 cards in the Rider–Waite–Smith deck. Find a card and compare its upright and reversed meanings.",
    guideTitle: "How the Tarot deck works",
    guideText: "The Major Arcana describe key themes and life changes. The Minor Arcana show how those themes appear in everyday situations. A card’s meaning in a reading depends on your question, its position, and the cards around it.",
    explore: "Explore Tarot Cards",
    button: "Ask the Cards",
    skip: "Skip to cards",
    facts: [["Major Arcana", "22 cards from The Fool to The World."], ["Wands", "Initiative, creativity, and action."], ["Cups", "Feelings, relationships, and intuition."], ["Swords", "Thought, communication, and decisions."], ["Pentacles", "Work, money, and resources."]],
  },
  ru: {
    title: "Значения карт Таро",
    description: "Все 78 карт колоды Райдера — Уэйта — Смит. Найдите нужную карту и сравните её значения в прямом и перевёрнутом положении.",
    guideTitle: "Как устроена колода Таро",
    guideText: "Старшие арканы описывают ключевые темы и перемены. Младшие арканы показывают, как эти темы проявляются в повседневных ситуациях. В раскладе значение карты зависит от вопроса, её позиции и соседних карт.",
    explore: "Перейти к картам Таро",
    button: "Задать вопрос картам",
    skip: "Перейти к картам",
    facts: [["Старшие арканы", "22 карты от Шута до Мира."], ["Жезлы", "Инициатива, творчество и действие."], ["Кубки", "Чувства, отношения и интуиция."], ["Мечи", "Мысли, общение и решения."], ["Пентакли", "Работа, деньги и ресурсы."]],
  },
  uk: {
    title: "Значення карт Таро",
    description: "Усі 78 карт колоди Райдера — Вейта — Сміт. Знайдіть потрібну карту та порівняйте її значення у прямому й перевернутому положенні.",
    guideTitle: "Як влаштована колода Таро",
    guideText: "Старші аркани описують ключові теми та зміни. Молодші аркани показують, як ці теми проявляються у повсякденних ситуаціях. У розкладі значення карти залежить від запитання, її позиції та сусідніх карт.",
    explore: "Перейти до карт Таро",
    button: "Запитати карти",
    skip: "Перейти до карт",
    facts: [["Старші аркани", "22 карти від Блазня до Світу."], ["Жезли", "Ініціатива, творчість і дія."], ["Кубки", "Почуття, стосунки та інтуїція."], ["Мечі", "Думки, спілкування та рішення."], ["Пентаклі", "Праця, гроші та ресурси."]],
  },
} as const;

export default function TarotCardsPageView({ dictionary, locale, cards }: { dictionary: Dictionary; locale: Locale; cards: TarotGuideCard[] }) {
  const t = copy[locale];
  return <div className={styles.page}>
    <a className={styles.skipLink} href="#catalog">{t.skip}</a>
    <div className={styles.hero}>
      <Image src="/images/backgrounds/pattern-article.svg" alt="" width={1440} height={650} className={styles.pattern} priority />
      <Header dictionary={dictionary.header} locale={locale} />
      <Breadcrumbs locale={locale} items={[{ label: dictionary.header.logo, href: "/" }, { label: t.title }]} className={styles.breadcrumbs} />
      <section className={styles.intro}>
        <AdaptiveHeroTitle className="font-bona-terms-title" title={t.title} locale={locale} />
        <p>{t.description}</p>
        <a className={styles.exploreButton} href="#guide">
          <span className={styles.exploreButtonLabel}>{t.explore}</span>
          <span className={styles.exploreButtonIcon} aria-hidden="true">↓</span>
        </a>
      </section>
    </div>
    <main className={styles.main} id="catalog">
      <div className={styles.catalog}>
        <TarotCardsCatalog locale={locale} cards={cards} />
        <section className={styles.guide} id="guide">
          <Image src="/images/backgrounds/pattern-categories-top-block-2.svg" alt="" width={1627} height={731} className={styles.guidePattern} aria-hidden />
          <div className={styles.guideCopy}>
            <h2>{t.guideTitle}</h2>
            <p>{t.guideText}</p>
            <div className={styles.guideButton}>
              <MainButton variant="gradient" size="medium" href="/tarot/answer" icon="/icons/right-arrow.svg">{t.button}</MainButton>
            </div>
          </div>
          <div className={styles.facts}>
            {t.facts.map(([heading, description]) => <div className={styles.fact} key={heading}><b>{heading}</b><span>{description}</span></div>)}
          </div>
        </section>
      </div>
    </main>
    <Footer dictionary={dictionary.footer} locale={locale} />
  </div>;
}

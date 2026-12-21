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

export const tarotCardsCopy = {
  en: {
    title: "Tarot Card Meanings",
    description: "Explore all 78 cards in the KaelisAI deck. Find a card and compare its upright and reversed meanings.",
    guideTitle: "How the Tarot deck works",
    guideText: "The Major Arcana describe key themes and life changes. The Minor Arcana show how those themes appear in everyday situations. A card’s meaning in a reading depends on your question, its position, and the cards around it.",
    explore: "Explore Tarot Cards",
    button: "Ask the Cards",
    skip: "Skip to cards",
    facts: [["Major Arcana", "22 cards from The Fool to The World."], ["Wands", "Initiative, creativity, and action."], ["Cups", "Feelings, relationships, and intuition."], ["Swords", "Thought, communication, and decisions."], ["Pentacles", "Work, money, and resources."]],
  },
  ru: {
    title: "Значения карт Таро",
    description: "Все 78 карт колоды KaelisAI. Найдите нужную карту и сравните её значения в прямом и перевёрнутом положении.",
    guideTitle: "Как устроена колода Таро",
    guideText: "Старшие арканы описывают ключевые темы и перемены. Младшие арканы показывают, как эти темы проявляются в повседневных ситуациях. В раскладе значение карты зависит от вопроса, её позиции и соседних карт.",
    explore: "Перейти к картам Таро",
    button: "Задать вопрос картам",
    skip: "Перейти к картам",
    facts: [["Старшие арканы", "22 карты от Шута до Мира."], ["Жезлы", "Инициатива, творчество и действие."], ["Кубки", "Чувства, отношения и интуиция."], ["Мечи", "Мысли, общение и решения."], ["Пентакли", "Работа, деньги и ресурсы."]],
  },
  uk: {
    title: "Значення карт Таро",
    description: "Усі 78 карт колоди KaelisAI. Знайдіть потрібну карту та порівняйте її значення у прямому й перевернутому положенні.",
    guideTitle: "Як влаштована колода Таро",
    guideText: "Старші аркани описують ключові теми та зміни. Молодші аркани показують, як ці теми проявляються у повсякденних ситуаціях. У розкладі значення карти залежить від запитання, її позиції та сусідніх карт.",
    explore: "Перейти до карт Таро",
    button: "Запитати карти",
    skip: "Перейти до карт",
    facts: [["Старші аркани", "22 карти від Блазня до Світу."], ["Жезли", "Ініціатива, творчість і дія."], ["Кубки", "Почуття, стосунки та інтуїція."], ["Мечі", "Думки, спілкування та рішення."], ["Пентаклі", "Праця, гроші та ресурси."]],
  },
  es: {
    title: "Significado de las cartas del tarot",
    description: "Explora las 78 cartas de KaelisAI y compara sus significados al derecho y al revés.",
    guideTitle: "Cómo se organiza la baraja",
    guideText: "Los arcanos mayores reflejan grandes temas y cambios. Los menores muestran cómo aparecen en la vida cotidiana. Interpreta cada carta a partir de la pregunta, su posición y las cartas que la rodean.",
    explore: "Explorar las cartas",
    button: "Preguntar a las cartas",
    skip: "Saltar a las cartas",
    facts: [
      [
        "Arcanos mayores",
        "22 cartas, de El Loco a El Mundo."
      ],
      [
        "Bastos",
        "Iniciativa, creatividad y acción."
      ],
      [
        "Copas",
        "Sentimientos, relaciones e intuición."
      ],
      [
        "Espadas",
        "Ideas, comunicación y decisiones."
      ],
      [
        "Oros",
        "Trabajo, dinero y recursos."
      ]
    ]
  },
  pl: {
    title: "Znaczenie kart tarota",
    description: "Odkryj wszystkie 78 kart talii KaelisAI i porównaj ich znaczenie w pozycji prostej i odwróconej.",
    guideTitle: "Jak zbudowana jest talia tarota",
    guideText: "Wielkie Arkana opisują ważne tematy i zmiany w życiu. Małe Arkana pokazują, jak przejawiają się one na co dzień. Znaczenie karty zależy od pytania, pozycji w rozkładzie i sąsiednich kart.",
    explore: "Poznaj karty tarota",
    button: "Zapytaj karty",
    skip: "Przejdź do kart",
    facts: [
      [
        "Wielkie Arkana",
        "22 karty od Głupca do Świata."
      ],
      [
        "Buławy",
        "Inicjatywa, kreatywność i działanie."
      ],
      [
        "Kielichy",
        "Uczucia, relacje i intuicja."
      ],
      [
        "Miecze",
        "Myślenie, komunikacja i decyzje."
      ],
      [
        "Denary",
        "Praca, pieniądze i zasoby."
      ]
    ]
  },
  de: {
    title: "Bedeutung der Tarotkarten",
    description: "Entdecke alle 78 Karten des KaelisAI-Decks und vergleiche ihre aufrechte und umgekehrte Bedeutung.",
    guideTitle: "So ist das Tarotdeck aufgebaut",
    guideText: "Die Großen Arkana stehen für zentrale Themen und Veränderungen im Leben. Die Kleinen Arkana zeigen, wie sie sich im Alltag äußern. Frage, Position und benachbarte Karten beeinflussen die Deutung.",
    explore: "Tarotkarten entdecken",
    button: "Die Karten fragen",
    skip: "Zu den Karten springen",
    facts: [
      [
        "Große Arkana",
        "22 Karten vom Narren bis zur Welt."
      ],
      [
        "Stäbe",
        "Initiative, Kreativität und Tatkraft."
      ],
      [
        "Kelche",
        "Gefühle, Beziehungen und Intuition."
      ],
      [
        "Schwerter",
        "Denken, Kommunikation und Entscheidungen."
      ],
      [
        "Münzen",
        "Arbeit, Geld und Ressourcen."
      ]
    ]
  },
  fr: {
    title: "Signification des cartes du tarot",
    description: "Découvrez les 78 cartes du jeu KaelisAI et comparez leur sens à l’endroit et à l’envers.",
    guideTitle: "Comment se compose un jeu de tarot",
    guideText: "Les arcanes majeurs évoquent les grands thèmes et changements de la vie. Les arcanes mineurs montrent comment ils se manifestent au quotidien. Le sens d’une carte dépend de la question, de sa position et des cartes voisines.",
    explore: "Explorer les cartes du tarot",
    button: "Interroger les cartes",
    skip: "Aller aux cartes",
    facts: [
      [
        "Arcanes majeurs",
        "22 cartes, du Mat au Monde."
      ],
      [
        "Bâtons",
        "Initiative, créativité et action."
      ],
      [
        "Coupes",
        "Sentiments, relations et intuition."
      ],
      [
        "Épées",
        "Pensée, communication et décisions."
      ],
      [
        "Deniers",
        "Travail, argent et ressources."
      ]
    ]
  },
} as const;

export default function TarotCardsPageView({ dictionary, locale, cards }: { dictionary: Dictionary; locale: Locale; cards: TarotGuideCard[] }) {
  const t = tarotCardsCopy[locale];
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

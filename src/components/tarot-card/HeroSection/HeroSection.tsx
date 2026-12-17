import CardText from "../CardText";
import type { CSSProperties } from "react";
import Breadcrumbs from "@/components/seo/Breadcrumbs";
import { cardPageCopy } from "@/lib/tarotCardPage";
import CardArtwork from "../CardArtwork";
import CardIcon from "../CardIcon";
import type { CardPageProps } from "../TarotCardPageTypes";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./HeroSection.module.css";

export default function HeroSection({
  locale,
  card,
  content,
  breadcrumbs,
  roman,
  deckInfo,
}: CardPageProps) {
  const name = card.name[locale];
  const longestWord = Math.max(...name.split(/\s+/).map((word) => word.length));
  const hero = content.hero;
  const t = cardPageCopy(locale);
  const showSuffix = card.slug !== "the-fool" && card.slug !== "the-magician";
  return (
    <div className={`${layout.wrap} ${styles.hero}`}>
      <div className={styles.heroText}>
        <Breadcrumbs
          locale={locale}
          items={breadcrumbs}
          className={styles.crumb}
        />
        <div className={styles.summary}>
          <div className={styles.over}>
            {card.section === "major" && roman && <span>{roman}</span>}
            <CardIcon name="star" filled />
            {deckInfo?.categories[card.section] || hero.sections[card.section]}
          </div>
          <h1
            className={styles.title}
            style={{ "--word-length": longestWord } as CSSProperties}
          >
            {name}
            {showSuffix && <span className="sr-only"> {hero.suffix}</span>}
          </h1>
          <p className={styles.lead}>
            <CardText value={hero.lead} />
          </p>
        </div>
        <p className={styles.intro}>
          <CardText value={hero.intro} />
        </p>
        <div className={styles.actions}>
          <a href="#upright">
            <CardIcon name="up" />
            {t.upright}
          </a>
          <a href="#reversed">
            <CardIcon name="up" />
            {t.reversed}
          </a>
        </div>
      </div>
      <CardArtwork caption={hero.deck} />
    </div>
  );
}

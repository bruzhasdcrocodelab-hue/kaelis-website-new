import Link from "next/link";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./SpreadsSection.module.css";

export function CardSpreadsSection(props: TarotCardSectionProps) {
  const { locale, d, t, positionLabels } = props;
  return (
    <section id="spreads" className={styles.section}>
      <div className={styles.sectionHead}>
        <div>
          <h2>{d.sections[1]}</h2>
          <p>{d.spreadIntro}</p>
        </div>
      </div>
      <p className={styles.rule}>{d.rule}</p>
      <div className={styles.spreadGrid}>
        <section className={`${styles.panel} ${styles.spread}`}>
          <h3>{t.triplet}</h3>
          <p className={styles.exampleQuestion}>“{d.tripletQuestion}”</p>
          <p>
            {locale === "ru"
              ? "В «Триплете» три основные карты читаются вместе. Карта со дна колоды может дать дополнительное уточнение."
              : locale === "uk"
                ? "У «Триплеті» три основні карти читають разом. Карта з дна колоди може додати уточнення."
                : "In the Three-card spread, read the three main cards together. The card at the bottom of the deck can add context."}
          </p>
          <dl className={styles.positions}>
            {positionLabels.slice(0, 2).map((label, index) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{d.positionText[index]}</dd>
              </div>
            ))}
          </dl>
          <Link className={styles.textLink} href="/tarot/answer/triplet">
            {locale === "ru"
              ? "Сделать «Триплет»"
              : locale === "uk"
                ? "Зробити «Триплет»"
                : "Try the Three-card spread"}{" "}
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        </section>
        <section className={`${styles.panel} ${styles.spread}`}>
          <h3>{t.celtic}</h3>
          <p className={styles.exampleQuestion}>“{d.celticQuestion}”</p>
          <p>
            {locale === "ru"
              ? "В схеме есть сигнификатор и девять позиций. Вот как меняется трактовка одной карты."
              : locale === "uk"
                ? "У схемі є сигніфікатор і дев’ять позицій. Ось як змінюється тлумачення однієї карти."
                : "The spread has a significator and nine positions. Here is how the card's interpretation changes by position."}
          </p>
          <dl className={styles.positions}>
            {positionLabels.slice(2, 4).map((label, index) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{d.positionText[index + 2]}</dd>
              </div>
            ))}
          </dl>
          <Link className={styles.textLink} href="/tarot/answer/celtic-cross">
            {locale === "ru"
              ? "Сделать «Кельтский крест»"
              : locale === "uk"
                ? "Зробити «Кельтський хрест»"
                : "Try the Celtic Cross"}{" "}
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        </section>
      </div>
      <div className={styles.readingLinks}>
        {d.readingLinks.map((label, index) => (
          <Link
            key={label}
            href={
              ["/tarot/answer/celtic-cross", "/tarot/answer/triplet", "/tarot"][
                index
              ]
            }
          >
            <span>{label}</span>
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        ))}
      </div>
    </section>
  );
}

import Link from "next/link";
import type { CSSProperties } from "react";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./TopicsSection.module.css";

export function CardTopicsSection(props: TarotCardSectionProps) {
  const { locale, d, t, title, isHermit } = props;
  return (
    <section id="topics" className={styles.section}>
      <div className={styles.sectionHead}>
        <div>
          <h2>{isHermit ? d.sections[0] : title}</h2>
        </div>
      </div>
      <div className={styles.topics}>
        {d.topics.map((topic, index) => (
          <section className={`${styles.panel} ${styles.topic}`} key={topic}>
            <h3 className={styles.topicTitle}>
              <span className={styles.icon} aria-hidden>
                <span
                  className={styles.iconGlyph}
                  style={{ "--spread-icon": `url("${[
                    "/icons/spreads/love/between-us.svg",
                    "/icons/spreads/work/career.svg",
                    "/icons/spreads/money/purchase.svg",
                    "/icons/spreads/family/my-family.svg",
                  ][index]}")` } as CSSProperties}
                />
              </span>
              <span>{topic}</span>
            </h3>
            <p>
              <strong>{t.upright}.</strong> {d.topicText[index]}
            </p>
            <p>
              <strong>{t.reversed}.</strong> {t.reversedText}
            </p>
            <Link
              className={styles.textLink}
              href={
                [
                  "/tarot/love/between-us",
                  "/tarot/work/career",
                  "/tarot/money/purchase",
                  "/tarot/family/my-family",
                ][index]
              }
            >
              {locale === "ru"
                ? "Подходящий расклад"
                : locale === "uk"
                  ? "Відповідний розклад"
                  : "Explore a related spread"}{" "}
              <ArrowIcon className={styles.diagonalArrow} />
            </Link>
          </section>
        ))}
      </div>
    </section>
  );
}

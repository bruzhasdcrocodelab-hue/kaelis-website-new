import Link from "@/components/reading/ReadingLink";
import type { CSSProperties } from "react";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./TopicsSection.module.css";

export function CardTopicsSection({ locale, d, t, title, isHermit }: TarotCardSectionProps) {
  const topicCards = d.topicCards as Array<{title: string; iconPath?: string; uprightText?: string; reversedText?: string; link?: {label: string; href: string}}> | undefined;
  const topics: Array<{title: string; iconPath?: string; uprightText?: string; reversedText?: string; link?: {label: string; href: string}}> = topicCards?.length ? topicCards : (d.topics as string[]).map((topic: string, index: number) => ({title: topic, uprightText: d.topicText[index], reversedText: t.reversedText}));
  const iconPaths = ["/icons/spreads/love/between-us.svg", "/icons/spreads/work/career.svg", "/icons/spreads/money/purchase.svg", "/icons/spreads/family/my-family.svg"];
  const links = ["/tarot/love/between-us", "/tarot/work/career", "/tarot/money/purchase", "/tarot/family/my-family"];
  return (
    <section id="topics" className={styles.section}>
      <div className={styles.sectionHead}><div><h2>{topicCards?.length ? d.topicsHeading : (isHermit ? d.sections[0] : title)}</h2></div></div>
      <div className={styles.topics}>
        {topics.map((topic, index) => (
          <section className={`${styles.panel} ${styles.topic}`} key={topic.title}>
            <h3 className={styles.topicTitle}>
              <span className={styles.icon} aria-hidden><span className={styles.iconGlyph} style={{"--spread-icon": `url("${topic.iconPath || iconPaths[index] || ""}")`} as CSSProperties} /></span>
              <span>{topic.title}</span>
            </h3>
            <p><strong>{t.upright}.</strong> {topic.uprightText}</p>
            <p><strong>{t.reversed}.</strong> {topic.reversedText}</p>
            <Link className={styles.textLink} href={topic.link?.href || links[index] || "/tarot"}>
              {topic.link?.label || (locale === "ru" ? "Подходящий расклад" : locale === "uk" ? "Відповідний розклад" : "Explore a related spread")} <ArrowIcon className={styles.diagonalArrow} />
            </Link>
          </section>
        ))}
      </div>
    </section>
  );
}

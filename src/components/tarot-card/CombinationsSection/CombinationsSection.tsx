import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./CombinationsSection.module.css";

export function CardCombinationsSection({ locale, d }: TarotCardSectionProps) {
  const items = d.combinationItems as Array<{title: string; text: string}> | undefined;
  return (
    <section id="combinations" className={styles.section}>
      <div className={styles.sectionHead}><div>
        <h2>{items?.length ? d.combinationsHeading : d.sections[3]}</h2>
        <p>{items?.length ? d.combinationIntro : locale === "ru" ? "Три примера для карт в прямом положении. Начните с вопроса и роли каждой карты в раскладе." : locale === "uk" ? "Три приклади для карт у прямому положенні. Почніть із запитання та ролі кожної карти в розкладі." : "Three examples with upright cards. Start with your question and each card's role in the spread."}</p>
      </div></div>
      <div className={styles.comboList}>{items?.length ? items.map((item) => <section className={styles.combo} key={item.title}><h3>{item.title}</h3><p>{item.text}</p></section>) : d.comboNames.map((label: string, index: number) => <section className={styles.combo} key={label}><h3>{label}</h3><p>{d.comboText[index]}</p></section>)}</div>
    </section>
  );
}

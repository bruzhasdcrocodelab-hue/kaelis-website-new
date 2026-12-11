import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./CombinationsSection.module.css";

export function CardCombinationsSection(props: TarotCardSectionProps) {
  const { locale, d } = props;
  return (
    <section id="combinations" className={styles.section}>
      <div className={styles.sectionHead}>
        <div>
          <h2>{d.sections[3]}</h2>
          <p>
            {locale === "ru"
              ? "Три примера для карт в прямом положении. Начните с вопроса и роли каждой карты в раскладе."
              : locale === "uk"
                ? "Три приклади для карт у прямому положенні. Почніть із запитання та ролі кожної карти в розкладі."
                : "Three examples with upright cards. Start with your question and each card's role in the spread."}
          </p>
        </div>
      </div>
      <div className={styles.comboList}>
        {d.comboNames.map((label, index) => (
          <section className={styles.combo} key={label}>
            <h3>{label}</h3>
            <p>{d.comboText[index]}</p>
          </section>
        ))}
      </div>
    </section>
  );
}

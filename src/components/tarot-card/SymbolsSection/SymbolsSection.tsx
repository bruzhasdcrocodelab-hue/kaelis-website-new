import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./SymbolsSection.module.css";

export function CardSymbolsSection(props: TarotCardSectionProps) {
  const { locale, d, name } = props;
  return (
    <section id="symbols" className={styles.section}>
      <div className={styles.sectionHead}>
        <div>
          <h2>{d.sections[2]}</h2>
          <p>
            {locale === "ru"
              ? `Что можно заметить на карте ${name} из колоды KaelisAI.`
              : locale === "uk"
                ? `Що можна помітити на карті ${name} з колоди KaelisAI.`
                : `Details to notice on ${name} from the KaelisAI deck.`}
          </p>
        </div>
      </div>
      <div className={styles.symbolGrid}>
        {d.symbols.map((symbol, index) => (
          <section className={styles.panel} key={symbol}>
            <h3>{symbol}</h3>
            <p>{d.symbolText[index]}</p>
          </section>
        ))}
      </div>
      <p className={styles.symbolNote}>{d.symbolNote}</p>
    </section>
  );
}

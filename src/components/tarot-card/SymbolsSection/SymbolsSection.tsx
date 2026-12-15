import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import SymbolCarousel from "./SymbolCarousel";
import styles from "./SymbolsSection.module.css";

export function CardSymbolsSection({ locale, d, name }: TarotCardSectionProps) {
  const items = d.symbolItems as Array<{title: string; text: string}> | undefined;
  const symbols = items?.length ? items.map((item) => item.title) : d.symbols;
  const texts = items?.length ? items.map((item) => item.text) : d.symbolText;
  const symbolItems = items?.length
    ? items
    : symbols.map((title: string, index: number) => ({ title, text: texts[index] }));
  return (
    <section id="symbols" className={styles.section}>
      <div className={styles.sectionHead}><div>
        <h2>{items?.length ? d.symbolsHeading : d.sections[2]}</h2>
        <p>{items?.length ? d.symbolsDescription : locale === "ru" ? `Что можно заметить на карте ${name} из колоды KaelisAI.` : locale === "uk" ? `Що можна помітити на карті ${name} з колоди KaelisAI.` : `Details to notice on ${name} from the KaelisAI deck.`}</p>
      </div></div>
      {symbolItems.length > 3 ? (
        <SymbolCarousel items={symbolItems} locale={locale} />
      ) : (
        <div className={styles.symbolGrid}>
          {symbols.map((symbol: string, index: number) => (
            <section className={styles.panel} key={symbol}>
              <h3>{symbol}</h3>
              <p>{texts[index]}</p>
            </section>
          ))}
        </div>
      )}
      {d.symbolNote && <p className={styles.symbolNote}>{d.symbolNote}</p>}
    </section>
  );
}

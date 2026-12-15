import Link from "@/components/reading/ReadingLink";
import type { TarotGuideCard } from "@/lib/tarotCards";
import CardIcon from "../CardIcon";
import CardImage from "../CardImage";
import type { SectionProps } from "../TarotCardPageTypes";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./SpreadsSection.module.css";

export function CardSpreadsSection({
  card,
  locale,
  content,
  cards,
}: SectionProps & { cards: TarotGuideCard[] }) {
  const example = content.example;
  const otherSlugs = ["five-of-swords", "page-of-cups", "four-of-swords"];
  const first = otherSlugs.includes(card.slug) ? "the-magician" : card.slug;
  const spread = [first, ...otherSlugs].flatMap((slug) => {
    const entry = slug === card.slug ? card : cards.find((c) => c.slug === slug);
    return entry ? [entry] : [];
  });
  return (
    <section id="example" className={`${layout.sky} ${styles.reading}`}>
      <div className={layout.block}>
        <div className={layout.eyebrow}>
          <CardIcon name="star" filled />
          {example.label}
        </div>
        <h2>{example.heading}</h2>
        <div className={styles.spread}>
          {spread.map((entry, index) => {
            const body = (
              <>
                <CardImage src={entry.image} />
                <span>{entry.name[locale]}</span>
                {index === 3 && <small>{example.bottom}</small>}
              </>
            );
            return entry.slug === card.slug ? (
              <a key={entry.slug} href="#upright">
                {body}
              </a>
            ) : (
              <Link key={entry.slug} href={`/tarot/cards/${entry.slug}`}>
                {body}
              </Link>
            );
          })}
        </div>
        <div className={styles.interpret}>
          <div>
            <h3>{example.answer}</h3>
            <p>{example.text}</p>
          </div>
          <div>
            <h3>{example.note}</h3>
            <p>{example.detail}</p>
          </div>
        </div>
        <blockquote>{example.quote}</blockquote>
        <Link className={layout.cta} href="/tarot/answer/triplet">
          <CardIcon name="star" filled />
          {example.action}
        </Link>
      </div>
    </section>
  );
}

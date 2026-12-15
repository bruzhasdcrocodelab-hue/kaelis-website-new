import Link from "@/components/reading/ReadingLink";
import type { TarotGuideCard } from "@/lib/tarotCards";
import CardIcon from "../CardIcon";
import CardImage from "../CardImage";
import type { SectionProps } from "../TarotCardPageTypes";
import PairSelector from "./PairSelector";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./CombinationsSection.module.css";

export function CardCombinationsSection({
  locale,
  card,
  cards,
  content,
}: SectionProps & { cards: TarotGuideCard[] }) {
  const pairs = content.pairs;
  const items = pairs.items.flatMap((item) => {
    // Keep the sample pair when viewing its second card.
    const swap = item.slug === card.slug;
    const slug = swap ? "the-magician" : item.slug;
    const other = cards.find((entry) => entry.slug === slug);
    if (!other) return [];
    const name = other.name[locale];
    return [
      {
        id: `pair-${swap ? "magician" : item.id}`,
        name,
        body: (
          <>
            <div className={styles.duo}>
              <CardImage src={card.image} alt={card.name[locale]} />
              <CardImage src={other.image} alt={name} />
            </div>
            <div>
              <h3>
                {card.name[locale]} {pairs.and} {name}
              </h3>
              <p className={styles.question}>{item.question}</p>
              <p>{item.text}</p>
              <Link className={layout.link} href={`/tarot/cards/${other.slug}`}>
                {pairs.link(name)}
              </Link>
            </div>
          </>
        ),
      },
    ];
  });
  return (
    <section id="pairs" className={layout.light}>
      <div className={layout.block}>
        <div className={layout.orn}>
          <CardIcon name="star" filled />
        </div>
        <h2 className={layout.center}>{pairs.heading}</h2>
        <p className={layout.center}>{pairs.intro}</p>
        <PairSelector items={items} label={pairs.label} />
      </div>
    </section>
  );
}

import Link from "@/components/reading/ReadingLink";
import { cardPageCopy } from "@/lib/tarotCardPage";
import type { CardPageProps } from "../TarotCardPageTypes";
import type { CardContent } from "../content";
import CardIcon from "../CardIcon";
import CardImage from "../CardImage";
import layout from "../TarotCardPageView/TarotCardPageView.module.css";
import styles from "./ActionSection.module.css";

type Props = Pick<CardPageProps, "locale" | "previous" | "next"> & {
  pager: CardContent["pager"];
};

export function CardActionSection({ locale, previous, next, pager }: Props) {
  return (
    <nav
      className={`${layout.wrap} ${styles.adjacent}`}
      aria-label={pager.label}
    >
      {previous && (
        <Link href={`/tarot/cards/${previous.slug}`}>
          <CardImage src={previous.image} />
          <span>
            <small>{pager.previous}</small>
            {previous.name[locale]}
          </span>
        </Link>
      )}
      <Link href="/tarot/cards" className={styles.catalog}>
        <CardIcon name="cards" />
        {cardPageCopy(locale).catalog}
      </Link>
      {next && (
        <Link href={`/tarot/cards/${next.slug}`} className={styles.next}>
          <span>
            <small>{pager.next}</small>
            {next.name[locale]}
          </span>
          <CardImage src={next.image} />
        </Link>
      )}
    </nav>
  );
}

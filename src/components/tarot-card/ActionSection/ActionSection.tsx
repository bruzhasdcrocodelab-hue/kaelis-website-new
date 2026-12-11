import Image from "next/image";
import Link from "next/link";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./ActionSection.module.css";

export function CardActionSection(props: TarotCardSectionProps) {
  const { locale, d, t, previous, next } = props;
  return (
    <section className={styles.section}>
      <div className={styles.cta}>
        <div>
          <h2>{d.ctaTitle}</h2>
          <p>{d.ctaBody}</p>
        </div>
        <Link className={styles.ctaLink} href="/tarot/answer/triplet">
          {locale === "ru"
            ? "Попробовать «Триплет»"
            : locale === "uk"
              ? "Спробувати «Триплет»"
              : "Try a Three-card reading"}
          <ArrowIcon className={styles.arrow} />
        </Link>
      </div>
      <nav className={styles.pager} aria-label={d.prevGroup}>
        {previous ? (
          <Link
            className={styles.cardLink}
            href={`/tarot/cards/${previous.slug}`}
          >
            <ArrowIcon className={styles.leftArrow} />
            <Image src={previous.image} alt="" width={40} height={70} />
            <span>
              <b>{previous.name[locale]}</b>
              <small>
                {locale === "ru"
                  ? "Предыдущая карта"
                  : locale === "uk"
                    ? "Попередня карта"
                    : "Previous card"}
              </small>
            </span>
          </Link>
        ) : (
          <span />
        )}
        <Link className={styles.textLink} href="/tarot/cards">
          {t.catalog}
        </Link>
        {next ? (
          <Link className={styles.cardLink} href={`/tarot/cards/${next.slug}`}>
            <span>
              <b>{next.name[locale]}</b>
              <small>
                {locale === "ru"
                  ? "Следующая карта"
                  : locale === "uk"
                    ? "Наступна карта"
                    : "Next card"}
              </small>
            </span>
            <Image src={next.image} alt="" width={40} height={70} />
            <ArrowIcon />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}

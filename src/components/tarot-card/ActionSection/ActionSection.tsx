import Image from "next/image";
import Link from "next/link";
import ArrowIcon from "../TarotArrowIcon";
import MainButton from "@/components/global/MainButton";
import askStyles from "@/components/categories-page/CategoryAskBlock/CategoryAskBlock.module.css";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import { isLocalTarotCardImage } from "@/lib/tarotCards";
import { localizedHref } from "@/lib/routing";
import styles from "./ActionSection.module.css";

export function CardActionSection(props: TarotCardSectionProps) {
  const { locale, d, t, previous, next } = props;
  return (
    <section className={styles.section}>
      <div className={`${styles.cta} ${askStyles.surface}`}>
        <Image src="/images/backgrounds/pattern-categories-top-block-2.svg" alt="" width={1627} height={731} className={styles.pattern} aria-hidden />
        <div>
          <h2>{d.ctaTitle}</h2>
          <p>{d.ctaBody}</p>
        </div>
        <div className={styles.button}>
          <MainButton
            href={d.actionLink?.href || "/tarot/answer/triplet"}
            variant="gradient"
            size="small"
            icon="/icons/right-arrow.svg"
            className={styles.ctaLink}
          >
            {d.actionLink?.label || (locale === "ru"
              ? "Попробовать «Триплет»"
              : locale === "uk"
                ? "Спробувати «Триплет»"
                : "Try a Three-card reading")}
          </MainButton>
        </div>
      </div>
      <nav className={styles.pager} aria-label={d.prevGroup}>
        {previous ? (
          <Link
            className={styles.cardLink}
            href={localizedHref(locale, `/tarot/cards/${previous.slug}`)}
          >
            <ArrowIcon className={styles.leftArrow} />
            <Image src={previous.image} alt="" width={392} height={700} unoptimized={isLocalTarotCardImage(previous.image)} />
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
        <Link className={styles.textLink} href={localizedHref(locale, "/tarot/cards")}>
          {t.catalog}
        </Link>
        {next ? (
          <Link className={styles.cardLink} href={localizedHref(locale, `/tarot/cards/${next.slug}`)}>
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
            <Image src={next.image} alt="" width={372} height={700} unoptimized={isLocalTarotCardImage(next.image)} />
            <ArrowIcon />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </section>
  );
}

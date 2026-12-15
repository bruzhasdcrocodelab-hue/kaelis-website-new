import Image from "next/image";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import MainButton from "@/components/global/MainButton";
import Link from "@/components/reading/ReadingLink";
import { getCard } from "@/lib/tarotCardPage";
import { isLocalTarotCardImage } from "@/lib/tarotCards";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./SpreadsSection.module.css";

const portableComponents: PortableTextComponents = {
  marks: {
    link: ({ children, value }) => (
      <Link
        className={styles.inlineLink}
        href={value?.href || "/tarot"}
        target={value?.openInNewTab ? "_blank" : undefined}
        rel={value?.openInNewTab ? "noreferrer" : undefined}
      >
        {children}
      </Link>
    ),
  },
};

export function CardSpreadsSection({locale, d, t, card, name, cards = []}: TarotCardSectionProps) {
  const example = d.example;
  const exampleCard = example?.cardSlug
    ? cards.find((entry) => entry.slug === example.cardSlug) ?? getCard(example.cardSlug) ?? card
    : card;
  const spreadCards = d.spreadCards as Array<{_key?: string; heading: string; question: string; description: any[]; positions: Array<{title: string; text: string}>; readingHref?: string; buttonLabel?: string}>;
  const descriptionText = (blocks: any[]) => <PortableText value={blocks || []} components={portableComponents} />;
  const defaultSpreadHref = (heading: string) => /celtic|кельт|хрест|крест/i.test(heading)
    ? "/tarot/answer/celtic-cross"
    : "/tarot/answer/triplet";
  const labels = locale === "en" ? {example: "Card interpretation example", card: "Card interpretation", quick: "Quick meaning", full: "Full interpretation", note: "Reading note"} : locale === "ru" ? {example: "Пример толкования карты", card: "Описание карты", quick: "Кратко", full: "Полное толкование", note: "Подсказка к раскладу"} : {example: "Приклад тлумачення карти", card: "Опис карти", quick: "Коротко", full: "Повне тлумачення", note: "Підказка до розкладу"};
  const heroImage = d.hero?.image?.url || card.image;
  return (
    <section id="spreads" className={styles.section}>
      <div className={styles.introGrid}>
        <div className={styles.decorativeCardBack} aria-hidden="true"><Image src={heroImage} alt="" fill sizes="228px" unoptimized={isLocalTarotCardImage(heroImage)} /></div>
        <div className={styles.decorativeCardFront} aria-hidden="true"><Image src={heroImage} alt="" fill sizes="228px" unoptimized={isLocalTarotCardImage(heroImage)} /></div>
        <div className={styles.sectionHead}><div><h2>{d.spreads.heading}</h2>{descriptionText(d.spreads.description)}</div></div>
        {example && <aside className={styles.rule} aria-label={example.heading || labels.example}>
          <div className={styles.ruleHeading}><h3 className="font-bona-2xl">{example.heading || labels.example}</h3>{example.question && <p className="font-instrument-sm">“ {example.question} ”</p>}</div>
          <div className={styles.ruleCard}>
            <div className={`font-instrument-xxs-emphasized ${styles.ruleCardHeader}`}>{example.cardDescriptionLabel || labels.card}</div>
            <div className={styles.ruleCardBody}>
              <div className={styles.ruleImage}><Image src={exampleCard.image} alt={example.cardTitle || exampleCard.name[locale]} fill quality={100} sizes="(max-width: 768px) calc(100vw - 96px), 208px" unoptimized={isLocalTarotCardImage(exampleCard.image)} /><span className="font-instrument-xxs-emphasized">{example.cardTitle || exampleCard.name[locale]}</span></div>
              <div className={styles.ruleText} aria-label={labels.note}><p className="font-instrument-xxs-emphasized">{example.quickReadLabel || labels.quick}</p><p className={`font-instrument-xxs ${styles.quickReadText}`}>{example.quickReadText || exampleCard.meanings[locale].upright}</p></div>
              {!!example.details?.length && <div className={`${styles.ruleText} ${styles.fullDescription}`}><p className="font-instrument-xxs-emphasized">{example.fullDescriptionLabel || labels.full}</p><div className={styles.descriptionSections}>{example.details.map((detail: {title: string; text: string}) => <div className={styles.detail} key={detail.title}><p className="font-instrument-xxs-emphasized">{detail.title}</p><p className="font-instrument-xxs">{detail.text}</p></div>)}</div></div>}
            </div>
          </div>
          <div className={styles.buttonOutline}><MainButton variant="gradient" size="small" icon="/icons/right-arrow.svg" iconRotation={0} href={example.readingHref || "/tarot/answer/triplet"}>{example.askLabel || t.triplet}</MainButton></div>
        </aside>}
      </div>
      <div className={styles.spreadGrid}>{spreadCards.map((spread) => <section className={`${styles.panel} ${styles.spread}`} key={spread._key || spread.heading}>
        <h3>{spread.heading}</h3><p className={styles.exampleQuestion}>“{spread.question}”</p>{descriptionText(spread.description)}
        {!!spread.positions?.length && <dl className={styles.positions}>{spread.positions.map((position) => <div key={position.title}><dt>{position.title}</dt><dd>{position.text}</dd></div>)}</dl>}
        <Link className={styles.textLink} href={spread.readingHref || defaultSpreadHref(spread.heading)}>{spread.buttonLabel || spread.heading} <ArrowIcon className={styles.diagonalArrow} /></Link>
      </section>)}</div>
      {!!d.readingLinkItems?.length && <div className={styles.readingLinks}>{d.readingLinkItems.map((link: {label: string; href: string}) => <Link key={link.href} href={link.href}><span>{link.label}</span><ArrowIcon className={styles.diagonalArrow} /></Link>)}</div>}
    </section>
  );
}

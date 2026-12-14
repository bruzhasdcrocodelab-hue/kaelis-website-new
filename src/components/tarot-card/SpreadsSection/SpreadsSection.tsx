import Link from "next/link";
import Image from "next/image";
import MainButton from "@/components/global/MainButton";
import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./SpreadsSection.module.css";

export function CardSpreadsSection(props: TarotCardSectionProps) {
  const { locale, d, t, positionLabels } = props;
  const cardInterpretationLabel =
    locale === "en"
      ? "Card interpretation"
      : locale === "ru"
        ? "Описание карты"
        : "Опис карти";
  const readingNoteLabel =
    locale === "en"
      ? "Reading note"
      : locale === "ru"
        ? "Подсказка к раскладу"
        : "Підказка до розкладу";
  const trySpreadLabel =
    locale === "en"
      ? "Try the Three-card spread"
      : locale === "ru"
        ? "Попробовать «Триплет»"
        : "Спробувати «Триплет»";

  const meaningLabels =
    locale === "en"
      ? { quick: "Quick meaning", full: "Full interpretation", spread: "In a spread" }
      : locale === "ru"
        ? { quick: "Кратко", full: "Полное описание", spread: "В раскладе" }
        : { quick: "Коротко", full: "Повний опис", spread: "У розкладі" };
  const ruleLabels =
    locale === "en"
      ? ["Guidance:", "Challenge:", "Possible outcome:"]
      : locale === "ru"
        ? [
            "\u0421\u043e\u0432\u0435\u0442:",
            "\u041f\u0440\u0435\u043f\u044f\u0442\u0441\u0442\u0432\u0438\u0435:",
            "\u0412\u043e\u0437\u043c\u043e\u0436\u043d\u044b\u0439 \u0438\u0442\u043e\u0433:",
          ]
        : [
            "\u041f\u043e\u0440\u0430\u0434\u0430:",
            "\u041f\u0435\u0440\u0435\u0448\u043a\u043e\u0434\u0430:",
            "\u041c\u043e\u0436\u043b\u0438\u0432\u0438\u0439 \u043f\u0456\u0434\u0441\u0443\u043c\u043e\u043a:",
          ];
  const details = ruleLabels.map((label, index) => {
    const valueStart = d.rule.indexOf(label) + label.length;
    const nextLabel = ruleLabels[index + 1];
    const valueEnd = nextLabel ? d.rule.indexOf(nextLabel, valueStart) : d.rule.length;
    return {
      title: label,
      text: d.rule.slice(valueStart, valueEnd).trim(),
    };
  });
  const exampleTitle =
    locale === "en"
      ? "Card interpretation example"
      : locale === "ru"
        ? "\u041f\u0440\u0438\u043c\u0435\u0440 \u0442\u043e\u043b\u043a\u043e\u0432\u0430\u043d\u0438\u044f \u043a\u0430\u0440\u0442\u044b"
        : "\u041f\u0440\u0438\u043a\u043b\u0430\u0434 \u0442\u043b\u0443\u043c\u0430\u0447\u0435\u043d\u043d\u044f \u043a\u0430\u0440\u0442\u0438";
  const spreadDetail =
    locale === "en"
      ? "Notice whether the card supports, challenges, or changes the direction of your question. Its meaning also depends on the spread position and the cards around it. Treat the reading as a prompt for reflection, then decide which practical next step fits what you know."
      : locale === "ru"
        ? "\u041e\u0442\u043c\u0435\u0442\u044c\u0442\u0435, \u043f\u043e\u0434\u0442\u0432\u0435\u0440\u0436\u0434\u0430\u0435\u0442 \u043b\u0438 \u043a\u0430\u0440\u0442\u0430 \u0432\u0430\u0448\u0438 \u043e\u0436\u0438\u0434\u0430\u043d\u0438\u044f, \u0441\u0442\u0430\u0432\u0438\u0442 \u043b\u0438 \u0438\u0445 \u043f\u043e\u0434 \u0441\u043e\u043c\u043d\u0435\u043d\u0438\u0435 \u0438\u043b\u0438 \u043c\u0435\u043d\u044f\u0435\u0442 \u0432\u0437\u0433\u043b\u044f\u0434 \u043d\u0430 \u0432\u043e\u043f\u0440\u043e\u0441. \u0422\u043e\u043b\u043a\u043e\u0432\u0430\u043d\u0438\u0435 \u0437\u0430\u0432\u0438\u0441\u0438\u0442 \u043e\u0442 \u0435\u0451 \u043c\u0435\u0441\u0442\u0430 \u0432 \u0440\u0430\u0441\u043a\u043b\u0430\u0434\u0435 \u0438 \u0441\u043e\u0441\u0435\u0434\u043d\u0438\u0445 \u043a\u0430\u0440\u0442. \u0412\u043e\u0441\u043f\u0440\u0438\u043c\u0438\u043c\u0430\u0439\u0442\u0435 \u0447\u0442\u0435\u043d\u0438\u0435 \u043a\u0430\u043a \u043f\u043e\u0432\u043e\u0434 \u043a \u0440\u0430\u0437\u043c\u044b\u0448\u043b\u0435\u043d\u0438\u044e \u0438 \u0432\u044b\u0431\u0435\u0440\u0438\u0442\u0435 \u043f\u043e\u0434\u0445\u043e\u0434\u044f\u0449\u0438\u0439 \u0432\u0430\u043c \u0448\u0430\u0433."
        : "\u0417\u0432\u0435\u0440\u043d\u0456\u0442\u044c \u0443\u0432\u0430\u0433\u0443, \u0447\u0438 \u043f\u0456\u0434\u0442\u0440\u0438\u043c\u0443\u0454 \u043a\u0430\u0440\u0442\u0430 \u0432\u0430\u0448\u0456 \u043e\u0447\u0456\u043a\u0443\u0432\u0430\u043d\u043d\u044f, \u0441\u0442\u0430\u0432\u0438\u0442\u044c \u0457\u0445 \u043f\u0456\u0434 \u0441\u0443\u043c\u043d\u0456\u0432 \u0447\u0438 \u0437\u043c\u0456\u043d\u044e\u0454 \u043f\u043e\u0433\u043b\u044f\u0434 \u043d\u0430 \u0437\u0430\u043f\u0438\u0442. \u0422\u043b\u0443\u043c\u0430\u0447\u0435\u043d\u043d\u044f \u0437\u0430\u043b\u0435\u0436\u0438\u0442\u044c \u0432\u0456\u0434 \u043f\u043e\u0437\u0438\u0446\u0456\u0457 \u043a\u0430\u0440\u0442\u0438 \u0442\u0430 \u0441\u0443\u0441\u0456\u0434\u043d\u0456\u0445 \u043a\u0430\u0440\u0442. \u0421\u043f\u0440\u0438\u0439\u043c\u0430\u0439\u0442\u0435 \u0440\u043e\u0437\u043a\u043b\u0430\u0434 \u044f\u043a \u043f\u043e\u0448\u0442\u043e\u0432\u0445 \u0434\u043b\u044f \u0440\u043e\u0437\u0434\u0443\u043c\u0456\u0432 \u0456 \u043e\u0431\u0435\u0440\u0456\u0442\u044c \u043f\u0440\u0430\u043a\u0442\u0438\u0447\u043d\u0438\u0439 \u043d\u0430\u0441\u0442\u0443\u043f\u043d\u0438\u0439 \u043a\u0440\u043e\u043a.";

  return (
    <section id="spreads" className={styles.section}>
      <div className={styles.introGrid}>
        <div className={styles.decorativeCardBack} aria-hidden="true">
          <Image src={props.card.image} alt="" fill sizes="228px" />
        </div>
        <div className={styles.decorativeCardFront} aria-hidden="true">
          <Image src={props.card.image} alt="" fill sizes="228px" />
        </div>
        <div className={styles.sectionHead}>
          <div>
            <h2>{d.sections[1]}</h2>
            <p>{d.spreadIntro}</p>
            <p>{spreadDetail}</p>
          </div>
        </div>
        <aside className={styles.rule} aria-label={exampleTitle}>
          <div className={styles.ruleHeading}>
            <h3>{exampleTitle}</h3>
            <p>“{d.tripletQuestion}”</p>
          </div>
          <div className={styles.ruleCard}>
            <div className={styles.ruleCardHeader}>{cardInterpretationLabel}</div>
            <div className={styles.ruleCardBody}>
              <div className={styles.ruleImage}>
                <Image
                  src={props.card.image}
                  alt={props.name}
                  fill
                  sizes="(max-width: 768px) calc(100vw - 96px), 208px"
                />
                <span>{props.name}</span>
              </div>
              <div className={styles.ruleText} aria-label={readingNoteLabel}>
                <p className={styles.ruleLabel}>{meaningLabels.quick}</p>
                <p>{props.card.meanings[locale].upright}</p>
              </div>
              <div className={`${styles.ruleText} ${styles.fullDescription}`}>
                <p className={styles.ruleLabel}>{meaningLabels.full}</p>
                <div className={styles.descriptionSections}>
                  {details.map((detail) => (
                    <div className={styles.detail} key={detail.title}>
                      <p className={styles.ruleLabel}>{detail.title}</p>
                      <p>{detail.text}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className={styles.buttonOutline}>
            <MainButton
              variant="gradient"
              size="small"
              icon="/icons/right-arrow.svg"
              iconRotation={0}
              href="/tarot/answer/triplet"
            >
              {trySpreadLabel}
            </MainButton>
          </div>
        </aside>
      </div>
      <div className={styles.spreadGrid}>
        <section className={`${styles.panel} ${styles.spread}`}>
          <h3>{t.triplet}</h3>
          <p className={styles.exampleQuestion}>“{d.tripletQuestion}”</p>
          <p>
            {locale === "ru"
              ? "В «Триплете» три основные карты читаются вместе. Карта со дна колоды может дать дополнительное уточнение."
              : locale === "uk"
                ? "У «Триплеті» три основні карти читають разом. Карта з дна колоди може додати уточнення."
                : "In the Three-card spread, read the three main cards together. The card at the bottom of the deck can add context."}
          </p>
          <dl className={styles.positions}>
            {positionLabels.slice(0, 2).map((label, index) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{d.positionText[index]}</dd>
              </div>
            ))}
          </dl>
          <Link className={styles.textLink} href="/tarot/answer/triplet">
            {locale === "ru"
              ? "Сделать «Триплет»"
              : locale === "uk"
                ? "Зробити «Триплет»"
                : "Try the Three-card spread"}{" "}
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        </section>
        <section className={`${styles.panel} ${styles.spread}`}>
          <h3>{t.celtic}</h3>
          <p className={styles.exampleQuestion}>“{d.celticQuestion}”</p>
          <p>
            {locale === "ru"
              ? "В схеме есть сигнификатор и девять позиций. Вот как меняется трактовка одной карты."
              : locale === "uk"
                ? "У схемі є сигніфікатор і дев’ять позицій. Ось як змінюється тлумачення однієї карти."
                : "The spread has a significator and nine positions. Here is how the card's interpretation changes by position."}
          </p>
          <dl className={styles.positions}>
            {positionLabels.slice(2, 4).map((label, index) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{d.positionText[index + 2]}</dd>
              </div>
            ))}
          </dl>
          <Link className={styles.textLink} href="/tarot/answer/celtic-cross">
            {locale === "ru"
              ? "Сделать «Кельтский крест»"
              : locale === "uk"
                ? "Зробити «Кельтський хрест»"
                : "Try the Celtic Cross"}{" "}
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        </section>
      </div>
      <div className={styles.readingLinks}>
        {d.readingLinks.map((label, index) => (
          <Link
            key={label}
            href={
              ["/tarot/answer/celtic-cross", "/tarot/answer/triplet", "/tarot"][
                index
              ]
            }
          >
            <span>{label}</span>
            <ArrowIcon className={styles.diagonalArrow} />
          </Link>
        ))}
      </div>
    </section>
  );
}

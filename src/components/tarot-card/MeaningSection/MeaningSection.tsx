import ArrowIcon from "../TarotArrowIcon";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./MeaningSection.module.css";

export function CardMeaningSection(props: TarotCardSectionProps) {
  const { locale, card, d, t, name, isHermit } = props;
  return (
    <section
      id="meaning"
      className={styles.section}
      aria-labelledby="meaning-title"
    >
      <div className={styles.sectionHead}>
        <div>
          <h2 id="meaning-title">
            {isHermit
              ? locale === "ru"
                ? "Значение Отшельника"
                : locale === "uk"
                  ? "Значення Самітника"
                  : "The Hermit meaning"
              : locale === "ru"
                ? `Значение карты «${name}»`
                : locale === "uk"
                  ? `Значення карти «${name}»`
                  : `${name} Tarot meaning`}
          </h2>
          <p>
            {isHermit
              ? locale === "ru"
                ? "Посмотрите, помогает ли вам уединение разобраться в ситуации или уже мешает сделать следующий шаг."
                : locale === "uk"
                  ? "Подумайте, чи допомагає усамітнення зрозуміти ситуацію, чи вже заважає зробити наступний крок."
                  : "Consider whether solitude is helping you understand the situation or keeping you from taking the next step."
              : t.readingText}
          </p>
        </div>
      </div>
      <div className={styles.meanings}>
        <section id="upright" className={`${styles.panel} ${styles.meaning}`}>
          <h3>
            <span className={styles.meaningIcon} aria-hidden="true">
              <ArrowIcon className={styles.upArrow} />
            </span>
            {t.upright}
          </h3>
          <ul className={styles.keywords}>
            <li>{card.meanings[locale].upright.split(", ")[0]}</li>
            <li>
              {card.meanings[locale].upright.split(", ")[1] ??
                card.meanings[locale].upright}
            </li>
            <li>
              {locale === "ru"
                ? "Самостоятельный поиск"
                : locale === "uk"
                  ? "Самостійний пошук"
                  : "Independent search"}
            </li>
          </ul>
          <p>{t.uprightText}</p>
          <p className={styles.prompt}>
            <strong>
              {locale === "ru"
                ? "Спросите себя."
                : locale === "uk"
                  ? "Запитайте себе."
                  : "Ask yourself."}
            </strong>{" "}
            {locale === "ru"
              ? "Что я увижу яснее, если на время отложу чужие мнения?"
              : locale === "uk"
                ? "Що я побачу ясніше, якщо на певний час відкладу чужі думки?"
                : "What might become clearer if I set other people's opinions aside for a while?"}
          </p>
        </section>
        <section
          id="reversed"
          className={`${styles.panel} ${styles.meaning} ${styles.reversed}`}
        >
          <h3>
            <span className={styles.meaningIcon} aria-hidden="true">
              <ArrowIcon className={styles.downArrow} />
            </span>
            {t.reversed}
          </h3>
          <ul className={styles.keywords}>
            <li>{card.meanings[locale].reversed.split(", ")[0]}</li>
            <li>
              {card.meanings[locale].reversed.split(", ")[1] ??
                card.meanings[locale].reversed}
            </li>
            <li>
              {locale === "ru"
                ? "Возвращение к общению"
                : locale === "uk"
                  ? "Повернення до спілкування"
                  : "Reconnect with others"}
            </li>
          </ul>
          <p>{t.reversedText}</p>
          <p className={styles.prompt}>
            <strong>
              {locale === "ru"
                ? "Спросите себя."
                : locale === "uk"
                  ? "Запитайте себе."
                  : "Ask yourself."}
            </strong>{" "}
            {locale === "ru"
              ? "Какой вопрос я уже могу задать вслух и кому?"
              : locale === "uk"
                ? "Яке запитання я вже можу поставити вголос і кому?"
                : "What question could I ask aloud, and who could I ask?"}
          </p>
        </section>
      </div>
    </section>
  );
}

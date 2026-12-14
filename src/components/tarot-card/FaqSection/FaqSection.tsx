import FaqSection from "@/components/faq/FaqSection";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./FaqSection.module.css";

export function CardFaqSection(props: TarotCardSectionProps) {
  const { locale, d, t, faqItems, isHermit } = props;
  return (
    <section id="faq" className={styles.section}>
      <FaqSection
        heading={
          isHermit
            ? locale === "ru"
              ? "Частые вопросы об Отшельнике"
              : locale === "uk"
                ? "Поширені запитання про Самітника"
                : "Frequently asked questions about The Hermit"
            : t.faq
        }
        items={faqItems}
        className={styles.faq}
        responsiveVariant="category"
      />
    </section>
  );
}

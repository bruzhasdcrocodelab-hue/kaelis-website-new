import FaqSection from "@/components/faq/FaqSection";
import type { TarotCardSectionProps } from "../TarotCardPageTypes";
import styles from "./FaqSection.module.css";

export function CardFaqSection({ d, t, faqItems }: TarotCardSectionProps) {
  return (
    <section id="faq" className={styles.section}>
      <FaqSection
        heading={d.faqHeading ?? t.faq}
        items={faqItems}
        className={styles.faq}
        responsiveVariant="category"
      />
    </section>
  );
}

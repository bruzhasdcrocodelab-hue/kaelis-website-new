"use client";

import styles from "./CategoryHeroSection.module.css";
import { htmlLang, type Locale } from "@/lang";
import { splitHeadingWords } from "@/lib/headingWords";

export interface CategoryTitleProps {
  title: string;
  locale: Locale;
}

export default function CategoryTitle({ title, locale }: CategoryTitleProps) {
  const words = splitHeadingWords(title, locale);
  return (
    <h1 className={`font-bona-category-title ${styles.title}`} lang={htmlLang[locale]}>
      {words.map((word, index) => <span key={index}>{index > 0 && " "}<span className={styles.titleWord}>{word}</span></span>)}
    </h1>
  );
}

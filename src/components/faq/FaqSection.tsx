"use client";

import { useId, useState, type MouseEvent } from "react";
import { PortableText, type PortableTextComponents } from "@portabletext/react";
import type { PortableTextBlock } from "@portabletext/types";
import { faqTextToPlainText, type FaqItem, type FaqText } from "@/lib/faq/content";
import Link from "@/components/reading/ReadingLink";
import styles from "./FaqSection.module.css";

type TarotFaqItem = {
  _key: string;
  question: PortableTextBlock[];
  answer: PortableTextBlock[];
};

const portableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => <>{children}</>,
  },
  marks: {
    link: ({ value, children }) => {
      const href = typeof value?.href === "string" ? value.href : "";
      if (!href) return <>{children}</>;
      const external = /^https?:\/\//i.test(href);
      return external
        ? <a className={styles.textLink} href={href} target={value?.openInNewTab ? "_blank" : undefined} rel={value?.openInNewTab ? "noreferrer" : undefined}>{children}</a>
        : <Link className={styles.textLink} href={href}>{children}</Link>;
    },
  },
};

function isTarotFaqItem(item: FaqItem | TarotFaqItem): item is TarotFaqItem {
  return "_key" in item;
}

function portableTextToPlainText(blocks: PortableTextBlock[]) {
  return blocks.map((block) => "children" in block && Array.isArray(block.children)
    ? block.children.map((child) => "text" in child && typeof child.text === "string" ? child.text : "").join("")
    : "").join(" ");
}

function renderFaqText(text: FaqText) {
  if (typeof text === "string") return text;
  return text.map((part, index) => {
    if (!part.href) return <span key={index}>{part.text}</span>;
    const external = /^https?:\/\//i.test(part.href);
    return external
      ? <a key={index} className={styles.textLink} href={part.href}>{part.text}</a>
      : <Link key={index} className={styles.textLink} href={part.href}>{part.text}</Link>;
  });
}

function toggleQuestion(event: MouseEvent<HTMLSpanElement>, open: boolean, index: number, setOpenIndex: (index: number | null) => void) {
  if (!(event.target instanceof Element) || !event.target.closest("a")) setOpenIndex(open ? null : index);
}

export interface FaqSectionProps {
  heading: string;
  items: Array<FaqItem | TarotFaqItem>;
  className?: string;
  responsiveVariant?: "category";
}

export default function FaqSection({ heading, items, className, responsiveVariant }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const idPrefix = useId();
  return <section className={`${styles.section} ${className ?? ""}`} data-responsive-variant={responsiveVariant}>
    <h2 className={`font-bona-4xl ${styles.heading}`}>{heading}</h2>
    <div className={styles.items}>
      {items.map((item, index) => {
        const open = openIndex === index;
        const answerId = `${idPrefix}-${index}`;
        const tarotFaqItem = isTarotFaqItem(item);
        const question = tarotFaqItem
          ? <PortableText value={item.question} components={portableTextComponents} onMissingComponent={false} />
          : renderFaqText(item.question);
        const answer = tarotFaqItem
          ? <PortableText value={item.answer} components={portableTextComponents} onMissingComponent={false} />
          : renderFaqText(item.answer);
        const questionKey = tarotFaqItem ? item._key : faqTextToPlainText(item.question);
        return <div key={questionKey} className={styles.item} data-open={open || undefined}>
        <div className={`font-instrument-base ${styles.question}`}>
          <span className={styles.questionText} onClick={(event) => toggleQuestion(event, open, index, setOpenIndex)}>{question}</span>
          <button
            type="button"
            className={styles.toggle}
            aria-expanded={open}
            aria-controls={answerId}
            aria-label={tarotFaqItem ? portableTextToPlainText(item.question) : faqTextToPlainText(item.question)}
            onClick={() => setOpenIndex(open ? null : index)}
          >
            <span className={styles.icon} aria-hidden>+</span>
          </button>
        </div>
        <div id={answerId} className={styles.answerWrap}>
          <div className={`font-instrument-base ${styles.answer}`}>{answer}</div>
        </div>
      </div>;
      })}
    </div>
  </section>;
}

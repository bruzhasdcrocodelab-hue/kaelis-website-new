"use client";

import { useLayoutEffect, useRef } from "react";
import type { Locale } from "@/lang";
import { htmlLang } from "@/lang";
import { splitHeadingWords } from "@/lib/headingWords";
import styles from "./AdaptiveHeroTitle.module.css";

export default function AdaptiveHeroTitle({ title, locale, className }: {
  title: string;
  locale: Locale;
  className?: string;
}) {
  const ref = useRef<HTMLHeadingElement>(null);
  const words = splitHeadingWords(title, locale);

  useLayoutEffect(() => {
    const element = ref.current;
    if (!element) return;

    const wordElements = element.querySelectorAll<HTMLElement>(`.${styles.word}`);
    let disposed = false;
    const fit = () => {
      if (disposed) return;
      element.dataset.fitted = "true";
      element.style.removeProperty("font-size");
      const base = parseFloat(getComputedStyle(element).fontSize);
      const maxHeight = parseFloat(getComputedStyle(element).lineHeight) * (words.length > 1 ? 2 : 1) + 1;
      const fits = () => {
        const box = element.getBoundingClientRect();
        const style = getComputedStyle(element);
        const left = box.left + parseFloat(style.paddingLeft) + 1;
        const right = box.right - parseFloat(style.paddingRight) - 1;

        return box.height <= maxHeight && Array.from(wordElements).every(word => {
          const bounds = word.getBoundingClientRect();
          return bounds.left >= left && bounds.right <= right;
        });
      };

      if (!fits()) {
        let low = 1;
        let high = base;
        for (let index = 0; index < 14; index++) {
          const size = (low + high) / 2;
          element.style.fontSize = `${size}px`;
          if (fits()) low = size;
          else high = size;
        }
        element.style.fontSize = `${low}px`;
      }
    };

    fit();
    const observer = new ResizeObserver(fit);
    if (element.parentElement) observer.observe(element.parentElement);
    window.addEventListener("resize", fit);
    document.fonts.addEventListener("loadingdone", fit);
    void document.fonts.ready.then(fit);

    return () => {
      disposed = true;
      observer.disconnect();
      window.removeEventListener("resize", fit);
      document.fonts.removeEventListener("loadingdone", fit);
    };
  }, [locale, title, words.length]);

  return (
    <h1
      ref={ref}
      className={className}
      lang={htmlLang[locale]}
      style={{
        width: "100%",
        maxWidth: "100%",
        paddingInline: ".15em",
        "--title-length": Math.max(1, words.join(" ").length),
      } as React.CSSProperties}
    >
      {words.map((word, index) => <span key={index}>{index > 0 && " "}<span className={styles.word}>{word}</span></span>)}
    </h1>
  );
}

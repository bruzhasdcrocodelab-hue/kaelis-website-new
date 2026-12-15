"use client";

import { useRef, useState, type UIEvent } from "react";
import type { Locale } from "@/lang";
import styles from "./SymbolsSection.module.css";

type SymbolItem = { _key?: string; title: string; text: string };

export default function SymbolCarousel({ items, locale }: { items: SymbolItem[]; locale: Locale }) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const labels = locale === "ru"
    ? { previous: "Предыдущий символ", next: "Следующий символ" }
    : locale === "uk"
      ? { previous: "Попередній символ", next: "Наступний символ" }
      : { previous: "Previous symbol", next: "Next symbol" };

  function getMaxIndex(track: HTMLDivElement) {
    const firstCard = track.firstElementChild;
    if (!firstCard) return 0;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    const visibleItems = Math.max(1, Math.floor((track.clientWidth + gap) / (cardWidth + gap)));
    return Math.max(0, items.length - visibleItems);
  }

  function updateActiveIndex(event: UIEvent<HTMLDivElement>) {
    const track = event.currentTarget;
    const firstCard = track.firstElementChild;
    if (!firstCard) return;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    setActiveIndex(Math.min(getMaxIndex(track), Math.round(track.scrollLeft / (cardWidth + gap))));
  }

  function move(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    const firstCard = track.firstElementChild;
    if (!firstCard) return;
    const cardWidth = firstCard.getBoundingClientRect().width;
    const gap = Number.parseFloat(getComputedStyle(track).columnGap) || 0;
    track.scrollBy({ left: direction * (cardWidth + gap), behavior: "smooth" });
  }

  return (
    <div className={styles.carousel}>
      <div
        className={styles.carouselTrack}
        ref={trackRef}
        onScroll={updateActiveIndex}
        aria-live="polite"
      >
        {items.map((symbol) => (
          <section className={styles.panel} key={symbol._key || symbol.title}>
            <h3>{symbol.title}</h3>
            <p>{symbol.text}</p>
          </section>
        ))}
      </div>
      <div className={styles.carouselControls}>
        <button
          className={styles.carouselButton}
          type="button"
          aria-label={labels.previous}
          onClick={() => move(-1)}
          disabled={activeIndex === 0}
        >
          <span aria-hidden="true">‹</span>
        </button>
        <span className={styles.carouselStatus} aria-live="polite">
          {activeIndex + 1} / {items.length}
        </span>
        <button
          className={styles.carouselButton}
          type="button"
          aria-label={labels.next}
          onClick={() => move(1)}
          disabled={activeIndex >= (trackRef.current ? getMaxIndex(trackRef.current) : 0)}
        >
          <span aria-hidden="true">›</span>
        </button>
      </div>
    </div>
  );
}

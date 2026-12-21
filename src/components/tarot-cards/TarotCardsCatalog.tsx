"use client";

import { useMemo, useState } from "react";
import Link from "@/components/reading/ReadingLink";
import TarotCardImage from "@/components/tarot-card/TarotCardImage";
import { pluralizeCardCount, type Locale } from "@/lang";
import type { TarotCardSection, TarotGuideCard } from "@/lib/tarotCards";
import styles from "./TarotCardsCatalog.module.css";

const sections: ("all" | TarotCardSection)[] = ["all", "major", "wands", "cups", "swords", "pentacles"];
const cardSections: TarotCardSection[] = ["major", "wands", "cups", "swords", "pentacles"];

const copy = {
  en: {
    search: "Search by card name or meaning", all: "All cards", major: "Major Arcana", wands: "Wands", cups: "Cups", swords: "Swords", pentacles: "Pentacles", clear: "Clear search", empty: "No cards found. Try another name or meaning.", count: ["card", "cards", "cards"], upright: "Upright", reversed: "Reversed", found: "Found",
    sections: {
      major: ["Major Arcana", "Key turning points, archetypes, and major life themes."],
      wands: ["Wands", "Energy, action, initiative, and creative drive."],
      cups: ["Cups", "Feelings, relationships, intuition, and the emotional world."],
      swords: ["Swords", "Thought, decisions, communication, and overcoming challenges."],
      pentacles: ["Pentacles", "Work, resources, money, and material stability."],
    },
  },
  ru: {
    search: "Поиск по названию или значению карты", all: "Все карты", major: "Старшие арканы", wands: "Жезлы", cups: "Кубки", swords: "Мечи", pentacles: "Пентакли", clear: "Очистить поиск", empty: "Карты не найдены. Попробуйте другое название или значение.", count: ["карта", "карты", "карт"], upright: "Прямое", reversed: "Перевёрнутое", found: "Найдено",
    sections: {
      major: ["Старшие арканы", "Ключевые этапы, архетипы и большие жизненные темы."],
      wands: ["Жезлы", "Энергия, действие, инициатива и творческий импульс."],
      cups: ["Кубки", "Чувства, отношения, интуиция и эмоциональный мир."],
      swords: ["Мечи", "Мысли, решения, общение и преодоление трудностей."],
      pentacles: ["Пентакли", "Работа, ресурсы, деньги и материальная устойчивость."],
    },
  },
  uk: {
    search: "Пошук за назвою або значенням карти", all: "Усі карти", major: "Старші аркани", wands: "Жезли", cups: "Кубки", swords: "Мечі", pentacles: "Пентаклі", clear: "Очистити пошук", empty: "Карти не знайдено. Спробуйте іншу назву або значення.", count: ["карта", "карти", "карт"], upright: "Пряме", reversed: "Перевернуте", found: "Знайдено",
    sections: {
      major: ["Старші аркани", "Ключові етапи, архетипи та великі життєві теми."],
      wands: ["Жезли", "Енергія, дія, ініціатива і творчий імпульс."],
      cups: ["Кубки", "Почуття, стосунки, інтуїція та емоційний світ."],
      swords: ["Мечі", "Думки, рішення, спілкування та подолання труднощів."],
      pentacles: ["Пентаклі", "Праця, ресурси, гроші та матеріальна стабільність."],
    },
  },
} as const;

export default function TarotCardsCatalog({ locale, cards }: { locale: Locale; cards: TarotGuideCard[] }) {
  const [query, setQuery] = useState("");
  const [section, setSection] = useState<(typeof sections)[number]>("all");
  const t = copy[locale];
  const normalized = query.trim().toLocaleLowerCase(locale);
  const matchingCards = useMemo(() => cards.filter((card) => {
    const matchesSection = section === "all" || card.section === section;
    const meaningTerms = Object.values(card.meanings).flatMap((meaning) => [meaning.upright, meaning.reversed]);
    const matchesSearch = !normalized || [card.name[locale], ...card.keywords, ...meaningTerms].some((value) => value.toLocaleLowerCase(locale).includes(normalized));
    return matchesSection && matchesSearch;
  }), [cards, locale, normalized, section]);
  const countWords = { cardWordOne: t.count[0], cardWordFew: t.count[1], cardWordMany: t.count[2] };

  return <>
    <section className={styles.controls} aria-label={t.all}>
      <label className={styles.search}>
        <span className={styles.searchIcon} aria-hidden="true" />
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder={t.search} aria-label={t.search} />
        {query && <button className={styles.clear} type="button" onClick={() => setQuery("")} aria-label={t.clear}>×</button>}
      </label>
      <div className={styles.filters} role="group" aria-label={t.all}>
        {sections.map((key) => <button key={key} type="button" aria-pressed={section === key} className={`${styles.filter} ${section === key ? styles.filterActive : ""}`} onClick={() => setSection(key)}>{key === "all" ? t.all : t[key]}</button>)}
      </div>
      <p className={styles.resultCount} role="status">{t.found}: {matchingCards.length} {pluralizeCardCount(locale, matchingCards.length, countWords)}</p>
    </section>
    {matchingCards.length ? <div className={styles.sections}>
      {cardSections.map((key) => {
        const group = matchingCards.filter((card) => card.section === key);
        if (!group.length) return null;
        const [heading, description] = t.sections[key];
        return <section className={styles.section} key={key} aria-label={heading}>
          <div className={styles.sectionIntro}><h2>{heading}</h2><p>{description}</p></div>
          <div className={styles.grid}>
            {group.map((card, index) => <Link key={card.slug} href={`/tarot/cards/${card.slug}`} lang={locale} className={styles.card} aria-label={card.name[locale]}>
              <span className={styles.cardArt}>
                <TarotCardImage
                  src={card.image}
                  alt={card.alt || card.name[locale]}
                  width={86}
                  height={153}
                  sizes="86px"
                  preload={index < 3 && key === "major"}
                />
              </span>
              <span className={styles.cardContent}>
                <span className={styles.nameBlock}>
                  <span className={styles.cardName}>{card.name[locale]}</span>
                  <span className={styles.arrow} aria-hidden>
                    <span className={styles.arrowGlyph} />
                  </span>
                </span>
                <span className={styles.meaning}><b>{t.upright}</b> — {card.meanings[locale].upright}.</span>
                <span className={styles.meaning}><b>{t.reversed}</b> — {card.meanings[locale].reversed}.</span>
              </span>
            </Link>)}
          </div>
        </section>;
      })}
    </div> : <p className={styles.empty}>{t.empty}</p>}
  </>;
}

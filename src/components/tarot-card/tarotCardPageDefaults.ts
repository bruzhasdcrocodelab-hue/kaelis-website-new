import type { Locale } from "@/lang";
import type { TarotGuideCard } from "@/lib/tarotCards";
import type { TarotCardEditorialContent } from "@/lib/tarotCardPages";
import { cardPageCopy } from "@/lib/tarotCardPage";
import { tarotCardPageContent } from "./tarotCardPageContent";

const localTopicLinks = [
  "/tarot/love/between-us",
  "/tarot/work/career",
  "/tarot/money/purchase",
  "/tarot/family/my-family",
];

const spreadLinks = [
  "/tarot/answer/celtic-cross",
  "/tarot/answer/triplet",
  "/tarot",
];

const askYourself = {
  en: [
    "What might become clearer if I set other people's opinions aside for a while?",
    "What question could I ask aloud, and who could I ask?",
  ],
  ru: [
    "Что станет яснее, если я на время отложу чужие мнения?",
    "Какой вопрос я уже могу задать вслух и кому?",
  ],
  uk: [
    "Що стане зрозумілішим, якщо я на певний час відкладу чужі думки?",
    "Яке запитання я вже можу поставити вголос і кому?",
  ],
} satisfies Record<Locale, [string, string]>;

function portableBlock(text: string, key: string) {
  return [{
    _key: key,
    _type: "block" as const,
    children: [{_key: `${key}-span`, _type: "span" as const, text, marks: []}],
    markDefs: [],
    style: "normal",
  }];
}

export function getDefaultTarotCardPageContent(
  locale: Locale,
  card: TarotGuideCard,
): TarotCardEditorialContent {
  const d = tarotCardPageContent[locale];
  const t = cardPageCopy(locale);
  const name = card.name[locale];
  const uprightKeywords = card.meanings[locale].upright.split(", ").filter(Boolean);
  const reversedKeywords = card.meanings[locale].reversed.split(", ").filter(Boolean);
  const faqItems = d.pageFaq.map((question, index) => ({
    _key: `faq-${index + 1}`,
    question: portableBlock(question, `faq-question-${index + 1}`),
    answer: portableBlock(d.pageFaqAnswers[index] ?? "", `faq-answer-${index + 1}`),
  }));

  return {
    hero: {
      h1: card.slug === "the-hermit" ? name : `${name} Tarot`,
      roman: d.roman,
      lead: t.lead,
      description: t.intro,
    },
    meaning: {
      heading: `${name} Tarot meaning`,
      introduction: t.readingText,
      searchKeywords: card.keywords,
      upright: {keywords: uprightKeywords, text: t.uprightText, selfPrompt: askYourself[locale][0]},
      reversed: {keywords: reversedKeywords, text: t.reversedText, selfPrompt: askYourself[locale][1]},
    },
    topics: {
      heading: d.sections[0],
      items: d.topics.map((title, index) => ({
        _key: `topic-${index + 1}`,
        title,
        iconPath: [
          "/icons/spreads/love/between-us.svg",
          "/icons/spreads/work/career.svg",
          "/icons/spreads/money/purchase.svg",
          "/icons/spreads/family/my-family.svg",
        ][index],
        uprightText: d.topicText[index],
        reversedText: t.reversedText,
        link: {
          label: locale === "ru" ? "Подходящий расклад" : locale === "uk" ? "Відповідний розклад" : "Explore a related spread",
          href: localTopicLinks[index],
        },
      })),
    },
    spreads: {
      heading: d.sections[1],
      description: portableBlock(d.spreadIntro, "spread-intro"),
      example: {
        cardSlug: card.slug,
        cardTitle: name,
        heading: locale === "ru" ? "Пример толкования карты" : locale === "uk" ? "Приклад тлумачення карти" : "Card interpretation example",
        cardDescriptionLabel: locale === "ru" ? "Описание карты" : locale === "uk" ? "Опис карти" : "Card description",
        quickReadLabel: locale === "ru" ? "Кратко" : locale === "uk" ? "Коротко" : "Quick read",
        quickReadText: card.meanings[locale].upright,
        fullDescriptionLabel: locale === "ru" ? "Полное описание" : locale === "uk" ? "Повний опис" : "Full description",
        details: [{_key: "guidance", title: t.upright, text: t.uprightText}],
        askLabel: locale === "ru" ? "Попробовать расклад" : locale === "uk" ? "Спробувати розклад" : "Try this reading",
        readingHref: "/tarot/answer/triplet",
      },
      cards: [
        {
          _key: "triplet",
          heading: t.triplet,
          question: d.tripletQuestion,
          description: portableBlock(t.tripletText, "triplet-description"),
          positions: d.positions.slice(0, 2).map((title, index) => ({title, text: d.positionText[index]})),
          readingHref: "/tarot/answer/triplet",
          buttonLabel: locale === "ru" ? "Попробовать «Триплет»" : locale === "uk" ? "Спробувати «Триплет»" : "Try the Three-card spread",
        },
        {
          _key: "celtic-cross",
          heading: t.celtic,
          question: d.celticQuestion,
          description: portableBlock(t.celticText, "celtic-description"),
          positions: d.positions.slice(2, 4).map((title, index) => ({title, text: d.positionText[index + 2]})),
          readingHref: "/tarot/answer/celtic-cross",
          buttonLabel: locale === "ru" ? "Попробовать «Кельтский крест»" : locale === "uk" ? "Спробувати «Кельтський хрест»" : "Try the Celtic Cross",
        },
      ],
      relatedLinks: d.readingLinks.map((label, index) => ({label, href: spreadLinks[index]})),
    },
    symbols: {
      heading: d.sections[2],
      description: locale === "ru"
        ? `Что можно заметить на карте ${name} из колоды Райдера — Уэйта — Смит.`
        : locale === "uk"
          ? `Що можна помітити на карті ${name} з колоди Райдера — Вейта — Сміт.`
          : `Details to notice on ${name} from the Rider–Waite–Smith deck.`,
      items: d.symbols.map((title, index) => ({_key: `symbol-${index + 1}`, title, text: d.symbolText[index]})),
      note: d.symbolNote,
    },
    combinations: {
      heading: d.sections[3],
      description: t.comboText,
      items: d.comboNames.map((title, index) => ({_key: `combination-${index + 1}`, title, text: d.comboText[index] ?? t.comboText})),
    },
    faq: {heading: t.faq, items: faqItems},
    action: {
      heading: d.ctaTitle,
      description: d.ctaBody,
      link: {
        label: t.button,
        href: "/tarot/answer/triplet",
      },
    },
  };
}

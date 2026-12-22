import type { Locale } from "@/lang";
import type { SectionKey } from "@/lib/tarot/readingSections";

type RevealText = Record<SectionKey, string> & {
  cardDescription: string; interpretation: string; seeAnswer: string; restart: string;
  learnMore: string; discoverMeaning: string; chooseCard: string; close: string;
};

export const revealMessages: Record<Locale, RevealText> = {
  en: {
    cardDescription: "Card Description", interpretation: "Interpretation", seeAnswer: "See The Answer", restart: "Restart",
    learnMore: "Learn More About Yourself", discoverMeaning: "Discover the Meaning", chooseCard: "Click on the card to Learn More", close: "Close",
    quickRead: "Quick read", fullDescription: "Full Description", impact: "Impact", recognition: "Recognition", focus: "Focus",
    result: "Result", why: "Why these cards", risks: "Risks", advice: "Advice",
  },
  uk: {
    cardDescription: "Опис карти", interpretation: "Тлумачення", seeAnswer: "Переглянути відповідь", restart: "Почати спочатку",
    learnMore: "Дізнайтеся більше про себе", discoverMeaning: "Дізнайтеся значення", chooseCard: "Натисніть на карту, щоб дізнатися більше", close: "Закрити",
    quickRead: "Коротко", fullDescription: "Повний опис", impact: "Вплив", recognition: "Визнання", focus: "Фокус",
    result: "Результат", why: "Чому ці карти", risks: "Ризики", advice: "Поради",
  },
  ru: {
    cardDescription: "Описание карты", interpretation: "Толкование", seeAnswer: "Посмотреть ответ", restart: "Начать заново",
    learnMore: "Узнайте больше о себе", discoverMeaning: "Узнайте значение", chooseCard: "Нажмите на карту, чтобы узнать больше", close: "Закрыть",
    quickRead: "Кратко", fullDescription: "Полное описание", impact: "Влияние", recognition: "Признание", focus: "Фокус",
    result: "Результат", why: "Почему эти карты", risks: "Риски", advice: "Советы",
  },
  es: {
    cardDescription: "Descripción de la carta",
    interpretation: "Interpretación",
    seeAnswer: "Ver la respuesta",
    restart: "Empezar de nuevo",
    learnMore: "Conócete mejor",
    discoverMeaning: "Descubre el significado",
    chooseCard: "Toca una carta para saber más",
    close: "Cerrar",
    quickRead: "En pocas palabras",
    fullDescription: "Descripción completa",
    impact: "Impacto",
    recognition: "Reconocimiento",
    focus: "Enfoque",
    result: "Resultado",
    why: "Por qué estas cartas",
    risks: "Riesgos",
    advice: "Consejos"
  },
  pl: {
    cardDescription: "Opis karty",
    interpretation: "Interpretacja",
    seeAnswer: "Zobacz odpowiedź",
    restart: "Zacznij od nowa",
    learnMore: "Poznaj siebie lepiej",
    discoverMeaning: "Poznaj znaczenie",
    chooseCard: "Dotknij karty, by dowiedzieć się więcej",
    close: "Zamknij",
    quickRead: "W skrócie",
    fullDescription: "Pełny opis",
    impact: "Wpływ",
    recognition: "Uznanie",
    focus: "Punkt skupienia",
    result: "Wynik",
    why: "Dlaczego te karty",
    risks: "Ryzyko",
    advice: "Wskazówki"
  },
  de: {
    cardDescription: "Kartenbeschreibung",
    interpretation: "Deutung",
    seeAnswer: "Antwort ansehen",
    restart: "Neu starten",
    learnMore: "Lerne dich besser kennen",
    discoverMeaning: "Bedeutung entdecken",
    chooseCard: "Tippe auf eine Karte, um mehr zu erfahren",
    close: "Schließen",
    quickRead: "Kurzfassung",
    fullDescription: "Vollständige Beschreibung",
    impact: "Auswirkung",
    recognition: "Anerkennung",
    focus: "Fokus",
    result: "Ergebnis",
    why: "Warum diese Karten?",
    risks: "Risiken",
    advice: "Rat"
  },
  fr: {
    cardDescription: "Description de la carte",
    interpretation: "Interprétation",
    seeAnswer: "Voir la réponse",
    restart: "Recommencer",
    learnMore: "Apprenez à mieux vous connaître",
    discoverMeaning: "Découvrez la signification",
    chooseCard: "Touchez une carte pour en savoir plus",
    close: "Fermer",
    quickRead: "En bref",
    fullDescription: "Description complète",
    impact: "Impact",
    recognition: "Reconnaissance",
    focus: "Point d’attention",
    result: "Résultat",
    why: "Pourquoi ces cartes ?",
    risks: "Risques",
    advice: "Conseils"
  },
};

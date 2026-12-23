import type {PortableTextBlock} from "@portabletext/types";
import type {Locale} from "@/lang";

export interface TarotPageHero {
  h1: string;
  shortDescription: string;
  description?: string;
  descriptionContent?: PortableTextBlock[];
  iconPath?: string;
}

export interface TarotPageExampleDetail {
  _key: string;
  title: string;
  text: string;
}

export interface TarotPageExample {
  cardSlug?: string;
  cardTitle?: string;
  heading?: string;
  cardDescriptionLabel?: string;
  quickReadLabel?: string;
  quickReadText?: string;
  fullDescriptionLabel?: string;
  details?: TarotPageExampleDetail[];
  askLabel?: string;
}

export interface TarotPageContent {
  id: string;
  hero: TarotPageHero;
  spreadsSection?: {
    heading?: string;
    description?: string;
  };
  learning: {
    heading?: string;
    content: PortableTextBlock[];
  };
  exampleQuestions: Array<{
    _key: string;
    text: string;
  }>;
  example?: TarotPageExample;
  faq: Array<{
    _key: string;
    question: PortableTextBlock[];
    answer: PortableTextBlock[];
    questionText: string;
    answerText: string;
  }>;
  seo: {
    title: string;
    description: string;
    h1?: string;
    keywords?: string;
    ogType?: "website";
    twitterCard?: "summary" | "summary_large_image";
    noIndex?: boolean;
    image?: {
      alt: string;
      url: string;
      width?: number;
      height?: number;
    };
  };
}

export const defaultTarotExample: Record<Locale, Required<Omit<TarotPageExample, "details" | "cardTitle">> & {details: TarotPageExampleDetail[]}> = {
  en: {
    cardSlug: "knight-of-wands",
    heading: "Example Reading",
    askLabel: "Ask your own question",
    cardDescriptionLabel: "Card Description",
    quickReadLabel: "Quick read",
    quickReadText: "Victory, recognition, triumph; reversed — self-doubt, hollow win.",
    fullDescriptionLabel: "Full Description",
    details: [
      { _key: "impact", title: "Impact", text: "This project is likely to affect you by increasing confidence, visibility, and a sense of professional achievement if it is managed well." },
      { _key: "recognition", title: "Recognition", text: "Recognition is possible through a clear concept and consistent delivery, but it should be treated as a later effect rather than the basis for the launch." },
      { _key: "focus", title: "Focus", text: "Keep the focus on repeatable operations and customer value so that recognition rests on a solid business foundation." },
    ],
  },
  ru: {
    cardSlug: "knight-of-wands",
    heading: "Пример расклада",
    askLabel: "Задать свой вопрос",
    cardDescriptionLabel: "Описание карты",
    quickReadLabel: "Кратко",
    quickReadText: "Победа, признание, триумф; перевёрнутая — неуверенность в себе, пустая победа.",
    fullDescriptionLabel: "Полное описание",
    details: [
      { _key: "impact", title: "Влияние", text: "Этот проект может укрепить уверенность, повысить заметность и дать ощущение профессионального достижения, если им хорошо управлять." },
      { _key: "recognition", title: "Признание", text: "Признание возможно благодаря ясной концепции и последовательной работе, но оно должно быть следствием, а не основой запуска." },
      { _key: "focus", title: "Фокус", text: "Сосредоточьтесь на повторяемых процессах и ценности для клиентов, чтобы признание опиралось на прочную основу." },
    ],
  },
  uk: {
    cardSlug: "knight-of-wands",
    heading: "Приклад розкладу",
    askLabel: "Поставити власне питання",
    cardDescriptionLabel: "Опис карти",
    quickReadLabel: "Коротко",
    quickReadText: "Перемога, визнання, тріумф; перевернута — невпевненість у собі, порожня перемога.",
    fullDescriptionLabel: "Повний опис",
    details: [
      { _key: "impact", title: "Вплив", text: "Цей проєкт може посилити впевненість, помітність і відчуття професійного досягнення, якщо ним добре керувати." },
      { _key: "recognition", title: "Визнання", text: "Визнання можливе завдяки чіткій концепції та послідовному втіленню, але воно має бути наслідком, а не основою запуску." },
      { _key: "focus", title: "Фокус", text: "Зосередьтеся на повторюваних процесах і цінності для клієнтів, щоб визнання спиралося на міцну основу." },
    ],
  },
  es: {
    cardSlug: "knight-of-wands",
    heading: "Ejemplo de tirada",
    askLabel: "Haz tu propia pregunta",
    cardDescriptionLabel: "Descripción de la carta",
    quickReadLabel: "En pocas palabras",
    quickReadText: "Victoria, reconocimiento y triunfo. Al revés: inseguridad y victoria vacía.",
    fullDescriptionLabel: "Descripción completa",
    details: [
      {
        _key: "impact",
        title: "Impacto",
        text: "Si gestionas bien el proyecto, puede reforzar tu confianza, darte visibilidad y hacerte sentir que has avanzado profesionalmente."
      },
      {
        _key: "recognition",
        title: "Reconocimiento",
        text: "Una idea clara y una ejecución constante pueden traerte reconocimiento. Considéralo un resultado posterior, no el motivo para lanzar el proyecto."
      },
      {
        _key: "focus",
        title: "Enfoque",
        text: "Céntrate en procesos que puedas repetir y en el valor para tus clientes. Así, el reconocimiento descansará sobre una base sólida."
      }
    ]
  },
  pl: {
    cardSlug: "knight-of-wands",
    heading: "Przykładowy rozkład",
    askLabel: "Zadaj własne pytanie",
    cardDescriptionLabel: "Opis karty",
    quickReadLabel: "W skrócie",
    quickReadText: "Zwycięstwo, uznanie i triumf. Po odwróceniu: zwątpienie i puste zwycięstwo.",
    fullDescriptionLabel: "Pełny opis",
    details: [
      {
        _key: "impact",
        title: "Wpływ",
        text: "Dobrze prowadzony projekt może zwiększyć Twoją pewność siebie i widoczność oraz dać poczucie zawodowego sukcesu."
      },
      {
        _key: "recognition",
        title: "Uznanie",
        text: "Jasna koncepcja i konsekwentna realizacja mogą przynieść uznanie. Traktuj je jako efekt osiągany z czasem, a nie powód uruchomienia projektu."
      },
      {
        _key: "focus",
        title: "Punkt skupienia",
        text: "Skup się na powtarzalnych procesach i wartości dla klientów, aby uznanie wynikało z solidnych podstaw biznesowych."
      }
    ]
  },
  de: {
    cardSlug: "knight-of-wands",
    heading: "Beispiellegung",
    askLabel: "Stell deine eigene Frage",
    cardDescriptionLabel: "Kartenbeschreibung",
    quickReadLabel: "Kurzfassung",
    quickReadText: "Sieg, Anerkennung und Triumph. Umgekehrt: Selbstzweifel und ein hohler Sieg.",
    fullDescriptionLabel: "Vollständige Beschreibung",
    details: [
      {
        _key: "impact",
        title: "Auswirkung",
        text: "Gut geführt kann das Projekt dein Selbstvertrauen und deine Sichtbarkeit stärken und dir ein Gefühl beruflichen Erfolgs vermitteln."
      },
      {
        _key: "recognition",
        title: "Anerkennung",
        text: "Ein klares Konzept und konsequente Umsetzung können Anerkennung bringen. Betrachte sie als späteres Ergebnis und nicht als Grundlage für den Start."
      },
      {
        _key: "focus",
        title: "Fokus",
        text: "Konzentriere dich auf wiederholbare Abläufe und den Nutzen für deine Kunden, damit Anerkennung auf einem soliden Fundament beruht."
      }
    ]
  },
  fr: {
    cardSlug: "knight-of-wands",
    heading: "Exemple de tirage",
    askLabel: "Posez votre propre question",
    cardDescriptionLabel: "Description de la carte",
    quickReadLabel: "En bref",
    quickReadText: "Victoire, reconnaissance et triomphe. À l’envers : doute de soi et victoire sans satisfaction.",
    fullDescriptionLabel: "Description complète",
    details: [
      {
        _key: "impact",
        title: "Impact",
        text: "Bien mené, ce projet peut renforcer votre confiance, accroître votre visibilité et vous donner un sentiment d’accomplissement professionnel."
      },
      {
        _key: "recognition",
        title: "Reconnaissance",
        text: "Un concept clair et une mise en œuvre constante peuvent vous valoir de la reconnaissance. Voyez-la comme un résultat à venir, plutôt que comme la raison du lancement."
      },
      {
        _key: "focus",
        title: "Point d’attention",
        text: "Misez sur des processus reproductibles et sur la valeur apportée aux clients pour que la reconnaissance repose sur des bases solides."
      }
    ]
  },
};

export function mergeTarotExample(locale: Locale, example?: TarotPageExample) {
  const fallback = defaultTarotExample[locale];
  return {
    ...fallback,
    ...example,
    details: example?.details?.length ? example.details : fallback.details,
  };
}

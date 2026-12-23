import type { Locale } from "@/lang";

export type FaqTextPart = {
  text: string;
  href?: string;
};

export type FaqText = string | FaqTextPart[];

export function faqTextToPlainText(text: FaqText) {
  return typeof text === "string" ? text : text.map((part) => part.text).join("");
}

export interface FaqItem {
  question: FaqText;
  answer: FaqText;
}

export interface FaqPageContent {
  eyebrow: string;
  intro: string;
  heading: string;
  items: FaqItem[];
}

export const faqPageContent: Record<Locale, FaqPageContent> = {
  en: {
    eyebrow: "Kaelis Help",
    intro: "Answers to common questions about Kaelis and AI-powered Tarot readings.",
    heading: "Frequently Asked Questions",
    items: [
      { question: "Where can I find Tarot readings?", answer: [
        { text: "Explore all available " },
        { text: "Tarot readings", href: "/tarot" },
        { text: " to choose a spread that fits your question." },
      ] },
      { question: "What is Kaelis?", answer: "Kaelis is an AI-powered space for Tarot readings, reflection, and exploring the questions that matter to you." },
      { question: "How does a Tarot reading work?", answer: "Choose a spread, focus on your question, select the cards, and receive an interpretation that helps you reflect on the symbols and your situation." },
      { question: "Do I need to create an account?", answer: "You can explore the website and start a reading without registration. Some features may become available through the Kaelis app." },
      { question: "Can Tarot predict the future?", answer: "Tarot is best used as a reflective tool. It can help you notice patterns and consider possibilities, but it should not replace your own judgement or professional advice." },
    ],
  },
  ru: {
    eyebrow: "Помощь Kaelis",
    intro: "Ответы на частые вопросы о Kaelis и раскладах Таро с искусственным интеллектом.",
    heading: "Часто задаваемые вопросы",
    items: [
      { question: "Где найти расклады Таро?", answer: [
        { text: "Откройте все " },
        { text: "расклады Таро", href: "/tarot" },
        { text: ", чтобы выбрать подходящий для вашего вопроса." },
      ] },
      { question: "Что такое Kaelis?", answer: "Kaelis — пространство для раскладов Таро, саморефлексии и исследования важных для вас вопросов с помощью искусственного интеллекта." },
      { question: "Как работает расклад Таро?", answer: "Выберите расклад, сосредоточьтесь на вопросе, выберите карты и получите интерпретацию, которая поможет осмыслить символы и вашу ситуацию." },
      { question: "Нужно ли создавать аккаунт?", answer: "Вы можете знакомиться с сайтом и начать расклад без регистрации. Некоторые возможности могут быть доступны в приложении Kaelis." },
      { question: "Может ли Таро предсказать будущее?", answer: "Таро лучше использовать как инструмент для размышлений. Оно помогает заметить закономерности и рассмотреть варианты, но не заменяет собственное решение или помощь специалиста." },
    ],
  },
  uk: {
    eyebrow: "Допомога Kaelis",
    intro: "Відповіді на поширені запитання про Kaelis і розклади Таро зі штучним інтелектом.",
    heading: "Поширені запитання",
    items: [
      { question: "Де знайти розклади Таро?", answer: [
        { text: "Відкрийте всі " },
        { text: "розклади Таро", href: "/tarot" },
        { text: ", щоб обрати підходящий для свого запитання." },
      ] },
      { question: "Що таке Kaelis?", answer: "Kaelis — простір для розкладів Таро, саморефлексії та дослідження важливих для вас питань за допомогою штучного інтелекту." },
      { question: "Як працює розклад Таро?", answer: "Оберіть розклад, зосередьтеся на запитанні, виберіть карти та отримайте інтерпретацію, що допоможе осмислити символи й вашу ситуацію." },
      { question: "Чи потрібно створювати обліковий запис?", answer: "Ви можете ознайомитися із сайтом і почати розклад без реєстрації. Деякі можливості можуть бути доступні в застосунку Kaelis." },
      { question: "Чи може Таро передбачити майбутнє?", answer: "Таро найкраще використовувати як інструмент для роздумів. Воно допомагає помітити закономірності та розглянути варіанти, але не замінює власне рішення чи допомогу фахівця." },
    ],
  },
  es: {
    eyebrow: "Ayuda de Kaelis",
    intro: "Respuestas a las preguntas más habituales sobre Kaelis y las tiradas de tarot con IA.",
    heading: "Preguntas frecuentes",
    items: [
      {
        question: "¿Dónde encuentro las tiradas de tarot?",
        answer: [
          { text: "Explora todas las " },
          { text: "tiradas de tarot", href: "/tarot" },
          { text: " y elige una que encaje con tu pregunta." },
        ],
      },
      { question: "¿Qué es Kaelis?", answer: "Kaelis es un espacio de tarot con IA para reflexionar y explorar las preguntas que de verdad te importan." },
      { question: "¿Cómo funciona una tirada?", answer: "Elige una tirada, céntrate en tu pregunta y selecciona las cartas. Recibirás una interpretación para reflexionar sobre los símbolos y tu situación." },
      { question: "¿Necesito crear una cuenta?", answer: "Puedes explorar el sitio e iniciar una tirada sin registrarte. Algunas funciones pueden estar disponibles en la aplicación de Kaelis." },
      { question: "¿Puede el tarot predecir el futuro?", answer: "El tarot sirve sobre todo para reflexionar. Te puede ayudar a reconocer patrones y contemplar alternativas, pero no sustituye tu criterio ni el consejo profesional." },
    ],
  },
  pl: {
    eyebrow: "Pomoc Kaelis",
    intro: "Odpowiedzi na częste pytania o Kaelis i rozkłady tarota z AI.",
    heading: "Najczęściej zadawane pytania",
    items: [
      {
        question: "Gdzie znajdę rozkłady tarota?",
        answer: [
          { text: "Przejrzyj wszystkie " },
          { text: "rozkłady tarota", href: "/tarot" },
          { text: " i wybierz taki, który pasuje do Twojego pytania." },
        ],
      },
      { question: "Czym jest Kaelis?", answer: "Kaelis to miejsce na rozkłady tarota z AI, refleksję i przyglądanie się pytaniom, które są dla Ciebie ważne." },
      { question: "Jak działa rozkład tarota?", answer: "Wybierz rozkład, skup się na pytaniu i odkryj karty. Otrzymasz interpretację, która pomoże Ci zastanowić się nad symbolami i swoją sytuacją." },
      { question: "Czy muszę zakładać konto?", answer: "Możesz przeglądać witrynę i rozpocząć rozkład bez rejestracji. Niektóre funkcje mogą być dostępne w aplikacji Kaelis." },
      { question: "Czy tarot przewiduje przyszłość?", answer: "Tarot najlepiej traktować jako narzędzie do refleksji. Pomaga dostrzec wzorce i rozważyć możliwości, lecz nie zastępuje własnego osądu ani porady specjalisty." },
    ],
  },
  de: {
    eyebrow: "Kaelis-Hilfe",
    intro: "Antworten auf häufige Fragen zu Kaelis und Tarot-Legungen mit KI.",
    heading: "Häufig gestellte Fragen",
    items: [
      {
        question: "Wo finde ich Tarot-Legungen?",
        answer: [
          { text: "Entdecke alle " },
          { text: "Tarot-Legungen", href: "/tarot" },
          { text: " und wähle eine, die zu deiner Frage passt." },
        ],
      },
      { question: "Was ist Kaelis?", answer: "Kaelis bietet Tarot-Legungen mit KI und Raum zur Reflexion über Fragen, die dir wichtig sind." },
      { question: "Wie funktioniert eine Tarot-Legung?", answer: "Wähle eine Legung, konzentriere dich auf deine Frage und suche die Karten aus. Die Deutung lädt dich ein, über die Symbole und deine Situation nachzudenken." },
      { question: "Brauche ich ein Konto?", answer: "Du kannst die Website erkunden und ohne Registrierung eine Legung starten. Manche Funktionen können über die Kaelis-App verfügbar sein." },
      { question: "Kann Tarot die Zukunft vorhersagen?", answer: "Tarot eignet sich am besten zur Reflexion. Es kann dir helfen, Muster zu erkennen und Möglichkeiten abzuwägen, ersetzt aber weder dein eigenes Urteil noch fachlichen Rat." },
    ],
  },
  fr: {
    eyebrow: "Aide Kaelis",
    intro: "Les réponses aux questions courantes sur Kaelis et les tirages de tarot avec l’IA.",
    heading: "Questions fréquentes",
    items: [
      {
        question: "Où trouver les tirages de tarot ?",
        answer: [
          { text: "Explorez tous les " },
          { text: "tirages de tarot", href: "/tarot" },
          { text: " et choisissez celui qui correspond à votre question." },
        ],
      },
      { question: "Qu’est-ce que Kaelis ?", answer: "Kaelis est un espace de tirages de tarot avec l’IA, conçu pour réfléchir aux questions qui vous tiennent à cœur." },
      { question: "Comment fonctionne un tirage de tarot ?", answer: "Choisissez un tirage, concentrez-vous sur votre question et sélectionnez les cartes. L’interprétation vous aidera à réfléchir aux symboles et à votre situation." },
      { question: "Dois-je créer un compte ?", answer: "Vous pouvez parcourir le site et commencer un tirage sans inscription. Certaines fonctionnalités peuvent être accessibles dans l’application Kaelis." },
      { question: "Le tarot peut-il prédire l’avenir ?", answer: "Le tarot est avant tout un outil de réflexion. Il peut vous aider à repérer des schémas et à envisager différentes possibilités, sans remplacer votre jugement ni un avis professionnel." },
    ],
  },
};

const tarotFaqOverrides: Partial<Record<Locale, Record<string, FaqItem[]>>> = {
  en: {
    "/tarot/decision/yesno": [
      { question: "What kind of question works for this reading?", answer: "Ask one question you could answer with yes or no. For example, “Should I bring up the change in my schedule this week?”" },
    ],
  },
  ru: {
    "/tarot/decision/yesno": [
      { question: "Как задать вопрос для расклада «Да или нет»?", answer: "Сформулируйте один вопрос, на который можно ответить «да» или «нет». Например, «Стоит ли обсудить изменение графика на этой неделе?»" },
    ],
  },
  uk: {
    "/tarot/decision/yesno": [
      { question: "Як поставити запитання для розкладу «Так чи ні»?", answer: "Сформулюйте одне запитання, на яке можна відповісти «так» або «ні». Наприклад, «Чи варто обговорити зміни графіка цього тижня?»" },
    ],
  },
};

export function tarotFaq(locale: Locale, topic: string, path?: string): FaqItem[] {
  const specific = path ? tarotFaqOverrides[locale]?.[path] : undefined;
  if (specific) return specific;
  if (locale === "ru") return [
    { question: `Что можно узнать из расклада «${topic}»?`, answer: "Этот расклад помогает посмотреть на вопрос с разных сторон и заметить детали, которые могут быть важны для вашего следующего шага." },
    { question: "Как сформулировать вопрос для расклада?", answer: "Сформулируйте открытый и конкретный вопрос о ситуации, чувствах или возможных действиях. Так интерпретация будет полезнее для размышлений." },
    { question: "Как использовать результат расклада?", answer: "Сопоставьте значения карт со своей ситуацией и используйте их как повод для размышлений. Окончательное решение всегда остаётся за вами." },
  ];
  if (locale === "uk") return [
    { question: `Що можна дізнатися з розкладу «${topic}»?`, answer: "Цей розклад допомагає подивитися на запитання з різних боків і помітити деталі, важливі для вашого наступного кроку." },
    { question: "Як сформулювати запитання для розкладу?", answer: "Сформулюйте відкрите й конкретне запитання про ситуацію, почуття або можливі дії. Так інтерпретація буде кориснішою для роздумів." },
    { question: "Як використати результат розкладу?", answer: "Зіставте значення карт зі своєю ситуацією та використайте їх як привід для роздумів. Остаточне рішення завжди залишається за вами." },
  ];
  return [
    { question: `What can the “${topic}” reading help me explore?`, answer: "This reading can help you consider your question from different angles and notice details that may matter for your next step." },
    { question: "How should I phrase my question?", answer: "Use an open, specific question about your situation, feelings, or possible actions. This makes the interpretation more useful for reflection." },
    { question: "How should I use the reading?", answer: "Connect the card meanings with your situation and use them as a prompt for reflection. The final decision is always yours." },
  ];
}

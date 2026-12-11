import type { Locale } from "@/lang";
import { tarotGuideCards, type TarotGuideCard } from "@/lib/tarotCards";

const names: Record<string, Record<Locale, string>> = {
  "the-hermit": { en: "The Hermit", ru: "Отшельник", uk: "Самітник" },
  "the-fool": { en: "The Fool", ru: "Шут", uk: "Блазень" },
  "the-magician": { en: "The Magician", ru: "Маг", uk: "Маг" },
  "the-high-priestess": { en: "The High Priestess", ru: "Верховная Жрица", uk: "Верховна Жриця" },
  "the-empress": { en: "The Empress", ru: "Императрица", uk: "Імператриця" },
  "the-emperor": { en: "The Emperor", ru: "Император", uk: "Імператор" },
  "the-hierophant": { en: "The Hierophant", ru: "Иерофант", uk: "Ієрофант" },
  "the-lovers": { en: "The Lovers", ru: "Влюблённые", uk: "Закохані" },
  "strength": { en: "Strength", ru: "Сила", uk: "Сила" },
  "the-chariot": { en: "The Chariot", ru: "Колесница", uk: "Колісниця" },
  "the-hanged-man": { en: "The Hanged Man", ru: "Повешенный", uk: "Повішений" },
  "wheel-of-fortune": { en: "Wheel of Fortune", ru: "Колесо Фортуны", uk: "Колесо Фортуни" },
  "justice": { en: "Justice", ru: "Справедливость", uk: "Справедливість" },
  "death": { en: "Death", ru: "Смерть", uk: "Смерть" },
  "temperance": { en: "Temperance", ru: "Умеренность", uk: "Помірність" },
  "the-devil": { en: "The Devil", ru: "Дьявол", uk: "Диявол" },
  "the-tower": { en: "The Tower", ru: "Башня", uk: "Вежа" },
  "the-star": { en: "The Star", ru: "Звезда", uk: "Зірка" },
  "the-moon": { en: "The Moon", ru: "Луна", uk: "Місяць" },
  "the-sun": { en: "The Sun", ru: "Солнце", uk: "Сонце" },
  "judgement": { en: "Judgement", ru: "Суд", uk: "Суд" },
  "the-world": { en: "The World", ru: "Мир", uk: "Світ" },
};

export function getCard(slug: string): TarotGuideCard | undefined {
  const card = tarotGuideCards.find((entry) => entry.slug === slug);
  if (!card) return undefined;
  const parsed = slug.match(/^([a-z-]+)-of-(wands|cups|swords|pentacles)$/);
  const localizedMinor = parsed ? minorName(parsed[1], parsed[2]) : undefined;
  return { ...card, name: names[slug] ?? localizedMinor ?? card.name };
}

const minorRanks: Record<string, Record<Locale, string>> = {
  ace: { en: "Ace", ru: "Туз", uk: "Туз" },
  two: { en: "Two", ru: "Двойка", uk: "Двійка" },
  three: { en: "Three", ru: "Тройка", uk: "Трійка" },
  four: { en: "Four", ru: "Четвёрка", uk: "Четвірка" },
  five: { en: "Five", ru: "Пятёрка", uk: "П’ятірка" },
  six: { en: "Six", ru: "Шестёрка", uk: "Шістка" },
  seven: { en: "Seven", ru: "Семёрка", uk: "Сімка" },
  eight: { en: "Eight", ru: "Восьмёрка", uk: "Вісімка" },
  nine: { en: "Nine", ru: "Девятка", uk: "Дев’ятка" },
  ten: { en: "Ten", ru: "Десятка", uk: "Десятка" },
  page: { en: "Page", ru: "Паж", uk: "Паж" },
  knight: { en: "Knight", ru: "Рыцарь", uk: "Лицар" },
  queen: { en: "Queen", ru: "Королева", uk: "Королева" },
  king: { en: "King", ru: "Король", uk: "Король" },
};

const minorSuits: Record<string, Record<Locale, string>> = {
  wands: { en: "Wands", ru: "Жезлов", uk: "Жезлів" },
  cups: { en: "Cups", ru: "Кубков", uk: "Кубків" },
  swords: { en: "Swords", ru: "Мечей", uk: "Мечів" },
  pentacles: { en: "Pentacles", ru: "Пентаклей", uk: "Пентаклів" },
};

function minorName(rank: string, suit: string): Record<Locale, string> | undefined {
  const rankName = minorRanks[rank];
  const suitName = minorSuits[suit];
  if (!rankName || !suitName) return undefined;
  return Object.fromEntries((Object.keys(rankName) as Locale[]).map((locale) => [locale, `${rankName[locale]} ${suitName[locale]}`])) as Record<Locale, string>;
}

const copy = {
  en: {
    lead: "A moment of stillness can help you hear your own answer",
    intro: "In an upright position, this card invites reflection before your next step. Reversed, it can point to isolation or a need to ask for support.",
    upright: "Upright meaning", reversed: "Reversed meaning", love: "In love", work: "At work", reading: "How to read this card in a spread",
    spreads: "Examples in Tarot spreads", triplet: "Three-card spread", celtic: "Celtic Cross", symbols: "Symbols on the card", combinations: "Combinations with other cards", faq: "Frequently asked questions", cta: "Explore your question",
    uprightText: "Take time to reflect and identify what matters to you. You do not need to see the whole road at once: focus on the next step and the information you need to take it.",
    reversedText: "A pause can become withdrawal when you try to solve everything alone. Consider reaching out, sharing what is on your mind, or returning to a conversation you have been avoiding.",
    loveText: "The card can suggest a need for personal space or a thoughtful pause in a relationship. Make room for honest conversation about what each of you needs.",
    workText: "Review your priorities before taking on a new responsibility. Independent focus can help, and a trusted colleague can offer a useful outside perspective.",
    readingText: "Start with the question and the position the card occupies. Then decide whether its invitation to pause, reflect, or reconnect fits the situation. A card offers a prompt for reflection, not a fixed prediction.",
    tripletText: "In a three-card reading, consider whether this card describes the context, your current response, or a helpful next step. Its meaning changes with the role assigned to each position.",
    celticText: "In the Celtic Cross, the card may point to a need to examine your own priorities or seek perspective before acting. Read it alongside the crossing card and the question asked.",
    symbolsText: "Notice the lantern, walking staff, and the quiet landscape. These details can prompt questions about what already guides you, what experience you can rely on, and where a little more clarity would help.",
    comboText: "Read neighboring cards as parts of one answer. A card about intuition can deepen reflection; one about movement can turn insight into a practical next step. Consider how the pair responds to your question.",
    questions: ["What does this Tarot card mean?", "What does this card mean upright?", "What does this card mean reversed?", "How should I read this card in love or work?"],
    answers: ["Its meaning depends on your question, the spread position, and the cards around it. Use the interpretation as a starting point for reflection.", "Upright, it highlights reflection, perspective, and a deliberate next step.", "Reversed, it may point to isolation, hesitation, or difficulty asking for support.", "Consider the real situation and the position in the spread. In relationships, it can invite an honest conversation; at work, a review of priorities."],
    ctaText: "Choose a spread and explore the question on your mind.", button: "Browse Tarot readings", catalog: "All Tarot cards", breadcrumb: "Tarot cards", enlarge: "View card image larger", close: "Close image",
  },
  ru: {
    lead: "Тишина помогает услышать собственный ответ", intro: "В прямом положении карта предлагает обдумать следующий шаг. Перевёрнутая может говорить об изоляции или о том, что пора попросить поддержки.",
    upright: "Прямое положение", reversed: "Перевёрнутое положение", love: "В любви", work: "В работе", reading: "Как читать карту в раскладе", spreads: "Примеры в раскладах Таро", triplet: "Триплет", celtic: "Кельтский крест", symbols: "Символы на карте", combinations: "Сочетание с другими картами", faq: "Частые вопросы", cta: "Разберите свой вопрос",
    uprightText: "Выделите время, чтобы понять, что для вас важно. Необязательно видеть весь путь сразу: сосредоточьтесь на ближайшем шаге и информации, которая поможет его сделать.", reversedText: "Пауза может превратиться в отдаление, если пытаться справиться со всем в одиночку. Подумайте, с кем можно поговорить и какую помощь попросить.",
    loveText: "Карта может указывать на потребность в личном пространстве или паузе в отношениях. Обсудите честно, чего сейчас не хватает каждому из вас.", workText: "Перед новой ответственностью пересмотрите приоритеты. Самостоятельная работа поможет сосредоточиться, а взгляд коллеги со стороны — заметить важное.",
    readingText: "Начните с вопроса и позиции карты. Затем подумайте, уместен ли здесь призыв сделать паузу, всё обдумать или восстановить контакт. Карта предлагает тему для размышления, а не готовый прогноз.", tripletText: "В Триплете определите, описывает ли карта обстоятельства, вашу реакцию или следующий шаг. Значение зависит от роли каждой позиции.", celticText: "В Кельтском кресте карта может предложить пересмотреть приоритеты или получить дополнительную точку зрения. Читайте её вместе с перекрывающей картой и вопросом.",
    symbolsText: "Обратите внимание на фонарь, посох и тихий пейзаж. Эти детали подсказывают вопросы: что уже помогает вам ориентироваться, на какой опыт можно опереться и где не хватает ясности.", comboText: "Читайте соседние карты как части одного ответа. Карта интуиции может углубить размышления, а карта движения — превратить вывод в конкретный шаг. Сопоставьте сочетание со своим вопросом.",
    questions: ["Что означает эта карта Таро?", "Что карта означает в прямом положении?", "Что означает перевёрнутая карта?", "Как читать карту в любви и работе?"], answers: ["Значение зависит от вопроса, позиции в раскладе и соседних карт. Используйте трактовку как отправную точку для размышления.", "В прямом положении карта говорит о размышлении, поиске перспективы и обдуманном следующем шаге.", "В перевёрнутом положении она может указывать на изоляцию, сомнения или трудность попросить о поддержке.", "Учитывайте ситуацию и позицию карты. В отношениях она может предложить откровенный разговор, а в работе — пересмотр приоритетов."], ctaText: "Выберите расклад и исследуйте вопрос, который вас волнует.", button: "Выбрать расклад Таро", catalog: "Все карты Таро", breadcrumb: "Карты Таро", enlarge: "Увеличить изображение карты", close: "Закрыть изображение",
  },
  uk: {
    lead: "Тиша допомагає почути власну відповідь", intro: "У прямому положенні карта пропонує обміркувати наступний крок. Перевернута може вказувати на ізоляцію або потребу попросити про підтримку.",
    upright: "Пряме положення", reversed: "Перевернуте положення", love: "У коханні", work: "У роботі", reading: "Як читати карту в розкладі", spreads: "Приклади в розкладах Таро", triplet: "Триплет", celtic: "Кельтський хрест", symbols: "Символи на карті", combinations: "Поєднання з іншими картами", faq: "Поширені запитання", cta: "Розгляньте своє запитання",
    uprightText: "Знайдіть час, щоб зрозуміти, що для вас важливо. Не обов’язково бачити весь шлях одразу: зосередьтеся на найближчому кроці та потрібній для нього інформації.", reversedText: "Пауза може стати віддаленням, якщо намагатися впоратися з усім наодинці. Подумайте, з ким можна поговорити та про яку допомогу попросити.", loveText: "Карта може вказувати на потребу в особистому просторі або паузі у стосунках. Чесно обговоріть, чого зараз потребує кожен із вас.", workText: "Перш ніж брати нову відповідальність, перегляньте пріоритети. Самостійна робота допоможе зосередитися, а погляд колеги збоку — помітити важливе.",
    readingText: "Почніть із запитання та позиції карти. Подумайте, чи доречно тут зробити паузу, усе обміркувати або відновити контакт. Карта пропонує тему для роздумів, а не готовий прогноз.", tripletText: "У Триплеті визначте, чи описує карта обставини, вашу реакцію або наступний крок. Значення залежить від ролі кожної позиції.", celticText: "У Кельтському хресті карта може запропонувати переглянути пріоритети або поглянути на ситуацію з іншого боку. Читайте її разом із картою, що перетинає, та запитанням.",
    symbolsText: "Зверніть увагу на ліхтар, посох і тихий краєвид. Ці деталі підказують запитання: що вже допомагає вам орієнтуватися, на який досвід можна спертися та де бракує ясності.", comboText: "Читайте сусідні карти як частини однієї відповіді. Карта інтуїції може поглибити роздуми, а карта руху — перетворити висновок на конкретний крок. Співвіднесіть поєднання зі своїм запитанням.",
    questions: ["Що означає ця карта Таро?", "Що карта означає у прямому положенні?", "Що означає перевернута карта?", "Як читати карту в коханні та роботі?"], answers: ["Значення залежить від запитання, позиції в розкладі та сусідніх карт. Використовуйте тлумачення як початок роздумів.", "У прямому положенні карта говорить про роздуми, пошук перспективи та обміркований наступний крок.", "У перевернутому положенні вона може вказувати на ізоляцію, сумніви або складність попросити про підтримку.", "Зважайте на ситуацію та позицію карти. У стосунках вона може запропонувати відверту розмову, а в роботі — перегляд пріоритетів."], ctaText: "Оберіть розклад і дослідіть запитання, яке вас хвилює.", button: "Обрати розклад Таро", catalog: "Усі карти Таро", breadcrumb: "Карти Таро", enlarge: "Збільшити зображення карти", close: "Закрити зображення",
  },
} as const;

export function cardPageCopy(locale: Locale) { return copy[locale]; }

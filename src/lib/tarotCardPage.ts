import type { Locale } from "@/lang";
import { tarotGuideCards, type TarotGuideCard } from "@/lib/tarotCards";

const names: Record<string, Record<"en" | "ru" | "uk", string>> = {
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
  return { ...card, name: { ...card.name, ...(names[slug] ?? localizedMinor) } };
}

const minorRanks: Record<string, Record<"en" | "ru" | "uk", string>> = {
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

const minorSuits: Record<string, Record<"en" | "ru" | "uk", string>> = {
  wands: { en: "Wands", ru: "Жезлов", uk: "Жезлів" },
  cups: { en: "Cups", ru: "Кубков", uk: "Кубків" },
  swords: { en: "Swords", ru: "Мечей", uk: "Мечів" },
  pentacles: { en: "Pentacles", ru: "Пентаклей", uk: "Пентаклів" },
};

function minorName(rank: string, suit: string): Record<"en" | "ru" | "uk", string> | undefined {
  const rankName = minorRanks[rank];
  const suitName = minorSuits[suit];
  if (!rankName || !suitName) return undefined;
  return Object.fromEntries((Object.keys(rankName) as Array<keyof typeof rankName>).map((locale) => [locale, `${rankName[locale]} ${suitName[locale]}`])) as Record<"en" | "ru" | "uk", string>;
}

const copy = {
  en: {
    upright: "Upright meaning",
    reversed: "Reversed meaning",
    faq: "Frequently asked questions",
    catalog: "All Tarot cards",
    breadcrumb: "Tarot cards",
    enlarge: "View card image larger",
    close: "Close image"
  },
  ru: {
    upright: "Прямое положение",
    reversed: "Перевёрнутое положение",
    faq: "Частые вопросы",
    catalog: "Все карты Таро",
    breadcrumb: "Карты Таро",
    enlarge: "Увеличить изображение карты",
    close: "Закрыть изображение"
  },
  uk: {
    upright: "Пряме положення",
    reversed: "Перевернуте положення",
    faq: "Поширені запитання",
    catalog: "Усі карти Таро",
    breadcrumb: "Карти Таро",
    enlarge: "Збільшити зображення карти",
    close: "Закрити зображення"
  },
  es: {
    upright: "Al derecho",
    reversed: "Al revés",
    faq: "Preguntas frecuentes",
    catalog: "Todas las cartas del tarot",
    breadcrumb: "Cartas del tarot",
    enlarge: "Ampliar la imagen de la carta",
    close: "Cerrar imagen"
  },
  pl: {
    upright: "Pozycja prosta",
    reversed: "Pozycja odwrócona",
    faq: "Najczęściej zadawane pytania",
    catalog: "Wszystkie karty tarota",
    breadcrumb: "Karty tarota",
    enlarge: "Powiększ ilustrację karty",
    close: "Zamknij ilustrację"
  },
  de: {
    upright: "Aufrechte Bedeutung",
    reversed: "Umgekehrte Bedeutung",
    faq: "Häufige Fragen",
    catalog: "Alle Tarotkarten",
    breadcrumb: "Tarotkarten",
    enlarge: "Kartenbild vergrößern",
    close: "Bild schließen"
  },
  fr: {
    upright: "À l’endroit",
    reversed: "À l’envers",
    faq: "Questions fréquentes",
    catalog: "Toutes les cartes du tarot",
    breadcrumb: "Cartes du tarot",
    enlarge: "Agrandir l’image de la carte",
    close: "Fermer l’image"
  }
};

export function cardPageCopy(locale: Locale) { return copy[locale]; }

import type { Locale } from "@/lang";
import { tarotDeck } from "@/lib/tarotDeck";

export type TarotCardSection = "major" | "wands" | "cups" | "swords" | "pentacles";

export interface TarotGuideCard {
  slug: string;
  image: string;
  name: Record<Locale, string>;
  section: TarotCardSection;
  keywords: string[];
  meanings: Record<Locale, { upright: string; reversed: string }>;
}

const sectionBySlug = (slug: string, index: number): TarotCardSection => {
  if (index < 22) return "major";
  if (slug.endsWith("-of-wands")) return "wands";
  if (slug.endsWith("-of-cups")) return "cups";
  if (slug.endsWith("-of-swords")) return "swords";
  return "pentacles";
};

// Static seed data for the future Sanity card documents. Names and artwork
// reuse the project's deck catalog so card routes stay aligned with the deck.
const majorMeanings: Record<string, Record<Locale, [string, string]>> = {
  "the-fool": { en: ["new beginnings · freedom", "recklessness · hesitation"], ru: ["новый путь · свобода", "безрассудство · сомнения"], uk: ["новий шлях · свобода", "нерозважливість · сумніви"] },
  "the-magician": { en: ["skill · initiative", "untapped talent · manipulation"], ru: ["мастерство · инициатива", "неиспользованный талант · манипуляции"], uk: ["майстерність · ініціатива", "нерозкритий талант · маніпуляції"] },
  "the-high-priestess": { en: ["intuition · inner wisdom", "secrets · disconnection"], ru: ["интуиция · мудрость", "тайны · оторванность"], uk: ["інтуїція · мудрість", "таємниці · відстороненість"] },
  "the-empress": { en: ["abundance · nurture", "dependence · creative block"], ru: ["изобилие · забота", "зависимость · творческий застой"], uk: ["достаток · турбота", "залежність · творчий застій"] },
  "the-emperor": { en: ["structure · authority", "rigidity · control"], ru: ["порядок · авторитет", "жёсткость · контроль"], uk: ["порядок · авторитет", "жорсткість · контроль"] },
  "the-hierophant": { en: ["tradition · guidance", "questioning beliefs · restriction"], ru: ["традиции · наставничество", "сомнения в правилах · ограничения"], uk: ["традиції · наставництво", "сумнів у правилах · обмеження"] },
  "the-lovers": { en: ["partnership · alignment", "disharmony · indecision"], ru: ["партнёрство · согласие", "разлад · нерешительность"], uk: ["партнерство · злагода", "розлад · нерішучість"] },
  "the-chariot": { en: ["willpower · progress", "loss of direction · force"], ru: ["воля · движение вперёд", "потеря курса · давление"], uk: ["воля · рух уперед", "втрата напрямку · тиск"] },
  strength: { en: ["courage · compassion", "self-doubt · impatience"], ru: ["смелость · сострадание", "неуверенность · нетерпение"], uk: ["сміливість · співчуття", "невпевненість · нетерпіння"] },
  "the-hermit": { en: ["reflection · solitude", "isolation · withdrawal"], ru: ["размышление · уединение", "изоляция · замкнутость"], uk: ["роздуми · усамітнення", "ізоляція · замкнутість"] },
  "wheel-of-fortune": { en: ["turning point · cycles", "setback · resistance to change"], ru: ["поворот · циклы", "задержка · сопротивление переменам"], uk: ["поворот · цикли", "затримка · опір змінам"] },
  justice: { en: ["truth · accountability", "unfairness · avoidance"], ru: ["правда · ответственность", "несправедливость · уклонение"], uk: ["правда · відповідальність", "несправедливість · уникання"] },
  "the-hanged-man": { en: ["pause · new perspective", "stagnation · needless sacrifice"], ru: ["пауза · новый взгляд", "застой · напрасная жертва"], uk: ["пауза · новий погляд", "застій · марна жертва"] },
  death: { en: ["ending · transformation", "resistance · delayed change"], ru: ["завершение · перемены", "сопротивление · отложенные перемены"], uk: ["завершення · зміни", "опір · відкладені зміни"] },
  temperance: { en: ["balance · patience", "excess · imbalance"], ru: ["равновесие · терпение", "излишества · дисбаланс"], uk: ["рівновага · терпіння", "надмірність · дисбаланс"] },
  "the-devil": { en: ["attachment · temptation", "release · reclaiming power"], ru: ["зависимость · искушение", "освобождение · возвращение силы"], uk: ["залежність · спокуса", "звільнення · повернення сили"] },
  "the-tower": { en: ["upheaval · revelation", "avoided change · fear"], ru: ["переворот · прозрение", "избегание перемен · страх"], uk: ["потрясіння · прозріння", "уникання змін · страх"] },
  "the-star": { en: ["hope · renewal", "discouragement · disconnection"], ru: ["надежда · обновление", "уныние · потеря связи"], uk: ["надія · оновлення", "зневіра · втрата зв'язку"] },
  "the-moon": { en: ["intuition · uncertainty", "clarity · easing fear"], ru: ["интуиция · неопределённость", "ясность · ослабление страха"], uk: ["інтуїція · невизначеність", "ясність · подолання страху"] },
  "the-sun": { en: ["joy · confidence", "temporary delay · optimism"], ru: ["радость · уверенность", "временная задержка · оптимизм"], uk: ["радість · впевненість", "тимчасова затримка · оптимізм"] },
  judgement: { en: ["awakening · reckoning", "self-doubt · avoiding a call"], ru: ["пробуждение · переоценка", "сомнения · отказ от перемен"], uk: ["пробудження · переоцінка", "сумніви · відмова від змін"] },
  "the-world": { en: ["completion · fulfilment", "unfinished business · delay"], ru: ["завершение · целостность", "незавершённость · задержка"], uk: ["завершення · цілісність", "незавершеність · затримка"] },
};

const rankMeanings: Record<string, Record<Locale, [string, string]>> = {
  ace: { en: ["new beginning · opportunity", "missed chance · delay"], ru: ["новое начало · шанс", "упущенная возможность · задержка"], uk: ["новий початок · шанс", "втрачена нагода · затримка"] },
  two: { en: ["choice · balance", "indecision · imbalance"], ru: ["выбор · равновесие", "нерешительность · дисбаланс"], uk: ["вибір · рівновага", "нерішучість · дисбаланс"] },
  three: { en: ["growth · collaboration", "delays · lack of support"], ru: ["рост · сотрудничество", "задержки · нехватка поддержки"], uk: ["зростання · співпраця", "затримки · брак підтримки"] },
  four: { en: ["stability · celebration", "restlessness · isolation"], ru: ["стабильность · праздник", "беспокойство · изоляция"], uk: ["стабільність · свято", "неспокій · ізоляція"] },
  five: { en: ["conflict · challenge", "recovery · making amends"], ru: ["конфликт · испытание", "восстановление · примирение"], uk: ["конфлікт · випробування", "відновлення · примирення"] },
  six: { en: ["progress · generosity", "setback · one-sided giving"], ru: ["прогресс · щедрость", "откат · неравный обмен"], uk: ["поступ · щедрість", "відкат · нерівний обмін"] },
  seven: { en: ["assessment · perseverance", "doubt · giving up"], ru: ["оценка · упорство", "сомнения · отказ от цели"], uk: ["оцінка · наполегливість", "сумніви · відмова від мети"] },
  eight: { en: ["movement · mastery", "frustration · scattered effort"], ru: ["движение · мастерство", "разочарование · распыление сил"], uk: ["рух · майстерність", "розчарування · розпорошення сил"] },
  nine: { en: ["resilience · satisfaction", "worry · overwork"], ru: ["стойкость · удовлетворение", "тревога · переутомление"], uk: ["стійкість · задоволення", "тривога · перевтома"] },
  ten: { en: ["completion · responsibility", "release · unfinished cycle"], ru: ["завершение · ответственность", "освобождение · незакрытый цикл"], uk: ["завершення · відповідальність", "звільнення · незавершений цикл"] },
  page: { en: ["curiosity · message", "immaturity · missed news"], ru: ["любознательность · новость", "незрелость · упущенная весть"], uk: ["допитливість · новина", "незрілість · пропущена звістка"] },
  knight: { en: ["pursuit · momentum", "haste · lack of follow-through"], ru: ["стремление · импульс", "поспешность · непостоянство"], uk: ["прагнення · імпульс", "поспіх · непослідовність"] },
  queen: { en: ["confidence · generosity", "insecurity · jealousy"], ru: ["уверенность · щедрость", "неуверенность · ревность"], uk: ["впевненість · щедрість", "невпевненість · ревнощі"] },
  king: { en: ["leadership · discipline", "domination · poor judgment"], ru: ["лидерство · дисциплина", "давление · неверное решение"], uk: ["лідерство · дисципліна", "тиск · хибне рішення"] },
};

const suitTerms: Record<Exclude<TarotCardSection, "major">, Record<Locale, [string, string]>> = {
  wands: { en: ["creativity · action", "burnout · blocked drive"], ru: ["творчество · действие", "выгорание · застой"], uk: ["творчість · дія", "вигорання · застій"] },
  cups: { en: ["emotions · connection", "emotional distance · overwhelm"], ru: ["чувства · близость", "отстранённость · перегрузка"], uk: ["почуття · близькість", "відстороненість · перевантаження"] },
  swords: { en: ["thought · communication", "confusion · harsh words"], ru: ["мысли · общение", "путаница · резкие слова"], uk: ["думки · спілкування", "плутанина · різкі слова"] },
  pentacles: { en: ["work · security", "instability · poor planning"], ru: ["работа · достаток", "нестабильность · плохой план"], uk: ["праця · достаток", "нестабільність · брак плану"] },
};

const suitKeywords: Record<TarotCardSection, Record<Locale, string[]>> = {
  major: { en: ["archetype", "life change", "turning point"], ru: ["архетип", "жизненные перемены", "поворотный момент"], uk: ["архетип", "життєві зміни", "поворотний момент"] },
  wands: { en: ["energy", "action", "initiative", "creativity", "inspiration"], ru: ["энергия", "действие", "инициатива", "творчество", "вдохновение"], uk: ["енергія", "дія", "ініціатива", "творчість", "натхнення"] },
  cups: { en: ["feelings", "emotions", "relationships", "intuition", "love"], ru: ["чувства", "эмоции", "отношения", "интуиция", "любовь"], uk: ["почуття", "емоції", "стосунки", "інтуїція", "кохання"] },
  swords: { en: ["thought", "decisions", "communication", "truth", "challenge"], ru: ["мысли", "решения", "общение", "правда", "трудности"], uk: ["думки", "рішення", "спілкування", "правда", "труднощі"] },
  pentacles: { en: ["work", "money", "resources", "security", "stability"], ru: ["работа", "деньги", "ресурсы", "безопасность", "устойчивость"], uk: ["праця", "гроші", "ресурси", "безпека", "стабільність"] },
};

function getMeanings(slug: string, index: number): Record<Locale, { upright: string; reversed: string }> {
  let terms = majorMeanings[slug];
  if (!terms) {
    const rank = slug.split("-of-")[0];
    const section = sectionBySlug(slug, index) as Exclude<TarotCardSection, "major">;
    const rankTerms = rankMeanings[rank] ?? rankMeanings.ace;
    const suit = suitTerms[section];
    terms = Object.fromEntries((Object.keys(suit) as Locale[]).map((locale) => [locale, [
      `${rankTerms[locale][0]} · ${suit[locale][0]}`,
      `${rankTerms[locale][1]} · ${suit[locale][1]}`,
    ]])) as Record<Locale, [string, string]>;
  }
  return Object.fromEntries((Object.keys(terms) as Locale[]).map((locale) => [locale, { upright: terms[locale][0], reversed: terms[locale][1] }])) as Record<Locale, { upright: string; reversed: string }>;
}

export const tarotGuideCards: TarotGuideCard[] = tarotDeck.map((card, index) => ({
  ...card,
  section: sectionBySlug(card.slug, index),
  keywords: [card.slug.replaceAll("-", " "), card.name.en, ...suitKeywords[sectionBySlug(card.slug, index)].en, ...suitKeywords[sectionBySlug(card.slug, index)].ru, ...suitKeywords[sectionBySlug(card.slug, index)].uk],
  meanings: getMeanings(card.slug, index),
}));

export const tarotCardSections: TarotCardSection[] = ["major", "wands", "cups", "swords", "pentacles"];

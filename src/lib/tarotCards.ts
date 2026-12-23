import type { Locale } from "@/lang";
import { tarotDeck } from "@/lib/tarotDeck";

export type TarotCardSection = "major" | "wands" | "cups" | "swords" | "pentacles";

export const isLocalTarotCardImage = (src: string) =>
  src.startsWith("/images/cards/deck/");

export interface TarotGuideCard {
  slug: string;
  image: string;
  alt?: string;
  hasPage?: boolean;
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
  "the-fool": {
    en: ["new beginnings, freedom", "recklessness, hesitation"],
    ru: ["новый путь, свобода", "безрассудство, сомнения"],
    uk: ["новий шлях, свобода", "нерозважливість, сумніви"],
    es: ["nuevos comienzos, libertad", "imprudencia, dudas"],
    pl: ["nowy początek, wolność", "lekkomyślność, wahanie"],
    de: ["Neuanfang, Freiheit", "Leichtsinn, Zögern"],
    fr: ["nouveau départ, liberté", "imprudence, hésitation"],
  },
  "the-magician": {
    en: ["skill, initiative", "untapped talent, manipulation"],
    ru: ["мастерство, инициатива", "неиспользованный талант, манипуляции"],
    uk: ["майстерність, ініціатива", "нерозкритий талант, маніпуляції"],
    es: ["habilidad, iniciativa", "talento desaprovechado, manipulación"],
    pl: ["umiejętności, inicjatywa", "niewykorzystany talent, manipulacja"],
    de: ["Geschick, Initiative", "ungenutztes Talent, Manipulation"],
    fr: ["habileté, initiative", "talent inexploité, manipulation"],
  },
  "the-high-priestess": {
    en: ["intuition, inner wisdom", "secrets, disconnection"],
    ru: ["интуиция, мудрость", "тайны, оторванность"],
    uk: ["інтуїція, мудрість", "таємниці, відстороненість"],
    es: ["intuición, sabiduría interior", "secretos, desconexión"],
    pl: ["intuicja, wewnętrzna mądrość", "tajemnice, utrata kontaktu"],
    de: ["Intuition, innere Weisheit", "Geheimnisse, Entfremdung"],
    fr: ["intuition, sagesse intérieure", "secrets, déconnexion"],
  },
  "the-empress": {
    en: ["abundance, nurture", "dependence, creative block"],
    ru: ["изобилие, забота", "зависимость, творческий застой"],
    uk: ["достаток, турбота", "залежність, творчий застій"],
    es: ["abundancia, cuidado", "dependencia, bloqueo creativo"],
    pl: ["obfitość, troska", "zależność, blokada twórcza"],
    de: ["Fülle, Fürsorge", "Abhängigkeit, kreative Blockade"],
    fr: ["abondance, bienveillance", "dépendance, blocage créatif"],
  },
  "the-emperor": {
    en: ["structure, authority", "rigidity, control"],
    ru: ["порядок, авторитет", "жёсткость, контроль"],
    uk: ["порядок, авторитет", "жорсткість, контроль"],
    es: ["orden, autoridad", "rigidez, control"],
    pl: ["porządek, autorytet", "sztywność, kontrola"],
    de: ["Ordnung, Autorität", "Starrheit, Kontrolle"],
    fr: ["structure, autorité", "rigidité, contrôle"],
  },
  "the-hierophant": {
    en: ["tradition, guidance", "questioning beliefs, restriction"],
    ru: ["традиции, наставничество", "сомнения в правилах, ограничения"],
    uk: ["традиції, наставництво", "сумнів у правилах, обмеження"],
    es: ["tradición, orientación", "dudas sobre las creencias, restricciones"],
    pl: ["tradycja, wskazówki", "kwestionowanie przekonań, ograniczenia"],
    de: ["Tradition, Orientierung", "Glaubenssätze hinterfragen, Einschränkung"],
    fr: ["tradition, accompagnement", "remise en question, contraintes"],
  },
  "the-lovers": {
    en: ["partnership, alignment", "disharmony, indecision"],
    ru: ["партнёрство, согласие", "разлад, нерешительность"],
    uk: ["партнерство, злагода", "розлад, нерішучість"],
    es: ["unión, afinidad", "discordia, indecisión"],
    pl: ["partnerstwo, zgodność", "niezgoda, niezdecydowanie"],
    de: ["Partnerschaft, Einklang", "Zwietracht, Unentschlossenheit"],
    fr: ["partenariat, harmonie", "désaccord, indécision"],
  },
  "the-chariot": {
    en: ["willpower, progress", "loss of direction, force"],
    ru: ["воля, движение вперёд", "потеря курса, давление"],
    uk: ["воля, рух уперед", "втрата напрямку, тиск"],
    es: ["voluntad, avance", "desorientación, presión"],
    pl: ["siła woli, postęp", "utrata kierunku, presja"],
    de: ["Willenskraft, Fortschritt", "Orientierungslosigkeit, Zwang"],
    fr: ["volonté, progrès", "perte de direction, pression"],
  },
  strength: {
    en: ["courage, compassion", "self-doubt, impatience"],
    ru: ["смелость, сострадание", "неуверенность, нетерпение"],
    uk: ["сміливість, співчуття", "невпевненість, нетерпіння"],
    es: ["valentía, compasión", "inseguridad, impaciencia"],
    pl: ["odwaga, współczucie", "brak wiary w siebie, niecierpliwość"],
    de: ["Mut, Mitgefühl", "Selbstzweifel, Ungeduld"],
    fr: ["courage, compassion", "doute de soi, impatience"],
  },
  "the-hermit": {
    en: ["reflection, solitude", "isolation, withdrawal"],
    ru: ["размышление, уединение", "изоляция, замкнутость"],
    uk: ["роздуми, усамітнення", "ізоляція, замкнутість"],
    es: ["reflexión, soledad", "aislamiento, retraimiento"],
    pl: ["refleksja, samotność", "izolacja, wycofanie"],
    de: ["Besinnung, Alleinsein", "Isolation, Rückzug"],
    fr: ["réflexion, solitude", "isolement, repli"],
  },
  "wheel-of-fortune": {
    en: ["turning point, cycles", "setback, resistance to change"],
    ru: ["поворот, циклы", "задержка, сопротивление переменам"],
    uk: ["поворот, цикли", "затримка, опір змінам"],
    es: ["punto de inflexión, ciclos", "revés, resistencia al cambio"],
    pl: ["punkt zwrotny, cykle", "niepowodzenie, opór przed zmianą"],
    de: ["Wendepunkt, Zyklen", "Rückschlag, Widerstand gegen Veränderung"],
    fr: ["tournant, cycles", "revers, résistance au changement"],
  },
  justice: {
    en: ["truth, accountability", "unfairness, avoidance"],
    ru: ["правда, ответственность", "несправедливость, уклонение"],
    uk: ["правда, відповідальність", "несправедливість, уникання"],
    es: ["verdad, responsabilidad", "injusticia, evasión"],
    pl: ["prawda, odpowiedzialność", "niesprawiedliwość, unikanie odpowiedzialności"],
    de: ["Wahrheit, Verantwortung", "Ungerechtigkeit, Ausweichen"],
    fr: ["vérité, responsabilité", "injustice, évitement"],
  },
  "the-hanged-man": {
    en: ["pause, new perspective", "stagnation, needless sacrifice"],
    ru: ["пауза, новый взгляд", "застой, напрасная жертва"],
    uk: ["пауза, новий погляд", "застій, марна жертва"],
    es: ["pausa, nueva perspectiva", "estancamiento, sacrificio innecesario"],
    pl: ["pauza, nowa perspektywa", "zastój, niepotrzebne poświęcenie"],
    de: ["Pause, neuer Blickwinkel", "Stillstand, unnötiges Opfer"],
    fr: ["pause, nouveau regard", "stagnation, sacrifice inutile"],
  },
  death: {
    en: ["ending, transformation", "resistance, delayed change"],
    ru: ["завершение, перемены", "сопротивление, отложенные перемены"],
    uk: ["завершення, зміни", "опір, відкладені зміни"],
    es: ["final, transformación", "resistencia, cambio aplazado"],
    pl: ["koniec, przemiana", "opór, odkładanie zmiany"],
    de: ["Abschluss, Wandel", "Widerstand, aufgeschobener Wandel"],
    fr: ["fin, transformation", "résistance, changement repoussé"],
  },
  temperance: {
    en: ["balance, patience", "excess, imbalance"],
    ru: ["равновесие, терпение", "излишества, дисбаланс"],
    uk: ["рівновага, терпіння", "надмірність, дисбаланс"],
    es: ["equilibrio, paciencia", "exceso, desequilibrio"],
    pl: ["równowaga, cierpliwość", "nadmiar, zaburzona równowaga"],
    de: ["Ausgleich, Geduld", "Übermaß, Ungleichgewicht"],
    fr: ["équilibre, patience", "excès, déséquilibre"],
  },
  "the-devil": {
    en: ["attachment, temptation", "release, reclaiming power"],
    ru: ["зависимость, искушение", "освобождение, возвращение силы"],
    uk: ["залежність, спокуса", "звільнення, повернення сили"],
    es: ["apego, tentación", "liberación, recuperación del poder propio"],
    pl: ["przywiązanie, pokusa", "wyzwolenie, odzyskanie sprawczości"],
    de: ["Abhängigkeit, Versuchung", "Befreiung, Selbstbestimmung"],
    fr: ["attachement, tentation", "libération, reprise en main"],
  },
  "the-tower": {
    en: ["upheaval, revelation", "avoided change, fear"],
    ru: ["переворот, прозрение", "избегание перемен, страх"],
    uk: ["потрясіння, прозріння", "уникання змін, страх"],
    es: ["sacudida, revelación", "resistencia al cambio, miedo"],
    pl: ["wstrząs, odkrycie", "unikanie zmian, lęk"],
    de: ["Umbruch, Erkenntnis", "vermiedene Veränderung, Angst"],
    fr: ["bouleversement, révélation", "changement évité, peur"],
  },
  "the-star": {
    en: ["hope, renewal", "discouragement, disconnection"],
    ru: ["надежда, обновление", "уныние, потеря связи"],
    uk: ["надія, оновлення", "зневіра, втрата зв'язку"],
    es: ["esperanza, renovación", "desánimo, desconexión"],
    pl: ["nadzieja, odnowa", "zniechęcenie, utrata więzi"],
    de: ["Hoffnung, Erneuerung", "Entmutigung, Entfremdung"],
    fr: ["espoir, renouveau", "découragement, déconnexion"],
  },
  "the-moon": {
    en: ["intuition, uncertainty", "clarity, easing fear"],
    ru: ["интуиция, неопределённость", "ясность, ослабление страха"],
    uk: ["інтуїція, невизначеність", "ясність, подолання страху"],
    es: ["intuición, incertidumbre", "claridad, alivio del miedo"],
    pl: ["intuicja, niepewność", "jasność, oswajanie lęku"],
    de: ["Intuition, Ungewissheit", "Klarheit, nachlassende Angst"],
    fr: ["intuition, incertitude", "clarté, apaisement de la peur"],
  },
  "the-sun": {
    en: ["joy, confidence", "temporary delay, optimism"],
    ru: ["радость, уверенность", "временная задержка, оптимизм"],
    uk: ["радість, впевненість", "тимчасова затримка, оптимізм"],
    es: ["alegría, confianza", "retraso temporal, optimismo"],
    pl: ["radość, pewność siebie", "chwilowe opóźnienie, optymizm"],
    de: ["Freude, Zuversicht", "vorübergehende Verzögerung, Optimismus"],
    fr: ["joie, confiance", "retard temporaire, optimisme"],
  },
  judgement: {
    en: ["awakening, reckoning", "self-doubt, avoiding a call"],
    ru: ["пробуждение, переоценка", "сомнения, отказ от перемен"],
    uk: ["пробудження, переоцінка", "сумніви, відмова від змін"],
    es: ["despertar, balance", "dudas, rechazo de una llamada"],
    pl: ["przebudzenie, rozliczenie", "zwątpienie, odrzucanie wezwania"],
    de: ["Erwachen, Bilanz", "Selbstzweifel, einen Ruf überhören"],
    fr: ["éveil, bilan", "doute de soi, refus de répondre à un appel"],
  },
  "the-world": {
    en: ["completion, fulfilment", "unfinished business, delay"],
    ru: ["завершение, целостность", "незавершённость, задержка"],
    uk: ["завершення, цілісність", "незавершеність, затримка"],
    es: ["culminación, plenitud", "asunto pendiente, demora"],
    pl: ["dopełnienie, spełnienie", "niedokończona sprawa, zwłoka"],
    de: ["Vollendung, Erfüllung", "offene Angelegenheiten, Verzögerung"],
    fr: ["achèvement, accomplissement", "affaire inachevée, retard"],
  },
};

const rankMeanings: Record<string, Record<Locale, [string, string]>> = {
  ace: {
    en: ["new beginning, opportunity", "missed chance, delay"],
    ru: ["новое начало, шанс", "упущенная возможность, задержка"],
    uk: ["новий початок, шанс", "втрачена нагода, затримка"],
    es: ["nuevo comienzo, oportunidad", "oportunidad perdida, demora"],
    pl: ["nowy początek, szansa", "stracona szansa, opóźnienie"],
    de: ["Neuanfang, Gelegenheit", "verpasste Chance, Verzögerung"],
    fr: ["nouveau départ, occasion", "occasion manquée, retard"],
  },
  two: {
    en: ["choice, balance", "indecision, imbalance"],
    ru: ["выбор, равновесие", "нерешительность, дисбаланс"],
    uk: ["вибір, рівновага", "нерішучість, дисбаланс"],
    es: ["elección, equilibrio", "indecisión, desequilibrio"],
    pl: ["wybór, równowaga", "niezdecydowanie, zachwiana równowaga"],
    de: ["Wahl, Gleichgewicht", "Unentschlossenheit, Ungleichgewicht"],
    fr: ["choix, équilibre", "indécision, déséquilibre"],
  },
  three: {
    en: ["growth, collaboration", "delays, lack of support"],
    ru: ["рост, сотрудничество", "задержки, нехватка поддержки"],
    uk: ["зростання, співпраця", "затримки, брак підтримки"],
    es: ["crecimiento, colaboración", "demoras, falta de apoyo"],
    pl: ["rozwój, współpraca", "opóźnienia, brak wsparcia"],
    de: ["Wachstum, Zusammenarbeit", "Verzögerungen, fehlende Unterstützung"],
    fr: ["croissance, collaboration", "retards, manque de soutien"],
  },
  four: {
    en: ["stability, celebration", "restlessness, isolation"],
    ru: ["стабильность, праздник", "беспокойство, изоляция"],
    uk: ["стабільність, свято", "неспокій, ізоляція"],
    es: ["estabilidad, celebración", "inquietud, aislamiento"],
    pl: ["stabilność, świętowanie", "niepokój, izolacja"],
    de: ["Stabilität, Feiern", "Unruhe, Isolation"],
    fr: ["stabilité, célébration", "agitation, isolement"],
  },
  five: {
    en: ["conflict, challenge", "recovery, making amends"],
    ru: ["конфликт, испытание", "восстановление, примирение"],
    uk: ["конфлікт, випробування", "відновлення, примирення"],
    es: ["conflicto, desafío", "recuperación, reconciliación"],
    pl: ["konflikt, wyzwanie", "odbudowa, pojednanie"],
    de: ["Konflikt, Herausforderung", "Erholung, Wiedergutmachung"],
    fr: ["conflit, défi", "rétablissement, réconciliation"],
  },
  six: {
    en: ["progress, generosity", "setback, one-sided giving"],
    ru: ["прогресс, щедрость", "откат, неравный обмен"],
    uk: ["поступ, щедрість", "відкат, нерівний обмін"],
    es: ["avance, generosidad", "revés, entrega desigual"],
    pl: ["postęp, hojność", "niepowodzenie, jednostronne dawanie"],
    de: ["Fortschritt, Großzügigkeit", "Rückschlag, einseitiges Geben"],
    fr: ["progrès, générosité", "revers, don à sens unique"],
  },
  seven: {
    en: ["assessment, perseverance", "doubt, giving up"],
    ru: ["оценка, упорство", "сомнения, отказ от цели"],
    uk: ["оцінка, наполегливість", "сумніви, відмова від мети"],
    es: ["evaluación, perseverancia", "dudas, rendición"],
    pl: ["ocena, wytrwałość", "zwątpienie, rezygnacja"],
    de: ["Bilanz, Ausdauer", "Zweifel, Aufgeben"],
    fr: ["évaluation, persévérance", "doute, abandon"],
  },
  eight: {
    en: ["movement, mastery", "frustration, scattered effort"],
    ru: ["движение, мастерство", "разочарование, распыление сил"],
    uk: ["рух, майстерність", "розчарування, розпорошення сил"],
    es: ["movimiento, dominio", "frustración, dispersión"],
    pl: ["ruch, mistrzostwo", "frustracja, rozproszenie wysiłku"],
    de: ["Bewegung, Können", "Frustration, verzettelte Anstrengung"],
    fr: ["mouvement, maîtrise", "frustration, dispersion"],
  },
  nine: {
    en: ["resilience, satisfaction", "worry, overwork"],
    ru: ["стойкость, удовлетворение", "тревога, переутомление"],
    uk: ["стійкість, задоволення", "тривога, перевтома"],
    es: ["resiliencia, satisfacción", "preocupación, agotamiento"],
    pl: ["odporność, satysfakcja", "niepokój, przepracowanie"],
    de: ["Widerstandskraft, Zufriedenheit", "Sorge, Überlastung"],
    fr: ["résilience, satisfaction", "inquiétude, surmenage"],
  },
  ten: {
    en: ["completion, responsibility", "release, unfinished cycle"],
    ru: ["завершение, ответственность", "освобождение, незакрытый цикл"],
    uk: ["завершення, відповідальність", "звільнення, незавершений цикл"],
    es: ["culminación, responsabilidad", "liberación, ciclo sin cerrar"],
    pl: ["dopełnienie, odpowiedzialność", "uwolnienie, niedomknięty cykl"],
    de: ["Abschluss, Verantwortung", "Loslassen, offener Kreislauf"],
    fr: ["achèvement, responsabilité", "lâcher-prise, cycle inachevé"],
  },
  page: {
    en: ["curiosity, message", "immaturity, missed news"],
    ru: ["любознательность, новость", "незрелость, упущенная весть"],
    uk: ["допитливість, новина", "незрілість, пропущена звістка"],
    es: ["curiosidad, mensaje", "inmadurez, noticia perdida"],
    pl: ["ciekawość, wiadomość", "niedojrzałość, przegapiona wiadomość"],
    de: ["Neugier, Nachricht", "Unreife, verpasste Nachricht"],
    fr: ["curiosité, message", "immaturité, nouvelle manquée"],
  },
  knight: {
    en: ["pursuit, momentum", "haste, lack of follow-through"],
    ru: ["стремление, импульс", "поспешность, непостоянство"],
    uk: ["прагнення, імпульс", "поспіх, непослідовність"],
    es: ["búsqueda, impulso", "precipitación, falta de constancia"],
    pl: ["dążenie, rozmach", "pośpiech, brak konsekwencji"],
    de: ["Streben, Schwung", "Hast, mangelndes Durchhaltevermögen"],
    fr: ["quête, élan", "précipitation, manque de constance"],
  },
  queen: {
    en: ["confidence, generosity", "insecurity, jealousy"],
    ru: ["уверенность, щедрость", "неуверенность, ревность"],
    uk: ["впевненість, щедрість", "невпевненість, ревнощі"],
    es: ["confianza, generosidad", "inseguridad, celos"],
    pl: ["pewność siebie, hojność", "niepewność, zazdrość"],
    de: ["Selbstvertrauen, Großzügigkeit", "Unsicherheit, Eifersucht"],
    fr: ["assurance, générosité", "insécurité, jalousie"],
  },
  king: {
    en: ["leadership, discipline", "domination, poor judgment"],
    ru: ["лидерство, дисциплина", "давление, неверное решение"],
    uk: ["лідерство, дисципліна", "тиск, хибне рішення"],
    es: ["liderazgo, disciplina", "dominación, mal criterio"],
    pl: ["przywództwo, dyscyplina", "dominacja, błędna ocena"],
    de: ["Führung, Disziplin", "Dominanz, schlechtes Urteilsvermögen"],
    fr: ["direction, discipline", "domination, manque de discernement"],
  },
};

const suitTerms: Record<Exclude<TarotCardSection, "major">, Record<Locale, [string, string]>> = {
  wands: {
    en: ["creativity, action", "burnout, blocked drive"],
    ru: ["творчество, действие", "выгорание, застой"],
    uk: ["творчість, дія", "вигорання, застій"],
    es: ["creatividad, acción", "agotamiento, bloqueo"],
    pl: ["kreatywność, działanie", "wypalenie, brak napędu"],
    de: ["Kreativität, Tatkraft", "Ausgebranntsein, blockierter Antrieb"],
    fr: ["créativité, action", "épuisement, élan bloqué"],
  },
  cups: {
    en: ["emotions, connection", "emotional distance, overwhelm"],
    ru: ["чувства, близость", "отстранённость, перегрузка"],
    uk: ["почуття, близькість", "відстороненість, перевантаження"],
    es: ["emociones, conexión", "distancia emocional, desborde"],
    pl: ["emocje, więź", "dystans emocjonalny, przytłoczenie"],
    de: ["Gefühle, Verbindung", "emotionale Distanz, Überforderung"],
    fr: ["émotions, lien", "distance affective, débordement"],
  },
  swords: {
    en: ["thought, communication", "confusion, harsh words"],
    ru: ["мысли, общение", "путаница, резкие слова"],
    uk: ["думки, спілкування", "плутанина, різкі слова"],
    es: ["pensamiento, comunicación", "confusión, palabras duras"],
    pl: ["myślenie, komunikacja", "dezorientacja, ostre słowa"],
    de: ["Denken, Kommunikation", "Verwirrung, scharfe Worte"],
    fr: ["pensée, communication", "confusion, paroles dures"],
  },
  pentacles: {
    en: ["work, security", "instability, poor planning"],
    ru: ["работа, достаток", "нестабильность, плохой план"],
    uk: ["праця, достаток", "нестабільність, брак плану"],
    es: ["trabajo, seguridad", "inestabilidad, mala planificación"],
    pl: ["praca, bezpieczeństwo", "niestabilność, brak planu"],
    de: ["Arbeit, Sicherheit", "Instabilität, schlechte Planung"],
    fr: ["travail, sécurité", "instabilité, mauvaise planification"],
  },
};

const suitKeywords: Record<TarotCardSection, Record<Locale, string[]>> = {
  major: {
    en: ["archetype", "life change", "turning point"],
    ru: ["архетип", "жизненные перемены", "поворотный момент"],
    uk: ["архетип", "життєві зміни", "поворотний момент"],
    es: ["arquetipo", "cambio vital", "giro"],
    pl: ["archetyp", "życiowa zmiana", "punkt zwrotny"],
    de: ["Archetyp", "Lebenswandel", "Wendepunkt"],
    fr: ["archétype", "changement de vie", "tournant"],
  },
  wands: {
    en: ["energy", "action", "initiative", "creativity", "inspiration"],
    ru: ["энергия", "действие", "инициатива", "творчество", "вдохновение"],
    uk: ["енергія", "дія", "ініціатива", "творчість", "натхнення"],
    es: ["energía", "acción", "iniciativa", "creatividad", "inspiración"],
    pl: ["energia", "działanie", "inicjatywa", "kreatywność", "inspiracja"],
    de: ["Energie", "Tatkraft", "Initiative", "Kreativität", "Inspiration"],
    fr: ["énergie", "action", "initiative", "créativité", "inspiration"],
  },
  cups: {
    en: ["feelings", "emotions", "relationships", "intuition", "love"],
    ru: ["чувства", "эмоции", "отношения", "интуиция", "любовь"],
    uk: ["почуття", "емоції", "стосунки", "інтуїція", "кохання"],
    es: ["sentimientos", "emociones", "relaciones", "intuición", "amor"],
    pl: ["uczucia", "emocje", "relacje", "intuicja", "miłość"],
    de: ["Gefühle", "Emotionen", "Beziehungen", "Intuition", "Liebe"],
    fr: ["sentiments", "émotions", "relations", "intuition", "amour"],
  },
  swords: {
    en: ["thought", "decisions", "communication", "truth", "challenge"],
    ru: ["мысли", "решения", "общение", "правда", "трудности"],
    uk: ["думки", "рішення", "спілкування", "правда", "труднощі"],
    es: ["pensamiento", "decisiones", "comunicación", "verdad", "desafío"],
    pl: ["myślenie", "decyzje", "komunikacja", "prawda", "wyzwanie"],
    de: ["Denken", "Entscheidungen", "Kommunikation", "Wahrheit", "Herausforderung"],
    fr: ["pensée", "décisions", "communication", "vérité", "défi"],
  },
  pentacles: {
    en: ["work", "money", "resources", "security", "stability"],
    ru: ["работа", "деньги", "ресурсы", "безопасность", "устойчивость"],
    uk: ["праця", "гроші", "ресурси", "безпека", "стабільність"],
    es: ["trabajo", "dinero", "recursos", "seguridad", "estabilidad"],
    pl: ["praca", "pieniądze", "zasoby", "bezpieczeństwo", "stabilność"],
    de: ["Arbeit", "Geld", "Ressourcen", "Sicherheit", "Stabilität"],
    fr: ["travail", "argent", "ressources", "sécurité", "stabilité"],
  },
};

function getMeanings(slug: string, index: number): Record<Locale, { upright: string; reversed: string }> {
  let terms = majorMeanings[slug];
  if (!terms) {
    const rank = slug.split("-of-")[0];
    const section = sectionBySlug(slug, index) as Exclude<TarotCardSection, "major">;
    const rankTerms = rankMeanings[rank] ?? rankMeanings.ace;
    const suit = suitTerms[section];
    terms = Object.fromEntries((Object.keys(suit) as Locale[]).map((locale) => [locale, [
      `${rankTerms[locale][0]}, ${suit[locale][0]}`,
      `${rankTerms[locale][1]}, ${suit[locale][1]}`,
    ]])) as Record<Locale, [string, string]>;
  }
  return Object.fromEntries((Object.keys(terms) as Locale[]).map((locale) => [locale, { upright: terms[locale][0], reversed: terms[locale][1] }])) as Record<Locale, { upright: string; reversed: string }>;
}

export const tarotGuideCards: TarotGuideCard[] = tarotDeck.map((card, index) => ({
  ...card,
  section: sectionBySlug(card.slug, index),
  keywords: [card.slug.replaceAll("-", " "), ...Object.values(card.name), ...Object.values(suitKeywords[sectionBySlug(card.slug, index)]).flat()],
  meanings: getMeanings(card.slug, index),
}));

export const tarotCardSections: TarotCardSection[] = ["major", "wands", "cups", "swords", "pentacles"];

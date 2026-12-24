import {readFileSync, writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const language = process.argv[2]
const start = Number(process.argv[3] ?? 0)
const limit = Number(process.argv[4] ?? 3)
const outputPath = process.argv[5]
const deckInfoOnly = language === 'deck-en' || language === 'deck-ua'
const locale = language === 'deck-en' ? 'en' : language === 'deck-ua' ? 'ua' : language
const localeData = locale === 'ua' ? 'uk' : locale

if (!['en', 'ua'].includes(locale)) {
  throw new Error('Choose "en" or "ua" as the language.')
}

const moduleCache = new Map()
function loadTypeScript(file) {
  if (moduleCache.has(file)) return moduleCache.get(file).exports
  const module = {exports: {}}
  moduleCache.set(file, module)
  const source = readFileSync(resolve(root, file), 'utf8')
  const output = ts.transpileModule(source, {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
  }).outputText
  const localRequire = (specifier) => {
    if (specifier === '@/lib/tarotDeck' || specifier === '@/lib/tarotCards') {
      const sourceFile = specifier === '@/lib/tarotDeck' ? 'src/lib/tarotDeck.ts' : 'src/lib/tarotCards.ts'
      return loadTypeScript(sourceFile)
    }
    throw new Error(`Unexpected dependency ${specifier} in ${file}`)
  }
  new Function('require', 'module', 'exports', output)(localRequire, module, module.exports)
  return module.exports
}

const {tarotGuideCards} = loadTypeScript('src/lib/tarotCards.ts')
const {getCard} = loadTypeScript('src/lib/tarotCardPage.ts')
const cp1251 = new Map()
for (let byte = 0; byte < 256; byte += 1) {
  const character = byte < 0x80 || byte >= 0xc0
    ? String.fromCharCode(byte)
    : new TextDecoder('windows-1251').decode(Uint8Array.of(byte))
  cp1251.set(character, byte)
}
cp1251.set('\u0098', 0x98)
function decode(value) {
  const bytes = []
  for (const character of value) {
    const byte = cp1251.get(character)
    if (byte === undefined) return value
    bytes.push(byte)
  }
  try {
    return new TextDecoder('utf-8', {fatal: true}).decode(Uint8Array.from(bytes))
  } catch {
    return value
  }
}

const roman = ['0', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV', 'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI']
const suitNames = {
  en: {wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles'},
  ua: {wands: 'Жезлів', cups: 'Кубків', swords: 'Мечів', pentacles: 'Пентаклів'},
}
const suitThemes = {
  en: {wands: 'creativity, initiative and momentum', cups: 'feelings, connection and emotional experience', swords: 'thought, communication and decisions', pentacles: 'work, resources and stability'},
  ua: {wands: 'творчість, ініціатива та імпульс до дії', cups: 'почуття, близькість та емоційний досвід', swords: 'думки, спілкування та рішення', pentacles: 'робота, ресурси та стабільність'},
}
const minorSymbols = {
  en: {wands: ['Wand', 'New growth', 'Landscape'], cups: ['Cup', 'Water', 'The figure'], swords: ['Sword', 'Clouds', 'The figures’ posture'], pentacles: ['Pentacle', 'Garden', 'Practical work']},
  ua: {wands: ['Жезл', 'Молоді пагони', 'Пейзаж'], cups: ['Кубок', 'Вода', 'Постать на карті'], swords: ['Меч', 'Хмари', 'Положення постатей'], pentacles: ['Пентакль', 'Сад', 'Практична праця']},
}
const majorSymbols = {
  'the-fool': {en: ['The cliff', 'The white rose', 'The small dog'], ua: ['Урвище', 'Біла троянда', 'Маленький пес']},
  'the-magician': {en: ['The raised hand', 'The four suits', 'The infinity symbol'], ua: ['Піднята рука', 'Чотири масті', 'Знак нескінченності']},
  'the-high-priestess': {en: ['The pillars', 'The scroll', 'The moon'], ua: ['Колони', 'Сувій', 'Місяць']},
  'the-empress': {en: ['The starry crown', 'The wheat field', 'The Venus shield'], ua: ['Корона із зірками', 'Пшеничне поле', 'Щит із символом Венери']},
  'the-emperor': {en: ['The stone throne', 'The sceptre and orb', 'The mountains'], ua: ['Кам’яний трон', 'Скіпетр і держава', 'Гори']},
  'the-hierophant': {en: ['The triple crown', 'The crossed keys', 'The blessing gesture'], ua: ['Потрійна корона', 'Схрещені ключі', 'Жест благословення']},
  'the-lovers': {en: ['The two figures', 'The angel', 'The trees'], ua: ['Дві постаті', 'Ангел', 'Дерева']},
  'the-chariot': {en: ['The chariot', 'The two sphinxes', 'The starry canopy'], ua: ['Колісниця', 'Два сфінкси', 'Зоряний балдахін']},
  strength: {en: ['The lion', 'The infinity symbol', 'The flower garland'], ua: ['Лев', 'Знак нескінченності', 'Квіткова гірлянда']},
  'the-hermit': {en: ['The lantern', 'The staff', 'The mountain peak'], ua: ['Ліхтар', 'Посох', 'Гірська вершина']},
  'wheel-of-fortune': {en: ['The wheel', 'The four winged figures', 'The figures rising and falling'], ua: ['Колесо', 'Чотири крилаті постаті', 'Постаті, що здіймаються й опускаються']},
  justice: {en: ['The scales', 'The sword', 'The curtain behind the throne'], ua: ['Терези', 'Меч', 'Завіса за троном']},
  'the-hanged-man': {en: ['The crossbeam', 'The inverted figure', 'The halo'], ua: ['Перекладина', 'Перевернута постать', 'Німб']},
  death: {en: ['The white rose', 'The horse', 'The sunrise between the towers'], ua: ['Біла троянда', 'Кінь', 'Схід сонця між вежами']},
  temperance: {en: ['The two cups', 'The path to the mountains', 'The sun'], ua: ['Два кубки', 'Стежка до гір', 'Сонце']},
  'the-devil': {en: ['The chains', 'The inverted torch', 'The figures at the foot of the pedestal'], ua: ['Ланцюги', 'Перевернутий смолоскип', 'Постаті біля підніжжя']},
  'the-tower': {en: ['The lightning bolt', 'The crown', 'The falling figures'], ua: ['Блискавка', 'Корона', 'Постаті, що падають']},
  'the-star': {en: ['The large star', 'The two pitchers', 'The bird in the tree'], ua: ['Велика зірка', 'Два глечики', 'Птах на дереві']},
  'the-moon': {en: ['The moon and towers', 'The dog and wolf', 'The crayfish in the water'], ua: ['Місяць і вежі', 'Пес і вовк', 'Рак у воді']},
  'the-sun': {en: ['The sun', 'The white horse', 'The red banner'], ua: ['Сонце', 'Білий кінь', 'Червоний прапор']},
  judgement: {en: ['The trumpet', 'The rising figures', 'The distant mountains'], ua: ['Сурма', 'Постаті, що підводяться', 'Далекі гори']},
  'the-world': {en: ['The wreath', 'The four elemental symbols', 'The central figure'], ua: ['Вінок', 'Чотири символи стихій', 'Центральна постать']},
}

const localeCopy = {
  en: {
    topicHeading: (name) => `${name} in love, work and more`,
    topics: ['Love and relationships', 'Work and career', 'Money and purchases'],
    topicLinks: ['A relationship reading', 'A career reading', 'A purchase reading'],
    spreadsHeading: (name) => `Reading ${name} in a spread`,
    spreadDescription: (name, term) => `Start with your question and the position this card occupies. Read ${name} alongside the surrounding cards: they add context to the theme of ${term} and help you decide what to consider next.`,
    exampleHeading: 'Example interpretation', cardLabel: 'Card description', quickLabel: 'Quick read', fullLabel: 'Full interpretation',
    askLabel: 'Try a Three-card reading', opportunity: 'Opportunity', reflection: 'Reflection',
    spreadNames: ['Three-card spread', 'Celtic Cross'],
    spreadButtons: ['Try the Three-card spread', 'Try the Celtic Cross'],
    spreadQuestions: (name) => [`How does ${name} relate to the new opportunity I’m considering?`, `What should I take into account as I make this decision?`],
    positionNames: [['The situation', 'A helpful next step'], ['What is happening', 'What to consider']],
    positions: (upright, reversed) => [[`Notice where the theme of ${upright[0]} appears in your situation.`, 'Choose one practical step that gives you useful information.'], [`Consider how ${upright[0]} shapes the situation.`, `Check whether ${reversed[0]} is affecting your decision.`]],
    linkLabels: ['Three-card spread', 'Celtic Cross', 'All Tarot readings'],
    symbolsHeading: (name) => `Symbols on ${name}`,
    symbolsDescription: (name) => `The Rider–Waite–Smith image of ${name} brings together details that can prompt closer reflection. Read the symbols in the context of your question and the card’s position, rather than as fixed predictions.`,
    symbolsNote: (name) => `Consider the whole scene on ${name}; the details work together and take their meaning from the reading’s context.`,
    combinationsHeading: (name) => `${name} with other cards`,
    combinationDescription: (name, upright) => `Combinations add context when you read the cards together. ${name} may bring forward ${upright[0]}, while a neighbouring card can show what is influencing the situation or what to consider next.`,
    combinationTexts: (term) => [`Together, these cards bring attention to ${term}. Look at both positions and consider how the meanings work together in your question.`, `This pairing can add context to ${term}. The surrounding cards help show where a practical choice or a pause may be useful.`, `Read the two cards as parts of the same answer. Notice whether the combination supports the situation or asks you to reconsider an assumption.`],
    faqHeading: 'Frequently asked questions',
    faqQuestions: (name) => [`What does ${name} mean in a Tarot reading?`, `What does ${name} mean upright?`, `What does ${name} reversed mean?`, `How should I read ${name} in a spread?`],
    faqAnswers: (name, up, rev) => [`${name} is associated with ${up.join(' and ')}. Its meaning depends on your question, the card’s position, and the surrounding cards.`, `Upright, ${name} points to ${up.join(' and ')}. Consider how those themes relate to the situation you asked about.`, `Reversed, ${name} can draw attention to ${rev.join(' and ')}. Treat this as a prompt to look more closely at the circumstances, not as a fixed prediction.`, `Start with your question and the meaning of the position. Then read ${name} together with the other cards in the spread.`],
    actionHeading: (name) => `Explore your question with ${name}`,
    actionDescription: (name) => `Ask one clear question and read ${name} alongside the other cards. Use the spread to consider your options and choose a practical next step.`,
    actionLabel: 'Start a Three-card reading',
    title: (name) => `${name} Tarot Card Meaning | Kaelis`,
    seoDescription: (name) => `Explore ${name} upright and reversed, with key meanings, symbols, combinations and an example reading.`,
  },
  ua: {
    topicHeading: (name) => `${name} у коханні, роботі та інших темах`,
    topics: ['Кохання та стосунки', 'Робота й кар’єра', 'Гроші та покупки'],
    topicLinks: ['Розклад на стосунки', 'Розклад на кар’єру', 'Розклад на покупку'],
    spreadsHeading: (name) => `${name} у розкладі Таро`,
    spreadDescription: (name, term) => `Почніть із запитання та позиції, яку займає карта. Прочитайте карту «${name}» разом із сусідніми картами: вони додають контекст до теми «${term}» і допомагають визначити, на що звернути увагу далі.`,
    exampleHeading: 'Приклад тлумачення', cardLabel: 'Опис карти', quickLabel: 'Коротко', fullLabel: 'Повне тлумачення',
    askLabel: 'Спробувати розклад «Триплет»', opportunity: 'Можливість', reflection: 'Роздуми',
    spreadNames: ['Розклад «Триплет»', 'Кельтський хрест'],
    spreadButtons: ['Спробувати «Триплет»', 'Спробувати «Кельтський хрест»'],
    spreadQuestions: (name) => [`Як карта «${name}» пов’язана з новою можливістю, яку я розглядаю?`, 'Що мені варто врахувати, ухвалюючи це рішення?'],
    positionNames: [['Ситуація', 'Корисний наступний крок'], ['Що відбувається', 'На що зважити']],
    positions: (upright, reversed) => [[`Зверніть увагу, де у вашій ситуації проявляється тема «${upright[0]}».`, 'Оберіть практичний крок, який допоможе отримати потрібну інформацію.'], [`Подумайте, як тема «${upright[0]}» впливає на ситуацію.`, `Перевірте, чи не позначається тема «${reversed[0]}» на вашому рішенні.`]],
    linkLabels: ['Розклад «Триплет»', 'Кельтський хрест', 'Усі розклади Таро'],
    symbolsHeading: (name) => `Символи карти «${name}»`,
    symbolsDescription: (name) => `Зображення карти «${name}» у колоді Райдера — Вейта — Сміт містить деталі, які допомагають уважніше осмислити запитання. Читайте символи з огляду на позицію карти й контекст розкладу, а не як незмінні передбачення.`,
    symbolsNote: (name) => `Розгляньте зображення карти «${name}» цілком: окремі деталі взаємодіють і набувають значення в контексті розкладу.`,
    combinationsHeading: (name) => `${name} у поєднанні з іншими картами`,
    combinationDescription: (name, upright) => `Поєднання допомагають уточнити відповідь, якщо читати карти разом. Карта «${name}» може підкреслити тему «${upright[0]}», а сусідня карта — показати обставини або наступний крок.`,
    combinationTexts: (term) => [`Разом ці карти звертають увагу на тему «${term}». Зважайте на позицію кожної карти та на те, як їхні значення доповнюють одне одного.`, `Це поєднання додає контекст до теми «${term}». Сусідні карти підкажуть, чи варто діяти, чи спершу зробити паузу.`, 'Читайте ці карти як частини однієї відповіді. Зверніть увагу, чи підтримує поєднання ваші висновки, чи спонукає перевірити припущення.'],
    faqHeading: 'Поширені запитання',
    faqQuestions: (name) => [`Що означає карта Таро «${name}»?`, `Що означає «${name}» у прямому положенні?`, `Що означає перевернута карта «${name}»?`, `Як читати карту «${name}» у розкладі?`],
    faqAnswers: (name, up, rev) => [`Карта «${name}» пов’язана з темами: ${up.join(', ')}. Її значення залежить від запитання, позиції карти та сусідніх карт.`, `У прямому положенні карта «${name}» вказує на теми: ${up.join(', ')}. Подумайте, як вони стосуються вашої ситуації.`, `У перевернутому положенні карта «${name}» може звернути увагу на теми: ${rev.join(', ')}. Це привід уважніше розглянути обставини, а не готове передбачення.`, 'Почніть із запитання та значення позиції, а потім прочитайте карту разом з іншими картами розкладу.'],
    actionHeading: (name) => `Обміркуйте своє запитання з картою «${name}»`,
    actionDescription: (name) => `Сформулюйте конкретне запитання та прочитайте карту «${name}» разом з іншими картами. Розклад допоможе розглянути варіанти й обрати практичний наступний крок.`,
    actionLabel: 'Почати розклад «Триплет»',
    title: (name) => `${name} — значення карти Таро | Kaelis`,
    seoDescription: (name) => `Значення карти Таро «${name}» у прямому й перевернутому положенні: ключові теми, символи, поєднання та приклад тлумачення.`,
  },
}

function block(text, key) {
  return [{_key: key, _type: 'block', style: 'normal', markDefs: [], children: [{_key: `${key}-span`, _type: 'span', text, marks: []}]}]
}
function englishList(items, conjunction = 'and') {
  if (items.length < 2) return items[0] ?? ''
  if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`
  return `${items.slice(0, -1).join(', ')}, ${conjunction} ${items.at(-1)}`
}
function localizedCard(card) {
  const data = getCard(card.slug) ?? card
  if (locale === 'ua') return decode(data.name.uk)
  return data.name.en.replace(
    /^(Ace|Two|Three|Four|Five|Six|Seven|Eight|Nine|Ten|Page|Knight|Queen|King) (Wands|Cups|Swords|Pentacles)$/,
    '$1 of $2',
  )
}
function localizedKeywords(card) {
  const values = decode(card.meanings[localeData].upright).split(',').map((value) => value.trim()).filter(Boolean)
  const reversed = decode(card.meanings[localeData].reversed).split(',').map((value) => value.trim()).filter(Boolean)
  return {upright: values, reversed}
}
function makeDocument(card, index) {
  const copy = localeCopy[locale]
  const name = localizedCard(card)
  const {upright, reversed} = localizedKeywords(card)
  const suit = card.section === 'major' ? null : card.slug.match(/-of-(wands|cups|swords|pentacles)$/)?.[1]
  const suitName = suit ? suitNames[locale][suit] : ''
  const upText = card.section === 'major'
    ? locale === 'en'
      ? `Upright, ${name} brings attention to themes such as ${englishList(upright)}. Consider where they are already present and what part of the next step is yours to choose.`
      : `У прямому положенні карта «${name}» звертає увагу на теми: ${upright.join(', ')}. Подумайте, де вони вже проявляються та який наступний крок залежить від вас.`
    : locale === 'en'
      ? `${name} combines its rank with the ${suitName} suit’s focus on ${suitThemes.en[suit]}. Relate that theme to your question and decide what you can do in practical terms.`
      : `Карта «${name}» поєднує значення рангу з темами масті ${suitName.toLowerCase()}: ${suitThemes.ua[suit]}. Співвіднесіть це зі своїм запитанням і подумайте, що можна зробити на практиці.`
  const revText = card.section === 'major'
    ? locale === 'en'
      ? `Reversed, ${name} can draw attention to ${englishList(reversed)}. Check how these themes affect the situation before deciding how to respond.`
      : `У перевернутому положенні карта «${name}» може звернути увагу на теми: ${reversed.join(', ')}. Перевірте, як вони впливають на ситуацію, перш ніж вирішувати, як діяти.`
    : locale === 'en'
      ? `Reversed, ${name} can point to ${englishList(reversed)}. In a question involving ${suitName.toLowerCase()}, clarify the circumstances, take stock of your resources and avoid rushing the decision.`
      : `У перевернутому положенні карта «${name}» може вказувати на теми: ${reversed.join(', ')}. У питаннях масті ${suitName.toLowerCase()} уточніть обставини, оцініть ресурси й не поспішайте з рішенням.`
  const cardIndex = tarotGuideCards.findIndex((entry) => entry.slug === card.slug)
  const romanValue = card.section === 'major' ? roman[cardIndex] : undefined
  const relatedA = localizedCard(tarotGuideCards[(index + 11) % tarotGuideCards.length])
  const relatedB = localizedCard(tarotGuideCards[(index + 27) % tarotGuideCards.length])
  const symbols = majorSymbols[card.slug]?.[locale] ?? minorSymbols[locale][suit]
  const symbolsDescription = symbols.map((symbol, symbolIndex) => ({
    _key: `symbol-${symbolIndex + 1}`,
    title: symbol,
    text: card.section === 'major'
      ? locale === 'en'
        ? `The image of ${symbol.toLowerCase()} adds another layer to ${name}. Consider what part of your question it brings into focus.`
        : `Образ «${symbol.toLowerCase()}» допомагає розкрити карту «${name}». Подумайте, на яку частину вашого запитання він звертає увагу.`
      : locale === 'en'
        ? `In the suit of ${suitName.toLowerCase()}, ${symbol.toLowerCase()} connects with ${suitThemes.en[suit]}. Read it alongside the card’s rank and the situation in your question.`
        : `У масті ${suitName.toLowerCase()} образ «${symbol.toLowerCase()}» пов’язаний із темами: ${suitThemes.ua[suit]}. Читайте його разом зі значенням рангу та контекстом запитання.`,
  }))
  const title = copy.title(name)
  const seoDescription = copy.seoDescription(name)

  const topicCopy = locale === 'en'
    ? [
        [`In a relationship, ${name} invites an honest conversation about ${upright.slice(0, 2).join(' and ')}. Pay attention to what each person needs and let the connection develop at a comfortable pace.`, `Check whether ${reversed.slice(0, 2).join(' or ')} is making it harder to understand one another. Clarify expectations and respect each person’s boundaries.`],
        [`At work, consider how ${upright[0]} could shape your next step. Set a clear goal and choose one action that will help you test the opportunity.`, `Review whether ${reversed[0]} is affecting an agreement or deadline. Clarify responsibilities, timing and the resources available.`],
        [`For a money question, weigh the option against ${upright[1] ?? upright[0]} and your actual budget. Compare the full costs before deciding.`, `Before spending or committing, take a closer look at ${reversed[1] ?? reversed[0]}. Compare alternatives and consider the longer-term effect.`],
      ]
    : [
        [`У стосунках карта «${name}» пропонує відверто обговорити теми: ${upright.slice(0, 2).join(', ')}. Зважайте на потреби одне одного й дайте стосункам розвиватися у комфортному темпі.`, `Перевірте, чи не заважають теми ${reversed.slice(0, 2).join(' або ')} порозумінню. Уточніть очікування та поважайте особисті межі.`],
        [`У робочих питаннях подумайте, як тема «${upright[0]}» може вплинути на ваш наступний крок. Сформулюйте мету й оберіть дію, яка допоможе перевірити можливість.`, `Перевірте, чи не впливає тема «${reversed[0]}» на домовленості або строки. Уточніть відповідальність, терміни та доступні ресурси.`],
        [`У фінансових питаннях зіставте можливість із темою «${upright[1] ?? upright[0]}» та реальним бюджетом. Перш ніж вирішувати, порівняйте повні витрати.`, `Перед покупкою чи зобов’язанням уважніше оцініть тему «${reversed[1] ?? reversed[0]}». Порівняйте варіанти й подумайте про довгострокові наслідки.`],
      ]
  const topics = copy.topics.map((topic, topicIndex) => ({
    _key: `topic-${['love', 'work', 'money'][topicIndex]}`,
    title: topic,
    iconPath: ['/icons/spreads/love/between-us.svg', '/icons/spreads/work/career.svg', '/icons/spreads/money/purchase.svg'][topicIndex],
    uprightText: topicCopy[topicIndex][0],
    reversedText: topicCopy[topicIndex][1],
    link: {label: copy.topicLinks[topicIndex], href: ['/tarot/love/between-us', '/tarot/work/career', '/tarot/money/purchase'][topicIndex]},
  }))
  const positions = copy.positions(upright, reversed)
  const positionLabels = copy.positionNames

  return {
    _type: 'tarotCardPage',
    _id: `drafts.tarot-card-${locale}-${card.slug}`,
    language: locale,
    cardSlug: card.slug,
    hero: {
      h1: name,
      ...(romanValue ? {roman: romanValue} : {}),
      lead: locale === 'en' ? `Key themes: ${upright.join(', ')}.` : `Ключові теми карти «${name}»: ${upright.join(', ')}.`,
      description: locale === 'en'
        ? `${name} brings themes such as ${englishList(upright)} into focus. Its meaning depends on your question, the card’s position and the cards around it.`
        : `Карта «${name}» допомагає зосередитися на темах: ${upright.join(', ')}. Її значення залежить від запитання, позиції та сусідніх карт у розкладі.`,
    },
    meaning: {
      heading: locale === 'en' ? `${name} tarot card meaning` : `Значення карти Таро «${name}»`,
      introduction: locale === 'en'
        ? `${name} is associated with themes such as ${englishList(upright)}. Reversed, it can bring attention to ${englishList(reversed)}. Use the question and the card’s position to decide which meaning fits the reading.`
        : `Карта «${name}» пов’язана з темами: ${upright.join(', ')}. У перевернутому положенні вона може звернути увагу на: ${reversed.join(', ')}. Визначайте значення з огляду на запитання та позицію карти.`,
      searchKeywords: locale === 'en'
        ? [`${name} Tarot`, `${name} card meaning`, `${name} upright meaning`, `${name} reversed meaning`, ...upright]
        : [`${name} Таро`, `значення карти ${name}`, `${name} пряме положення`, `${name} перевернуте положення`, ...upright],
      upright: {keywords: upright.slice(0, 6), text: upText, selfPrompt: locale === 'en' ? `Where do I see ${upright[0]} in my situation, and what next step is within my control?` : `Де в моїй ситуації проявляється тема «${upright[0]}» і який наступний крок залежить від мене?`},
      reversed: {keywords: reversed.slice(0, 6), text: revText, selfPrompt: locale === 'en' ? `What would help me understand ${reversed[0]} more clearly before I act?` : `Що допоможе мені краще зрозуміти тему «${reversed[0]}», перш ніж діяти?`},
    },
    topics: {heading: copy.topicHeading(name), items: topics},
    spreads: {
      heading: copy.spreadsHeading(name),
      description: block(copy.spreadDescription(name, upright[0]), `spread-intro-${locale}-${card.slug}`),
      example: {
        cardSlug: card.slug, cardTitle: name, heading: copy.exampleHeading,
        cardDescriptionLabel: copy.cardLabel, quickReadLabel: copy.quickLabel,
        quickReadText: locale === 'en'
          ? `${name}: ${upright.join(', ')}. Relate these themes to your question and the card’s position.`
          : `Карта «${name}»: ${upright.join(', ')}. Співвіднесіть ці теми зі своїм запитанням і позицією карти.`,
        fullDescriptionLabel: copy.fullLabel,
        details: [
          {_key: 'upright', title: locale === 'en' ? 'Upright' : 'Пряме положення', text: upText},
          {_key: 'reversed', title: locale === 'en' ? 'Reversed' : 'Перевернуте положення', text: revText},
        ],
        askLabel: copy.askLabel, readingHref: '/tarot/instant-answer/triplet',
      },
      cards: copy.spreadNames.map((spreadName, spreadIndex) => ({
        _key: `spread-${spreadIndex === 0 ? 'triplet' : 'celtic-cross'}`,
        heading: spreadName,
        question: copy.spreadQuestions(name)[spreadIndex],
        description: block(locale === 'en'
          ? `Read ${name} in the context of the question and its position. The other cards add detail; together, they can help you identify a practical next step.`
          : `Читайте карту «${name}» з огляду на запитання та її позицію. Інші карти додають подробиці, а разом вони допомагають визначити практичний наступний крок.`, `${locale}-spread-${spreadIndex + 1}-${card.slug}`),
        positions: positions[spreadIndex].map((text, positionIndex) => ({_key: `position-${spreadIndex + 1}-${positionIndex + 1}`, title: positionLabels[spreadIndex][positionIndex], text})),
        readingHref: spreadIndex === 0 ? '/tarot/instant-answer/triplet' : '/tarot/instant-answer/celtic-cross',
        buttonLabel: copy.spreadButtons[spreadIndex],
      })),
      relatedLinks: copy.linkLabels.map((label, linkIndex) => ({_key: `related-${['triplet', 'celtic-cross', 'tarot'][linkIndex]}`, label, href: ['/tarot/instant-answer/triplet', '/tarot/instant-answer/celtic-cross', '/tarot'][linkIndex]})),
    },
    symbols: {heading: copy.symbolsHeading(name), description: copy.symbolsDescription(name), items: symbolsDescription, note: copy.symbolsNote(name)},
    combinations: {
      heading: copy.combinationsHeading(name),
      description: copy.combinationDescription(name, upright),
      items: [relatedA, relatedB, localizedCard(tarotGuideCards[(index + 41) % tarotGuideCards.length])].map((relatedName, relatedIndex) => ({
        _key: `combination-${relatedIndex + 1}`,
        title: locale === 'en' ? `${name} and ${relatedName}` : `${name} і ${relatedName}`,
        text: copy.combinationTexts(upright[relatedIndex] ?? upright[0])[relatedIndex],
      })),
    },
    faq: {
      heading: copy.faqHeading,
      items: copy.faqQuestions(name).map((question, faqIndex) => ({
        _key: `faq-${faqIndex + 1}`,
        question: block(question, `faq-q-${locale}-${card.slug}-${faqIndex + 1}`),
        answer: block(copy.faqAnswers(name, upright, reversed)[faqIndex], `faq-a-${locale}-${card.slug}-${faqIndex + 1}`),
      })),
    },
    action: {heading: copy.actionHeading(name), description: copy.actionDescription(name), link: {label: copy.actionLabel, href: '/tarot/instant-answer/triplet'}},
    seo: {
      title,
      description: seoDescription,
      keywords: locale === 'en'
        ? [`${name} Tarot`, `${name} card meaning`, `${name} combinations`, ...upright, ...reversed].join(', ')
        : [`${name} Таро`, `значення карти ${name}`, `${name} поєднання карт`, ...upright, ...reversed].join(', '),
      ogType: 'website', twitterCard: 'summary_large_image', noIndex: false,
    },
  }
}

const outputDocs = deckInfoOnly
  ? [{
      _type: 'tarotDeckInfo',
      _id: `drafts.tarot-deck-info-${locale}`,
      language: locale,
      deckName: locale === 'en' ? 'Rider–Waite–Smith deck' : 'Колода Райдера — Вейта — Сміта',
      categories: locale === 'en'
        ? {major: 'Major Arcana', wands: 'Wands', cups: 'Cups', swords: 'Swords', pentacles: 'Pentacles'}
        : {major: 'Старші аркани', wands: 'Жезли', cups: 'Кубки', swords: 'Мечі', pentacles: 'Пентаклі'},
    }]
  : tarotGuideCards.map(makeDocument).filter((document) => document.cardSlug !== 'the-fool').slice(start, start + limit)
const output = JSON.stringify(outputDocs)
if (outputPath) writeFileSync(resolve(root, outputPath), output, 'utf8')
else process.stdout.write(output)

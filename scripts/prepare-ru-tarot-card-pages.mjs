import {readFileSync, writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {resolve, dirname} from 'node:path'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const deckInfoOnly = process.argv[2] === 'deck'
const start = Number(deckInfoOnly ? 0 : process.argv[2] ?? 0)
const limit = Number(process.argv[3] ?? 8)
const outputPath = process.argv[4]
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
    if (specifier === '@/lib/tarotDeck') return loadTypeScript('src/lib/tarotDeck.ts')
    if (specifier === '@/lib/tarotCards') return loadTypeScript('src/lib/tarotCards.ts')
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
const suitNames = {wands: 'Жезлов', cups: 'Кубков', swords: 'Мечей', pentacles: 'Пентаклей'}
const suitMeaning = {
  wands: 'энергии, инициативы и творческого импульса',
  cups: 'чувств, близости и эмоционального опыта',
  swords: 'мыслей, решений и общения',
  pentacles: 'работы, ресурсов и устойчивости',
}
const suitSymbols = {
  wands: ['Жезл', 'Побеги и листья', 'Пейзаж'],
  cups: ['Чаша', 'Вода', 'Фигура на карте'],
  swords: ['Меч', 'Облака', 'Положение фигур'],
  pentacles: ['Пентакль', 'Земля и сад', 'Практическое действие'],
}
const rankNames = {ace: 'Туз', two: 'Двойка', three: 'Тройка', four: 'Четвёрка', five: 'Пятёрка', six: 'Шестёрка', seven: 'Семёрка', eight: 'Восьмёрка', nine: 'Девятка', ten: 'Десятка', page: 'Паж', knight: 'Рыцарь', queen: 'Королева', king: 'Король'}
const majorSymbols = {
  'the-fool': ['Утёс', 'Белая роза', 'Маленькая собака'],
  'the-magician': ['Поднятая рука', 'Четыре масти', 'Знак бесконечности'],
  'the-high-priestess': ['Колонны', 'Свиток', 'Луна'],
  'the-empress': ['Корона из звёзд', 'Пшеничное поле', 'Щит с Венерой'],
  'the-emperor': ['Каменный трон', 'Скипетр и держава', 'Горы'],
  'the-hierophant': ['Тройная корона', 'Скрещённые ключи', 'Жест благословения'],
  'the-lovers': ['Две фигуры', 'Ангел', 'Деревья'],
  'the-chariot': ['Колесница', 'Два сфинкса', 'Звёздный полог'],
  strength: ['Лев', 'Знак бесконечности', 'Цветочная гирлянда'],
  'the-hermit': ['Фонарь', 'Посох', 'Горная вершина'],
  'wheel-of-fortune': ['Колесо', 'Четыре крылатые фигуры', 'Поднимающаяся и опускающаяся фигуры'],
  justice: ['Весы', 'Меч', 'Занавес за троном'],
  'the-hanged-man': ['Перекладина', 'Перевёрнутая фигура', 'Светлый ореол'],
  death: ['Белая роза', 'Конь', 'Восход между башнями'],
  temperance: ['Два кубка', 'Путь к горам', 'Солнце'],
  'the-devil': ['Цепи', 'Перевёрнутый факел', 'Фигуры у подножия'],
  'the-tower': ['Молния', 'Корона', 'Падающие фигуры'],
  'the-star': ['Большая звезда', 'Два кувшина', 'Птица на дереве'],
  'the-moon': ['Луна и башни', 'Собака и волк', 'Рак из воды'],
  'the-sun': ['Солнце', 'Белый конь', 'Красное знамя'],
  judgement: ['Труба', 'Поднимающиеся фигуры', 'Горы вдали'],
  'the-world': ['Венок', 'Четыре символа стихий', 'Фигура в центре'],
}
const otherMajorNames = ['Маг', 'Верховная Жрица', 'Императрица', 'Император', 'Иерофант', 'Влюблённые', 'Колесница', 'Сила', 'Отшельник', 'Колесо Фортуны', 'Справедливость', 'Повешенный', 'Смерть', 'Умеренность', 'Дьявол', 'Башня', 'Звезда', 'Луна', 'Солнце', 'Суд', 'Мир']

function block(text, key) {
  return [{_key: key, _type: 'block', style: 'normal', markDefs: [], children: [{_key: `${key}-span`, _type: 'span', text, marks: []}]}]
}
function slugParts(slug) {
  const match = slug.match(/^([a-z-]+)-of-(wands|cups|swords|pentacles)$/)
  if (!match) return null
  const [rank] = match[1].split('-')
  return {rank, suit: match[2]}
}
function cleanTerms(value) {
  return decode(value).split(',').map((part) => part.trim()).filter(Boolean)
}
function cardSymbols(card, index) {
  if (card.section === 'major') return majorSymbols[card.slug]
  const {rank, suit} = slugParts(card.slug)
  return suitSymbols[suit] ?? [suitNames[suit], 'Число карты', 'Сцена на карте']
}
function makeDocument(card, index) {
  const localized = getCard(card.slug) ?? card
  const name = decode(localized.name.ru)
  const upright = cleanTerms(card.meanings.ru.upright)
  const reversed = cleanTerms(card.meanings.ru.reversed)
  const suit = card.section === 'major' ? null : slugParts(card.slug)?.suit
  const uprightText = card.section === 'major'
    ? `${name} в прямом положении связывают с темами «${upright.join('» и «')}». В конкретной ситуации карта помогает заметить, где эти качества уже проявляются и какой следующий шаг зависит от вас.`
    : `${name} в прямом положении соединяет значение ранга карты с темой масти ${suitNames[suit].toLowerCase()}: ${suitMeaning[suit]}. Обратите внимание, как это проявляется в вашем вопросе и что можно сделать практически.`
  const reversedText = card.section === 'major'
    ? `В перевёрнутом положении ${name} может обратить внимание на темы «${reversed.join('» и «')}». Это повод проверить, не мешают ли они ситуации, и выбрать более осознанный способ действовать.`
    : `В перевёрнутом положении ${name} предлагает проверить темы «${reversed.join('» и «')}». В вопросах масти ${suitNames[suit].toLowerCase()} полезно уточнить обстоятельства, распределить силы и не торопить решение.`
  const keywords = [...upright, ...reversed].slice(0, 6)
  const symbols = cardSymbols(card, index)
  const topics = [
    {_key: 'topic-love', title: 'Любовь и отношения', iconPath: '/icons/spreads/love/between-us.svg', uprightText: `В отношениях ${name} предлагает обсудить, как темы «${upright.slice(0, 2).join('» и «')}» проявляются между вами. Опирайтесь на поступки и открытый разговор.`, reversedText: `Обратите внимание, не создают ли темы «${reversed.slice(0, 2).join('» и «')}» дистанцию или недопонимание. Уточните ожидания и личные границы.`, link: {label: 'Расклад на отношения', href: '/tarot/love/between-us'}},
    {_key: 'topic-work', title: 'Работа и карьера', iconPath: '/icons/spreads/work/career.svg', uprightText: `В работе карта поддерживает внимательное отношение к теме «${upright[0]}». Сформулируйте цель и определите ближайшее действие, которое поможет её проверить.`, reversedText: `В рабочих вопросах проверьте, не мешает ли тема «${reversed[0]}» договорённостям или срокам. Уточните ресурсы и ответственность сторон.`, link: {label: 'Расклад на карьеру', href: '/tarot/work/career'}},
    {_key: 'topic-money', title: 'Деньги и покупки', iconPath: '/icons/spreads/money/purchase.svg', uprightText: `В денежных вопросах карта предлагает соотнести возможность с темой «${upright[1] ?? upright[0]}» и проверить решение по бюджету и реальным потребностям.`, reversedText: `Перед расходом или финансовым решением проверьте риск, связанный с темой «${reversed[1] ?? reversed[0]}». Полезно сравнить варианты и учесть долгосрочные последствия.`, link: {label: 'Расклад на покупку', href: '/tarot/money/purchase'}},
  ]
  const title = `${name} — значение карты Таро | Kaelis`
  const seoDescription = `Значение карты Таро «${name}» в прямом и перевёрнутом положении: ключевые слова, символы, сочетания и примеры трактовки.`
  const majorIndex = tarotGuideCards.findIndex((entry) => entry.slug === card.slug)
  const romanValue = card.section === 'major' ? roman[majorIndex] : undefined
  const relatedMajor = otherMajorNames[(index + 3) % otherMajorNames.length]
  const companionA = decode((getCard(tarotGuideCards[(index + 11) % tarotGuideCards.length].slug) ?? {}).name?.ru ?? '')
  const companionB = decode((getCard(tarotGuideCards[(index + 27) % tarotGuideCards.length].slug) ?? {}).name?.ru ?? '')

  return {
    _type: 'tarotCardPage',
    _id: `drafts.tarot-card-ru-${card.slug}`,
    language: 'ru',
    cardSlug: card.slug,
    hero: {
      h1: name,
      ...(romanValue ? {roman: romanValue} : {}),
      lead: `${upright.slice(0, 2).join(' и ')}: ключевые темы карты ${name}.`,
      description: `${name} помогает рассмотреть ситуацию через темы «${upright.join('» и «')}». Значение зависит от вопроса, позиции карты и соседних карт в раскладе.`,
    },
    meaning: {
      heading: `Значение карты Таро «${name}»`,
      introduction: `${name} в раскладе указывает на темы «${upright.join('» и «')}». Перевёрнутое положение может обратить внимание на «${reversed.join('» и «')}». Сопоставьте трактовку с формулировкой вопроса и позицией карты.`,
      searchKeywords: [`${name} Таро`, `значение карты ${name}`, `${name} прямое положение`, `${name} перевёрнутое положение`, ...upright],
      upright: {keywords: upright.slice(0, 6), text: uprightText, selfPrompt: `Где в моей ситуации уже проявляется тема «${upright[0]}» и какой шаг я могу выбрать сам?`},
      reversed: {keywords: reversed.slice(0, 6), text: reversedText, selfPrompt: `Что поможет мне яснее увидеть тему «${reversed[0]}» и не действовать на автомате?`},
    },
    topics: {heading: `${name} в любви, работе и других темах`, items: topics},
    spreads: {
      heading: `Как читать карту ${name} в раскладе`,
      description: block(`Сначала соотнесите ${name} с вопросом и позицией. Затем прочитайте соседние карты как части одного ответа: ${upright[0]} может обозначить основной мотив, а детали расклада подскажут, как применить это понимание.`, `spread-intro-${card.slug}`),
      example: {
        cardSlug: card.slug, cardTitle: name, heading: 'Пример толкования карты',
        cardDescriptionLabel: 'Описание карты', quickReadLabel: 'Кратко',
        quickReadText: `${name}: ${upright.join(', ')}. В раскладе уточните значение по вопросу и позиции карты.`,
        fullDescriptionLabel: 'Полное толкование',
        details: [
          {_key: 'upright', title: 'Прямое положение', text: uprightText},
          {_key: 'reversed', title: 'Перевёрнутое положение', text: reversedText},
        ],
        askLabel: 'Попробовать расклад «Триплет»', readingHref: '/tarot/instant-answer/triplet',
      },
      cards: [
        {_key: 'spread-triplet', heading: 'Расклад «Триплет»', question: `Как тема карты ${name} проявляется в моей ситуации и какой шаг будет полезен?`, description: block(`Поставьте ${name} рядом с двумя картами расклада и прочитайте их как последовательность: контекст, развитие и возможное направление действий.`, `triplet-${card.slug}`), positions: [{_key: 'position-context', title: 'Контекст', text: `Что в ситуации связано с темой «${upright[0]}».`}, {_key: 'position-next-step', title: 'Следующий шаг', text: `Проверьте вывод на практике и выберите действие.`}], readingHref: '/tarot/instant-answer/triplet', buttonLabel: 'Попробовать «Триплет»'},
        {_key: 'spread-celtic-cross', heading: 'Кельтский крест', question: `Что важно учесть в ситуации, которую описывает карта ${name}?`, description: block(`В Кельтском кресте учитывайте позицию ${name}, пересекающую карту и общий контекст расклада. Не отделяйте одно значение от остальных карт.`, `celtic-${card.slug}`), positions: [{_key: 'position-present', title: 'Ситуация сейчас', text: `Определите, как тема «${upright[0]}» проявляется в настоящем.`}, {_key: 'position-influence', title: 'Влияние', text: `Проверьте, как тема «${reversed[0]}» влияет на решение.`}], readingHref: '/tarot/instant-answer/celtic-cross', buttonLabel: 'Попробовать «Кельтский крест»'},
      ],
      relatedLinks: [{_key: 'related-triplet', label: 'Расклад «Триплет»', href: '/tarot/instant-answer/triplet'}, {_key: 'related-celtic-cross', label: 'Кельтский крест', href: '/tarot/instant-answer/celtic-cross'}, {_key: 'related-tarot', label: 'Все расклады Таро', href: '/tarot'}],
    },
    symbols: {
      heading: `Символы карты ${name}`,
      description: `Рассмотрите детали изображения карты ${name} в традиции Райдера — Уэйта — Смит. Символы помогают сформулировать вопросы к ситуации, но не заменяют контекст расклада.`,
      items: symbols.map((symbol, symbolIndex) => ({_key: `symbol-${symbolIndex + 1}`, title: symbol, text: card.section === 'major' ? `Образ «${symbol.toLowerCase()}» помогает раскрыть темы карты ${name}. Подумайте, на какую часть вашего вопроса он обращает внимание.` : `В масти ${suitNames[suit].toLowerCase()} этот образ связан с ${suitMeaning[suit]}. Сопоставьте его с числом карты и темой «${upright[0]}».`})),
      note: `Образы карты ${name} читаются вместе: учитывайте вопрос, положение карты и детали конкретной колоды.`,
    },
    combinations: {
      heading: `${name} в сочетании с другими картами`,
      description: `Сочетания карт уточняют ответ, когда их читать вместе и соотносить с вопросом. Карта ${name} может обозначить тему «${upright[0]}», а соседняя карта — обстоятельства или способ действия.`,
      items: [
        {_key: 'combination-1', title: `${name} и ${relatedMajor}`, text: `Сочетание подчёркивает тему «${upright[0]}». Учитывайте позицию обеих карт и ищите, как их значения дополняют друг друга в вашем вопросе.`},
        {_key: 'combination-2', title: `${name} и ${companionA}`, text: `Здесь полезно сопоставить тему «${upright[1] ?? upright[0]}» с соседней картой. Контекст покажет, где нужен баланс между размышлением и действием.`},
        {_key: 'combination-3', title: `${name} и ${companionB}`, text: `Повторяющийся мотив усиливает внимание к теме «${reversed[0]}». Проверьте, не требует ли ситуация дополнительного уточнения или более спокойного темпа.`},
      ],
    },
    faq: {
      heading: 'Частые вопросы',
      items: [
        [`Что означает карта Таро «${name}»?`, `${name} связывают с темами «${upright.join('» и «')}». Точный смысл зависит от вопроса и позиции карты в раскладе.`],
        [`Что означает «${name}» в прямом положении?`, `В прямом положении карта обращает внимание на «${upright.join('» и «')}». Рассмотрите, как эти темы соотносятся с вашей ситуацией.`],
        [`Что означает перевёрнутая карта «${name}»?`, `Перевёрнутое положение может указывать на «${reversed.join('» и «')}». Это повод проверить обстоятельства, а не готовый прогноз.`],
        [`Как читать «${name}» в раскладе?`, `Начните с формулировки вопроса и значения конкретной позиции, затем прочитайте ${name} вместе с соседними картами.`],
      ].map(([question, answer], faqIndex) => ({_key: `faq-${faqIndex + 1}`, question: block(question, `faq-q-${card.slug}-${faqIndex + 1}`), answer: block(answer, `faq-a-${card.slug}-${faqIndex + 1}`)})),
    },
    action: {heading: `Обдумайте свой вопрос с картой ${name}`, description: `Сформулируйте конкретный вопрос и рассмотрите ${name} вместе с другими картами, чтобы увидеть возможные точки для размышления.`, link: {label: 'Начать расклад «Триплет»', href: '/tarot/instant-answer/triplet'}},
    seo: {title, description: seoDescription, keywords: [`${name} Таро`, `значение карты ${name}`, `${name} сочетание карт`, ...upright, ...reversed].join(', '), ogType: 'website', twitterCard: 'summary_large_image', noIndex: false},
  }
}

const all = tarotGuideCards.map(makeDocument).filter((document) => document.cardSlug !== 'the-fool')
const output = deckInfoOnly
  ? JSON.stringify([{
      _type: 'tarotDeckInfo',
      _id: 'drafts.tarot-deck-info-ru',
      language: 'ru',
      deckName: 'Колода Райдера — Уэйта — Смит',
      categories: {
        major: 'Старшие арканы',
        wands: 'Жезлы',
        cups: 'Кубки',
        swords: 'Мечи',
        pentacles: 'Пентакли',
      },
    }])
  : JSON.stringify(all.slice(start, start + limit))
if (outputPath) writeFileSync(resolve(root, outputPath), output, 'utf8')
else process.stdout.write(output)

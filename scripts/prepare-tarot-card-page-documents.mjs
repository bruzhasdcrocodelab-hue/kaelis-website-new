import {readFileSync, writeFileSync} from 'node:fs'
import {createRequire} from 'node:module'
import {dirname, resolve} from 'node:path'
import {fileURLToPath} from 'node:url'

const require = createRequire(import.meta.url)
const ts = require('typescript')
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const locales = ['en', 'ru', 'uk']
const localeCodes = {en: 'en', ru: 'ru', uk: 'ua'}
const start = Number(process.argv[2] ?? 0)
const limit = Number(process.argv[3] ?? 12)
const selectedLocale = process.argv[4]
const outputFormat = process.argv[5]
const outputPath = process.argv[6]
const cache = new Map()

function loadTypeScript(file) {
  if (cache.has(file)) return cache.get(file).exports
  const module = {exports: {}}
  cache.set(file, module)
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
const {getCard, cardPageCopy} = loadTypeScript('src/lib/tarotCardPage.ts')
const {tarotCardPageContent} = loadTypeScript('src/components/tarot-card/tarotCardPageContent.ts')
const cards = tarotGuideCards.slice(start, start + limit)
const docs = []

for (const locale of locales.filter((value) => !selectedLocale || selectedLocale === 'all' || value === selectedLocale)) {
  for (const card of cards) {
    const localized = getCard(card.slug) ?? card
    const name = localized.name[locale]
    const d = tarotCardPageContent[locale]
    const t = cardPageCopy(locale)
    const title = locale === 'en'
      ? `${name} Tarot Card Meaning | Kaelis`
      : locale === 'ru'
        ? `${name} — значение карты Таро | Kaelis`
        : `${name} — значення карти Таро | Kaelis`
    const description = locale === 'en'
      ? `Explore ${name} upright and reversed, its themes, symbols, and examples in Tarot spreads.`
      : locale === 'ru'
        ? `Значение карты Таро «${name}» в прямом и перевёрнутом положении, темы, символы и примеры в раскладах.`
        : `Значення карти Таро «${name}» у прямому й перевернутому положенні, теми, символи та приклади розкладів.`

    docs.push({
      type: 'tarotCardPage',
      content: {
        _id: `drafts.tarot-card-${localeCodes[locale]}-${card.slug}`,
        language: localeCodes[locale],
        cardSlug: card.slug,
        uprightMeaning: card.meanings[locale].upright,
        reversedMeaning: card.meanings[locale].reversed,
        keywords: card.keywords,
        content: {
          pageTitle: card.slug === 'the-hermit' ? name : undefined,
          meaningHeading: locale === 'en'
            ? `${name} Tarot meaning`
            : locale === 'ru'
              ? `Значение карты «${name}»`
              : `Значення карти «${name}»`,
          faqHeading: t.faq,
          lead: t.lead,
          intro: t.intro,
          uprightText: t.uprightText,
          reversedText: t.reversedText,
          loveText: t.loveText,
          workText: t.workText,
          readingText: t.readingText,
          tripletText: t.tripletText,
          celticText: t.celticText,
          symbolsText: t.symbolsText,
          ctaText: t.ctaText,
          sections: d.sections,
          topics: d.topics,
          topicText: d.topicText,
          spreadIntro: d.spreadIntro,
          rule: d.rule,
          tripletQuestion: d.tripletQuestion,
          celticQuestion: d.celticQuestion,
          positions: d.positions,
          positionText: d.positionText,
          readingLinks: d.readingLinks,
          symbols: d.symbols,
          symbolText: d.symbolText,
          symbolNote: d.symbolNote,
          comboNames: d.comboNames,
          comboText: d.comboText,
          combinationIntro: t.comboText,
          pageFaq: d.pageFaq,
          pageFaqAnswers: d.pageFaqAnswers,
          ctaTitle: d.ctaTitle,
          ctaBody: d.ctaBody,
          prevGroup: d.prevGroup,
        },
        seo: {title, description, noIndex: false},
      },
    })
  }
}

const output = outputFormat === 'sanity'
  ? docs.map(({type, content}) => ({_type: type, ...content}))
  : docs
const serialized = JSON.stringify(output)
if (outputPath) writeFileSync(resolve(root, outputPath), serialized)
else process.stdout.write(serialized)

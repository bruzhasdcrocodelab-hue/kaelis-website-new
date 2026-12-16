import {defineField, defineType} from 'sanity'
import {tarotDeck} from '../../../../../src/lib/tarotDeck'

const line = (name: string, max = 140) =>
  defineField({name, type: 'string', validation: (r) => r.required().min(2).max(max)})
const paragraph = (name: string, max = 800) =>
  defineField({name, type: 'text', rows: 4, validation: (r) => r.required().min(5).max(max)})
const object = (name: string, type: string) =>
  defineField({name, type, validation: (r) => r.required()})
const list = (name: string, type: string, min: number, max: number) =>
  defineField({
    name,
    type: 'array',
    of: [{type}],
    validation: (r) => r.required().min(min).max(max).unique(),
  })
const path = defineField({
  name: 'href',
  type: 'string',
  description: 'Internal path without language prefix',
  validation: (r) => r.required().regex(/^\/(?:tarot|articles)\/[a-z0-9-]+(?:\/[a-z0-9-]+)?$/),
})
const cards = tarotDeck.map((card) => ({title: card.name.en, value: card.slug}))
const otherCard = defineField({
  name: 'slug',
  type: 'string',
  options: {list: cards},
  validation: (r) =>
    r
      .required()
      .custom(
        (slug, ctx) =>
          (cards.some((c) => c.value === slug) && slug !== ctx.document?.cardSlug) ||
          'Choose another card.',
      ),
})
const tarotDeckCategories = defineType({
  name: 'tarotDeckCategories',
  title: 'Deck categories',
  type: 'object',
  fields: [
    defineField({
      name: 'major',
      title: 'Major Arcana',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'wands',
      title: 'Wands',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'cups',
      title: 'Cups',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'swords',
      title: 'Swords',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'pentacles',
      title: 'Pentacles',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
  ],
})

export const tarotCardPageSectionTypes = [
  tarotDeckCategories,
  defineType({
    name: 'tarotCardHero',
    type: 'object',
    fields: [
      line('h1', 60),
      defineField({
        name: 'roman',
        title: 'Major Arcana number',
        type: 'string',
        validation: (r) =>
          r.custom((v, ctx) => {
            const index = tarotDeck.findIndex((c) => c.slug === ctx.document?.cardSlug)
            if (index < 0) return true
            const expected =
              '0 I II III IV V VI VII VIII IX X XI XII XIII XIV XV XVI XVII XVIII XIX XX XXI'.split(
                ' ',
              )[index]
            return (
              v === expected ||
              (expected ? 'Use ' + expected + ' for this card.' : 'Leave empty for Minor Arcana.')
            )
          }),
      }),
      paragraph('lead', 220),
      paragraph('intro', 450),
      defineField({
        name: 'image',
        type: 'image',
        validation: (r) => r.required().assetRequired(),
        fields: [line('altText', 160)],
      }),
    ],
  }),
  defineType({
    name: 'tarotCardOrientation',
    type: 'object',
    fields: [list('keywords', 'string', 2, 6), paragraph('text'), paragraph('example')],
  }),
  defineType({
    name: 'tarotCardMeaning',
    type: 'object',
    fields: [
      list('searchKeywords', 'string', 2, 20),
      object('upright', 'tarotCardOrientation'),
      object('reversed', 'tarotCardOrientation'),
    ],
  }),
  defineType({
    name: 'tarotCardAnswer',
    type: 'object',
    fields: [line('answer', 200), paragraph('text'), paragraph('note')],
  }),
  defineType({
    name: 'tarotCardParagraph',
    type: 'object',
    fields: [line('title'), paragraph('text')],
  }),
  defineType({
    name: 'tarotCardTopic',
    type: 'object',
    fields: [
      defineField({
        name: 'anchor',
        type: 'string',
        options: {
          list: [
            'love',
            'work',
            'family',
            'education',
            'money',
            'decision',
            'trips',
            'personality',
            'creativity',
            'friendship',
          ],
        },
        validation: (r) => r.required(),
      }),
      defineField({
        name: 'icon',
        type: 'string',
        options: {list: ['heart', 'work', 'star', 'sun', 'book', 'moon', 'cards']},
        validation: (r) => r.required(),
      }),
      line('navigation', 14),
      line('label', 40),
      line('heading'),
      line('question', 250),
      line('action', 80),
      path,
      list('sections', 'tarotCardParagraph', 2, 5),
    ],
  }),
  defineType({
    name: 'tarotCardLink',
    type: 'object',
    fields: [paragraph('text'), line('label'), path],
  }),
  defineType({
    name: 'tarotCardPair',
    type: 'object',
    fields: [otherCard, line('question', 250), paragraph('text')],
  }),
  defineType({
    name: 'tarotCardReading',
    type: 'object',
    fields: [
      defineField({
        name: 'cards',
        title: 'Second card, third card and bottom of deck (in order)',
        type: 'array',
        of: [{type: 'string', options: {list: cards}}],
        validation: (r) =>
          r
            .required()
            .length(3)
            .unique()
            .custom(
              (values, ctx) =>
                values?.every(
                  (v) => v !== ctx.document?.cardSlug && cards.some((c) => c.value === v),
                ) || 'Choose three different companion cards.',
            ),
      }),
      line('heading', 250),
      paragraph('text', 1200),
      paragraph('detail'),
      line('quote', 320),
    ],
  }),
  defineType({
    name: 'tarotCardSymbols',
    type: 'object',
    fields: [
      defineField({
        name: 'positionY',
        title: 'Image position (%)',
        description: 'Visible strip of the main card image. 0 = top, 50 = middle, 100 = bottom.',
        type: 'number',
        initialValue: 65,
        validation: (rule) => rule.integer().min(0).max(100),
      }),
      line('heading'),
      paragraph('intro'),
      paragraph('text'),
      list('items', 'tarotCardParagraph', 2, 5),
    ],
  }),
  defineType({
    name: 'tarotCardQuestion',
    type: 'object',
    fields: [line('question', 200), paragraph('answer', 1000)],
  }),
]

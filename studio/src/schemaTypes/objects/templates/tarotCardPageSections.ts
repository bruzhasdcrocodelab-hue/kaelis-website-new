import {defineField, defineType} from 'sanity'
import {isCardPath, type CardText} from '../../../../../src/lib/tarotCardText'
import {tarotDeck} from '../../../../../src/lib/tarotDeck'

const line = (name: string, max = 140) =>
  defineField({name, type: 'string', validation: (r) => r.required().min(2).max(max)})
export const cardText = (name: string, max = 800, min = 5, group?: string) =>
  defineField({
    name,
    type: 'array',
    group,
    of: [
      {
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [],
        marks: {
          decorators: [],
          annotations: [
            {
              name: 'link',
              title: 'Internal link',
              type: 'object',
              fields: [
                defineField({
                  name: 'href',
                  title: 'Internal path',
                  description:
                    'For example /tarot/cards/the-magician or #symbols. Language is added automatically.',
                  type: 'string',
                  validation: (r) =>
                    r
                      .required()
                      .custom(
                        (value) =>
                          (!!value && isCardPath(value)) ||
                          'Enter an internal path or section anchor.',
                      ),
                }),
              ],
            },
          ],
        },
      },
    ],
    validation: (r) =>
      r
        .required()
        .min(1)
        .custom((value) => {
          const blocks = value as Exclude<CardText, string> | undefined
          const length =
            blocks
              ?.map((block) => block.children?.map((child) => child.text).join(''))
              .join(' ')
              .trim().length ?? 0
          return (length >= min && length <= max) || 'Use ' + min + ' to ' + max + ' characters.'
        }),
  })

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
    name: 'tarotCardKeyword',
    type: 'object',
    fields: [cardText('text', 140, 1)],
    preview: {select: {title: 'text'}},
  }),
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
      cardText('lead', 220),
      cardText('intro', 450),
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
    fields: [list('keywords', 'tarotCardKeyword', 2, 6), cardText('text'), cardText('example')],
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
    fields: [cardText('answer', 200, 2), cardText('text'), cardText('note')],
  }),
  defineType({
    name: 'tarotCardParagraph',
    type: 'object',
    fields: [line('title'), cardText('text')],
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
      cardText('label', 40, 2),
      line('heading'),
      cardText('question', 250, 2),
      line('action', 80),
      path,
      {
        ...list('sections', 'tarotCardParagraph', 2, 5),
        description: 'Press Enter in the section text to add a paragraph. Select text to add an internal link.',
      },
    ],
  }),
  defineType({
    name: 'tarotCardLink',
    type: 'object',
    fields: [cardText('text'), line('label'), path],
  }),
  defineType({
    name: 'tarotCardPair',
    type: 'object',
    fields: [otherCard, cardText('question', 250, 2), cardText('text')],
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
      cardText('text', 1200),
      cardText('detail'),
      cardText('quote', 320, 2),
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
      cardText('intro'),
      cardText('text'),
      list('items', 'tarotCardParagraph', 2, 5),
    ],
  }),
  defineType({
    name: 'tarotCardQuestion',
    type: 'object',
    fields: [cardText('question', 200, 2), cardText('answer', 1000)],
  }),
]

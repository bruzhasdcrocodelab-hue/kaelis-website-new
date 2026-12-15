import {defineArrayMember, defineField, defineType} from 'sanity'

const internalHref = (value: string | undefined) =>
  !value || (/^\/(?!\/)[^\s]*$/.test(value) && !value.includes('\\')) || 'Use an internal path beginning with /.'

const portableText = (name: string, title: string) =>
  defineField({
    name,
    title,
    type: 'array',
    of: [
      defineArrayMember({
        type: 'block',
        styles: [{title: 'Normal', value: 'normal'}],
        lists: [],
        marks: {
          decorators: [],
          annotations: [
            {
              name: 'link',
              title: 'Link',
              type: 'object',
              fields: [
                defineField({name: 'href', title: 'URL or path', type: 'string', validation: (Rule) => Rule.required().custom(internalHref)}),
                defineField({name: 'openInNewTab', title: 'Open in new tab', type: 'boolean', initialValue: false}),
              ],
            },
          ],
        },
      }),
    ],
    validation: (Rule) => Rule.required().min(1),
  })

const internalLink = defineType({
  name: 'tarotInternalLink',
  title: 'Internal link',
  type: 'object',
  fields: [
    defineField({name: 'label', title: 'Label', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'href', title: 'Internal path', type: 'string', validation: (Rule) => Rule.required().custom(internalHref)}),
  ],
})

const tarotCardOrientation = defineType({
  name: 'tarotCardOrientation',
  title: 'Card orientation',
  type: 'object',
  fields: [
    defineField({name: 'keywords', title: 'Short meaning tags', type: 'array', of: [{type: 'string'}], validation: (Rule) => Rule.max(6)}),
    defineField({name: 'text', title: 'Full meaning', type: 'text', rows: 4}),
    defineField({name: 'selfPrompt', title: 'Ask yourself', type: 'text', rows: 2, validation: (Rule) => Rule.required()}),
  ],
})

const tarotCardHero = defineType({
  name: 'tarotCardHero',
  title: 'Hero',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'h1', title: 'H1', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'roman', title: 'Card number (Roman numeral)', type: 'string', validation: (Rule) => Rule.max(8)}),
    defineField({name: 'lead', title: 'Hero lead', type: 'text', rows: 2, validation: (Rule) => Rule.required()}),
    defineField({name: 'description', title: 'Hero description', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'image', title: 'Card image override', type: 'imageWithAlt', description: 'Optional. If empty, the local card artwork is used.'}),
  ],
})

const tarotCardMeaning = defineType({
  name: 'tarotCardMeaning',
  title: 'Meaning',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'introduction', title: 'Introduction', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'searchKeywords', title: 'Search keywords', type: 'array', of: [{type: 'string'}], validation: (Rule) => Rule.min(1)}),
    defineField({name: 'upright', title: 'Upright', type: 'tarotCardOrientation', validation: (Rule) => Rule.required()}),
    defineField({name: 'reversed', title: 'Reversed', type: 'tarotCardOrientation', validation: (Rule) => Rule.required()}),
  ],
})

const tarotCardTopic = defineType({
  name: 'tarotCardTopic',
  title: 'Topic card',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'H3', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'iconPath', title: 'Icon path', type: 'string', description: 'Optional. Use an icon from /icons/spreads.', validation: (Rule) => Rule.custom((value) => !value || /^\/icons\/spreads\/[a-z0-9-]+(?:\/[a-z0-9-]+)*\.svg$/.test(value) || 'Use a /icons/spreads/*.svg path.')}),
    defineField({name: 'uprightText', title: 'Upright text', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'reversedText', title: 'Reversed text', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'link', title: 'Related spread', type: 'tarotInternalLink'}),
  ],
})

const tarotCardTopicsSection = defineType({
  name: 'tarotCardTopicsSection',
  title: 'Topics',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'items', title: 'Topic cards', type: 'array', of: [{type: 'tarotCardTopic'}], validation: (Rule) => Rule.required().min(1)}),
  ],
})

const tarotCardSpreadPosition = defineType({
  name: 'tarotCardSpreadPosition',
  title: 'Position',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'Position title', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'text', title: 'Interpretation', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
  ],
})

const tarotCardSpreadCard = defineType({
  name: 'tarotCardSpreadCard',
  title: 'Spread card',
  type: 'object',
  fields: [
    defineField({name: 'heading', title: 'H3', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'question', title: 'Example question', type: 'text', rows: 2, validation: (Rule) => Rule.required()}),
    portableText('description', 'Description'),
    defineField({name: 'positions', title: 'Positions', type: 'array', of: [{type: 'tarotCardSpreadPosition'}], validation: (Rule) => Rule.required().min(1)}),
    defineField({name: 'readingHref', title: 'Reading path', type: 'string', description: 'Optional. Defaults to the Three-card spread.', validation: (Rule) => Rule.custom(internalHref)}),
    defineField({name: 'buttonLabel', title: 'Button label', type: 'string'}),
  ],
})

const tarotCardSpreadsSection = defineType({
  name: 'tarotCardSpreadsSection',
  title: 'Spreads',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    portableText('description', 'Description with internal links'),
    defineField({name: 'example', title: 'Example reading', type: 'tarotExample'}),
    defineField({name: 'cards', title: 'Spread cards', type: 'array', of: [{type: 'tarotCardSpreadCard'}], validation: (Rule) => Rule.required().min(1)}),
    defineField({name: 'relatedLinks', title: 'Additional internal links', type: 'array', of: [{type: 'tarotInternalLink'}], validation: (Rule) => Rule.max(3)}),
  ],
})

const tarotCardSymbol = defineType({
  name: 'tarotCardSymbol',
  title: 'Card symbol',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'H3', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'text', title: 'Description', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
  ],
})

const tarotCardSymbolsSection = defineType({
  name: 'tarotCardSymbolsSection',
  title: 'Symbols',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'items', title: 'Symbol cards', type: 'array', of: [{type: 'tarotCardSymbol'}], validation: (Rule) => Rule.required().min(1)}),
    defineField({name: 'note', title: 'Bottom note', type: 'text', rows: 3}),
  ],
})

const tarotCardCombination = defineType({
  name: 'tarotCardCombination',
  title: 'Combination',
  type: 'object',
  fields: [
    defineField({name: 'title', title: 'H3', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'text', title: 'Interpretation', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
  ],
})

const tarotCardCombinationsSection = defineType({
  name: 'tarotCardCombinationsSection',
  title: 'Combinations',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'items', title: 'Combinations', type: 'array', of: [{type: 'tarotCardCombination'}], validation: (Rule) => Rule.required().min(1)}),
  ],
})

const tarotCardFaqSection = defineType({
  name: 'tarotCardFaqSection',
  title: 'FAQ',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'items', title: 'Questions and answers', type: 'array', of: [{type: 'tarotFaqItem'}], validation: (Rule) => Rule.required().min(1)}),
  ],
})

const tarotCardAction = defineType({
  name: 'tarotCardAction',
  title: 'Action',
  type: 'object',
  options: {collapsible: true},
  fields: [
    defineField({name: 'heading', title: 'H2', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'description', title: 'Description', type: 'text', rows: 3, validation: (Rule) => Rule.required()}),
    defineField({name: 'link', title: 'Reading link', type: 'tarotInternalLink', validation: (Rule) => Rule.required()}),
  ],
})

const tarotDeckCategories = defineType({
  name: 'tarotDeckCategories',
  title: 'Deck categories',
  type: 'object',
  fields: [
    defineField({name: 'major', title: 'Major Arcana', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'wands', title: 'Wands', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'cups', title: 'Cups', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'swords', title: 'Swords', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'pentacles', title: 'Pentacles', type: 'string', validation: (Rule) => Rule.required()}),
  ],
})

export const tarotCardPageSectionTypes = [
  internalLink,
  tarotCardOrientation,
  tarotCardHero,
  tarotCardMeaning,
  tarotCardTopic,
  tarotCardTopicsSection,
  tarotCardSpreadPosition,
  tarotCardSpreadCard,
  tarotCardSpreadsSection,
  tarotCardSymbol,
  tarotCardSymbolsSection,
  tarotCardCombination,
  tarotCardCombinationsSection,
  tarotCardFaqSection,
  tarotCardAction,
  tarotDeckCategories,
]

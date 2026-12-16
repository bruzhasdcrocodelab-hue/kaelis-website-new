import {MasterDetailIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'
import {tarotDeck} from '../../../../../src/lib/tarotDeck'

const languages = [
  {title: 'English', value: 'en'},
  {title: 'Русский', value: 'ru'},
  {title: 'Українська', value: 'ua'},
]

export default defineType({
  name: 'tarotCardPage',
  title: 'Tarot Card Pages',
  type: 'document',
  icon: MasterDetailIcon,
  groups: [
    {name: 'identity', title: 'Card and language'},
    {name: 'hero', title: 'Hero', default: true},
    {name: 'meaning', title: 'Meaning'},
    {name: 'topics', title: 'Topics'},
    {name: 'spreads', title: 'Spreads'},
    {name: 'symbols', title: 'Symbols'},
    {name: 'combinations', title: 'Combinations'},
    {name: 'faq', title: 'FAQ'},
    {name: 'seo', title: 'SEO'},
  ],
  fields: [
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      group: 'identity',
      options: {list: languages, layout: 'radio'},
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'cardSlug',
      title: 'Card',
      type: 'string',
      group: 'identity',
      options: {list: tarotDeck.map((card) => ({title: card.name.en, value: card.slug}))},
      validation: (Rule) =>
        Rule.required().custom(
          (value) =>
            tarotDeck.some((card) => card.slug === value) || 'Select a card from the deck.',
        ),
    }),
    defineField({
      name: 'hero',
      type: 'tarotCardHero',
      group: 'hero',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'meaning',
      type: 'tarotCardMeaning',
      group: 'meaning',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'yes',
      title: 'Yes or no',
      type: 'tarotCardAnswer',
      group: 'meaning',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'day',
      title: 'Card of the day',
      type: 'tarotCardAnswer',
      group: 'meaning',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'contexts',
      title: 'Topics in page order',
      type: 'array',
      group: 'topics',
      of: [{type: 'tarotCardTopic'}],
      validation: (r) =>
        r
          .required()
          .length(2)
          .custom((values) => {
            const anchors = values?.map((item) => (item as {anchor?: string}).anchor)
            return new Set(anchors).size === 2 || 'Choose two different topics.'
          }),
    }),
    defineField({
      name: 'related',
      title: 'Related reading after the second topic',
      type: 'tarotCardLink',
      group: 'topics',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'example',
      type: 'tarotCardReading',
      group: 'spreads',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'symbols',
      type: 'tarotCardSymbols',
      group: 'symbols',
      validation: (r) => r.required(),
    }),
    defineField({
      name: 'person',
      type: 'text',
      group: 'symbols',
      validation: (r) => r.required().min(12).max(900),
    }),
    defineField({
      name: 'advice',
      type: 'text',
      group: 'symbols',
      validation: (r) => r.required().min(12).max(900),
    }),
    defineField({
      name: 'pairs',
      type: 'array',
      group: 'combinations',
      of: [{type: 'tarotCardPair'}],
      validation: (r) =>
        r
          .required()
          .min(2)
          .max(8)
          .custom((values) => {
            const slugs = values?.map((item) => (item as {slug?: string}).slug)
            return new Set(slugs).size === slugs?.length || 'Choose distinct cards.'
          }),
    }),
    defineField({
      name: 'faq',
      type: 'array',
      group: 'faq',
      of: [{type: 'tarotCardQuestion'}],
      validation: (r) => r.required().min(2).max(10).unique(),
    }),
    defineField({
      name: 'seo',
      title: 'SEO',
      type: 'tarotPageSeo',
      group: 'seo',
      validation: (r) =>
        r.required().custom((value) => {
          const seo = value as {title?: string; description?: string}
          return (
            (!!seo?.title &&
              seo.title.length <= 60 &&
              !!seo.description &&
              seo.description.length <= 160) ||
            'Provide title (up to 60 characters) and description (up to 160).'
          )
        }),
    }),
  ],
  preview: {
    select: {cardSlug: 'cardSlug', language: 'language', title: 'hero.h1'},
    prepare({cardSlug, language, title}) {
      const card = tarotDeck.find((entry) => entry.slug === cardSlug)
      return {
        title: title || card?.name.en || cardSlug || 'Tarot card',
        subtitle: `${language?.toUpperCase() ?? 'NO LANGUAGE'}, /tarot/cards/${cardSlug ?? ''}`,
      }
    },
  },
})

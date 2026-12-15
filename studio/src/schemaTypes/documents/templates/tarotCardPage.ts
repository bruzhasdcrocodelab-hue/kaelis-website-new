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
    {name: 'action', title: 'Action'},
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
      validation: (Rule) => Rule.required().custom((value) => tarotDeck.some((card) => card.slug === value) || 'Select a card from the deck.'),
    }),
    defineField({name: 'hero', title: 'Hero', type: 'tarotCardHero', group: 'hero', validation: (Rule) => Rule.required()}),
    defineField({name: 'meaning', title: 'Meaning', type: 'tarotCardMeaning', group: 'meaning', validation: (Rule) => Rule.required()}),
    defineField({name: 'topics', title: 'Topics', type: 'tarotCardTopicsSection', group: 'topics', validation: (Rule) => Rule.required()}),
    defineField({name: 'spreads', title: 'Spreads', type: 'tarotCardSpreadsSection', group: 'spreads', validation: (Rule) => Rule.required()}),
    defineField({name: 'symbols', title: 'Symbols', type: 'tarotCardSymbolsSection', group: 'symbols', validation: (Rule) => Rule.required()}),
    defineField({name: 'combinations', title: 'Combinations', type: 'tarotCardCombinationsSection', group: 'combinations', validation: (Rule) => Rule.required()}),
    defineField({name: 'faq', title: 'FAQ', type: 'tarotCardFaqSection', group: 'faq', validation: (Rule) => Rule.required()}),
    defineField({name: 'action', title: 'Action', type: 'tarotCardAction', group: 'action', validation: (Rule) => Rule.required()}),
    defineField({name: 'seo', title: 'SEO', type: 'tarotPageSeo', group: 'seo', validation: (Rule) => Rule.required()}),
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

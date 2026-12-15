import {MasterDetailIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

export default defineType({
  name: 'tarotDeckInfo',
  title: 'Tarot Deck Labels',
  type: 'document',
  icon: MasterDetailIcon,
  fields: [
    defineField({
      name: 'language',
      title: 'Language',
      type: 'string',
      options: {list: [
        {title: 'English', value: 'en'},
        {title: 'Русский', value: 'ru'},
        {title: 'Українська', value: 'ua'},
      ], layout: 'radio'},
      validation: (Rule) => Rule.required(),
    }),
    defineField({name: 'deckName', title: 'Deck name', type: 'string', validation: (Rule) => Rule.required()}),
    defineField({name: 'categories', title: 'Categories', type: 'tarotDeckCategories', validation: (Rule) => Rule.required()}),
  ],
  preview: {
    select: {language: 'language', deckName: 'deckName'},
    prepare({language, deckName}) {
      return {title: deckName || 'Tarot deck', subtitle: language?.toUpperCase() ?? 'NO LANGUAGE'}
    },
  },
})

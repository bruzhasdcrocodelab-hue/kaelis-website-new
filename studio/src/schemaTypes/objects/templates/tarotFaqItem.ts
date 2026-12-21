import {defineArrayMember, defineField, defineType} from 'sanity'

export const linkedTextField = <Name extends string>(name: Name, title: string) => defineField({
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
              defineField({
                name: 'href',
                title: 'URL or path',
                type: 'string',
                validation: (Rule) => Rule.required(),
              }),
              defineField({
                name: 'openInNewTab',
                title: 'Open in new tab',
                type: 'boolean',
                initialValue: false,
              }),
            ],
          },
        ],
      },
    }),
  ],
  validation: (Rule) => Rule.required().min(1),
})

export default defineType({
  name: 'tarotFaqItem',
  title: 'FAQ item',
  type: 'object',
  fields: [
    linkedTextField('question', 'Question'),
    linkedTextField('answer', 'Answer'),
  ],
  preview: {
    select: {title: 'question'},
  },
})

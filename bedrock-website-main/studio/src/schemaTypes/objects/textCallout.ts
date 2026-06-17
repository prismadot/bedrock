// sanity/schemas/blocks/textCallout.ts
import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'

export const textCallout = defineType({
  name: 'textCallout',
  title: 'Text Callout',
  type: 'object',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'text',
      title: 'Text Content',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
      description: 'The text content to display in the callout',
    }),
  ],
  preview: {
    select: {
      text: 'text',
    },
    prepare({text}) {
      return {
        title: 'Text Callout',
        subtitle: text ? `${text.substring(0, 60)}...` : 'No text content',
      }
    },
  },
})
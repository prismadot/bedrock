import {defineField, defineType} from 'sanity'

export const iframe = defineType({
  name: 'iframeEmbed',
  title: 'Iframe Embed',
  type: 'object',
  fields: [
    defineField({
      name: 'src',
      title: 'Iframe URL',
      type: 'url',
      validation: (rule) => rule.required(),
    }),

    defineField({
      name: 'width',
      title: 'Width',
      type: 'string',
      initialValue: '100%',
      description: 'Examples: 100%, 800px',
    }),

    defineField({
      name: 'height',
      title: 'Height',
      type: 'string',
      initialValue: '400px',
      description: 'Examples: 400px, 75vh',
    }),
  ],

  preview: {
    select: {
      title: 'src',
    },
    prepare({title}) {
      return {
        title: 'Iframe Embed',
        subtitle: title,
      }
    },
  },
})
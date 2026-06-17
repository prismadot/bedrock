import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons'

export const formComponent = defineType({
  name: 'formComponent',
  title: 'Form Component',
  type: 'object',
  icon: DocumentIcon,
  fields: [
    defineField({
      name: 'formReference',
      title: 'Form Reference',
      type: 'reference',
      to: [{type: 'form'}],
      description: 'Select the form configuration to use',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Main heading for the form section',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Supporting text or an introduction to the form',
    }),
    defineField({
      name: 'content',
      title: 'Content',
      type: 'blockContent',
      description: 'Rich text content to display with the form',
    }),
    defineField({
      name: 'layout',
      title: 'Layout',
      type: 'string',
      options: {
        list: [
          {title: 'Stacked', value: 'stacked'},
          {title: 'Side by Side', value: 'side-by-side'},
        ],
      },
      description: 'How to layout the content and form',
      initialValue: 'side-by-side',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      heading: 'heading',
      formTitle: 'formReference.title',
      layout: 'layout',
    },
    prepare({heading, formTitle, layout}) {
      return {
        title: heading || 'Form Component',
        subtitle: `${formTitle || 'No form selected'} • ${layout || 'side-by-side'}`,
      }
    },
  },
})

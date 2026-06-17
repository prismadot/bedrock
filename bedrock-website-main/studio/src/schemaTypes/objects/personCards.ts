import {UserIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

/**
 * Person Cards schema.  Define and edit the fields for the Person Cards content type.
 * Learn more: https://www.sanity.io/docs/schema-types
 */

export const personCards = defineType({
  name: 'personCards',
  title: 'Person Cards',
  icon: UserIcon,
  type: 'object',
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Main heading for the section, e.g., "Our Team"',
    }),
    defineField({
      name: 'people',
      title: 'People',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'person'}],
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(10),
      description: 'Select people to display in this section.',
    }),
    defineField({
      name: 'columns',
      title: 'Desktop Columns',
      type: 'number',
      description:
        'Choose how many cards appear per row on desktop. Tablet stays 2 columns and mobile stays 1 column.',
      options: {
        list: [
          {title: '2 columns', value: 2},
          {title: '3 columns', value: 3},
          {title: '4 columns', value: 4},
          {title: '5 columns', value: 5},
        ],
        layout: 'radio',
      },
      initialValue: 3,
    }),
  ],
  // List preview configuration. https://www.sanity.io/docs/previews-list-views
  preview: {
    select: {
      name: 'name',
      heading: 'heading',
      columns: 'columns',
    },
    prepare(selection) {
      return {
        title: selection.name,
        subtitle: `${selection.heading || selection.name || 'Person Cards'} • ${
          selection.columns || 3
        } desktop columns`,
      }
    },
  },
})

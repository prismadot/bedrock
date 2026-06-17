// sanity/schemas/blocks/tableCta.ts
import {defineField, defineType} from 'sanity'
import {ThLargeIcon} from '@sanity/icons'

export const tableCta = defineType({
  name: 'tableCta',
  title: 'Table CTA',
  type: 'object',
  icon: ThLargeIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Optional heading to be displayed above the table',
    }),
    defineField({
      name: 'labelText',
      title: 'Label text',
      type: 'string',
      description: 'Optional label to be displayed above the heading',
    }),
    defineField({
      name: 'columns',
      title: 'Table Columns',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'id',
              title: 'Column ID',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'Unique identifier for this column (e.g., "security", "grc", "data")',
            }),
            defineField({
              name: 'title',
              title: 'Column Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'The title displayed in the column header',
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'id',
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(8),
      description: 'Define the columns for your table',
    }),
    defineField({
      name: 'rows',
      title: 'Table Rows',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Row Label',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'The label for this row (displayed in the first column)',
            }),
            // Dynamic fields will be created based on a simpler approach
            defineField({
              name: 'column1',
              title: 'Column 1 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the first column',
            }),
            defineField({
              name: 'column2',
              title: 'Column 2 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the second column',
            }),
            defineField({
              name: 'column3',
              title: 'Column 3 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the third column',
            }),
            defineField({
              name: 'column4',
              title: 'Column 4 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the fourth column',
            }),
            defineField({
              name: 'column5',
              title: 'Column 5 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the fifth column',
            }),
            defineField({
              name: 'column6',
              title: 'Column 6 Content',
              type: 'text',
              rows: 3,
              description: 'Content for the sixth column',
            }),
          ],
          preview: {
            select: {
              title: 'label',
              col1: 'column1',
              col2: 'column2',
              col3: 'column3',
            },
            prepare({title, col1, col2, col3}) {
              const filledCols = [col1, col2, col3].filter(Boolean).length
              return {
                title: title || 'Untitled Row',
                subtitle: `${filledCols}+ columns filled`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(20),
      description:
        'Define the rows and their content. Only fill the column fields that correspond to your defined columns above.',
    }),
    defineField({
      name: 'buttonHeading',
      title: 'Button heading',
      type: 'string',
      description: 'Optional heading to be displayed above the button',
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'cta',
      description: 'Button call to action displayed below the table',
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      ctaText: 'cta.text',
      columns: 'columns',
      rows: 'rows',
    },
    prepare({title, ctaText, columns, rows}) {
      const colCount = columns?.length || 0
      const rowCount = rows?.length || 0
      return {
        title: title || ctaText || 'Table CTA',
        subtitle: `${colCount} columns × ${rowCount} rows`,
      }
    },
  },
})

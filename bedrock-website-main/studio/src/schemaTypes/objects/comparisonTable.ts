import {defineField, defineType} from 'sanity'
import {ThLargeIcon} from '@sanity/icons'

export const comparisonTable = defineType({
  name: 'comparisonTable',
  title: 'Comparison Table',
  type: 'object',
  icon: ThLargeIcon,
  fields: [
    defineField({
      name: 'sectionHeading',
      title: 'Section Heading',
      type: 'sectionHeading',
      description: 'Optional heading configuration for the comparison table',
    }),
    defineField({
      name: 'columns',
      title: 'Column Headers',
      type: 'array',
      of: [
        {
          type: 'string',
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(6),
      description: 'Define the column headers for your comparison table (e.g., "Basic", "Pro", "Enterprise")',
    }),
    defineField({
      name: 'rows',
      title: 'Comparison Rows',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Feature/Row Label',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'The feature or item being compared (displayed in the first column)',
            }),
            defineField({
              name: 'values',
              title: 'Column Values',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'type',
                      title: 'Value Type',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Yes/No Response', value: 'response'},
                          {title: 'Custom Text', value: 'text'},
                        ],
                      },
                      initialValue: 'response',
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'response',
                      title: 'Response',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Yes', value: 'yes'},
                          {title: 'No', value: 'no'},
                          {title: 'Partial', value: 'partial'},
                          {title: 'N/A', value: 'na'},
                        ],
                      },
                      hidden: ({parent}) => parent?.type !== 'response',
                      validation: (Rule) => Rule.custom((value, context) => {
                        const parent = context.parent as {type?: string}
                        if (parent?.type === 'response' && !value) {
                          return 'Response is required when type is Yes/No Response'
                        }
                        return true
                      }),
                    }),
                    defineField({
                      name: 'text',
                      title: 'Custom Text',
                      type: 'string',
                      hidden: ({parent}) => parent?.type !== 'text',
                      validation: (Rule) => Rule.custom((value, context) => {
                        const parent = context.parent as {type?: string}
                        if (parent?.type === 'text' && !value) {
                          return 'Text is required when type is Custom Text'
                        }
                        return true
                      }),
                    }),
                  ],
                  preview: {
                    select: {
                      type: 'type',
                      response: 'response',
                      text: 'text',
                    },
                    prepare({type, response, text}) {
                      if (type === 'text') {
                        return {
                          title: text || 'Custom Text',
                          subtitle: 'Text Value',
                        }
                      }
                      const responseLabels = {
                        yes: '✓ Yes',
                        no: '✗ No', 
                        partial: '◐ Partial',
                        na: '- N/A',
                      }
                      return {
                        title: responseLabels[response as keyof typeof responseLabels] || response || 'No Response',
                        subtitle: 'Yes/No Response',
                      }
                    },
                  },
                },
              ],
              description: 'Values for each column in order (must match the number of columns defined above)',
            }),
          ],
          preview: {
            select: {
              title: 'label',
              values: 'values',
            },
            prepare({title, values}) {
              const valueCount = values?.length || 0
              return {
                title: title || 'Untitled Feature',
                subtitle: `${valueCount} value${valueCount !== 1 ? 's' : ''} defined`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(20),
      description: 'Define the features/items being compared. Each row should have values matching your column count.',
    }),
    defineField({
      name: 'footnote',
      title: 'Footnote',
      type: 'blockContent',
      description: 'Optional footnote text displayed below the table (supports rich text)',
    }),
    defineField({
      name: 'buttonHeading',
      title: 'Button Heading',
      type: 'string',
      description: 'Optional heading to be displayed above the call-to-action button',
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
      title: 'sectionHeading.heading',
      ctaText: 'cta.text',
      columns: 'columns',
      rows: 'rows',
    },
    prepare({title, ctaText, columns, rows}) {
      const colCount = columns?.length || 0
      const rowCount = rows?.length || 0
      return {
        title: title || ctaText || 'Comparison Table',
        subtitle: `${colCount} columns × ${rowCount} features`,
      }
    },
  },
})
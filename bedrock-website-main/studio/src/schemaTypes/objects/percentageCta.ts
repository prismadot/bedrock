import {defineField, defineType} from 'sanity'
import {ChartUpwardIcon} from '@sanity/icons'

export const percentageCta = defineType({
  name: 'percentageCta',
  title: 'Percentage CTA',
  type: 'object',
  icon: ChartUpwardIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Optional heading to be displayed above the cards',
    }),
    defineField({
      name: 'labelText',
      title: 'Label text',
      type: 'string',
      description: 'Optional label to be displayed above the heading',
    }),
    defineField({
      name: 'statistics',
      title: 'Statistics',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'percentage',
              title: 'Percentage',
              type: 'string',
              validation: (Rule) => Rule.required(),
              placeholder: 'e.g. 64%',
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              title: 'percentage',
              subtitle: 'description',
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(4),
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
      description: 'Button call to action displayed below the statistics',
    }),
  ],
  preview: {
    select: {
      ctaText: 'cta.text',
      heading: 'heading',
      statistics: 'statistics',
    },
    prepare({ctaText, heading, statistics}) {
      const count = statistics?.length || 0
      return {
        title: heading || ctaText || 'Percentage CTA',
        subtitle: `${count} statistic${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

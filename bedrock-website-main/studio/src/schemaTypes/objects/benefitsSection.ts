import {defineField, defineType} from 'sanity'
import {StarIcon} from '@sanity/icons'

export const benefitsSection = defineType({
  name: 'benefitsSection',
  title: 'Benefits Section',
  type: 'object',
  icon: StarIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'headingColor',
      title: 'Heading Color',
      type: 'string',
      options: {
        list: [
          {title: 'Gradient', value: 'gradient'},
          {title: 'Lime', value: 'lime'},
        ],
      },
    }),
    defineField({
      name: 'benefits',
      title: 'Benefits',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Benefit Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Benefit Description',
              type: 'text',
              rows: 3,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'icon',
              title: 'Benefit Icon',
              type: 'image',
              options: {
                hotspot: true,
              },
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alt Text',
                  type: 'string',
                  description: 'Important for accessibility and SEO',
                }),
              ],
              description: 'Icon for the benefit section',
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'description',
            },
            prepare({title, subtitle}) {
              return {
                title: title || 'Untitled Benefit',
                subtitle: subtitle ? `${subtitle.substring(0, 50)}...` : 'No description',
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(6),
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'cta',
      description: 'Call to action button displayed below the benefits',
    }),
  ],
  initialValue: {
    headingColor: 'gradient',
  },
  preview: {
    select: {
      title: 'heading',
      benefits: 'benefits',
      ctaText: 'cta.text',
    },
    prepare({title, benefits, ctaText}) {
      const count = benefits?.length || 0
      const ctaLabel = ctaText ? ` • ${ctaText}` : ''
      return {
        title: title || 'Benefits Section',
        subtitle: `${count} benefit${count !== 1 ? 's' : ''}${ctaLabel}`,
      }
    },
  },
})

import {defineField, defineType} from 'sanity'
import {RocketIcon} from '@sanity/icons'

export const dataJourney = defineType({
  name: 'dataJourney',
  title: 'Data Journey',
  type: 'object',
  icon: RocketIcon,
  fields: [
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Optional label displayed above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'tabs',
      title: 'Journey Tabs',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'id',
              title: 'Tab ID',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'Unique identifier for this tab (e.g., "security", "governance")',
            }),
            defineField({
              name: 'label',
              title: 'Tab Label',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'cards',
              title: 'Journey Cards',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'title',
                      title: 'Card Title',
                      type: 'string',
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'description',
                      title: 'Card Description',
                      type: 'text',
                      rows: 4,
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'image',
                      title: 'Card Image',
                      type: 'image',
                      options: {
                        hotspot: true,
                      },
                      description: 'Optional image for the card',
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'title',
                      subtitle: 'description',
                      media: 'image',
                    },
                    prepare({title, subtitle, media}) {
                      return {
                        title: title || 'Untitled Card',
                        subtitle: subtitle ? `${subtitle.substring(0, 50)}...` : 'No description',
                        media,
                      }
                    },
                  },
                },
              ],
              validation: (Rule) => Rule.required().min(1).max(6),
            }),
          ],
          preview: {
            select: {
              title: 'label',
              cards: 'cards',
            },
            prepare({title, cards}) {
              const count = cards?.length || 0
              return {
                title: title || 'Untitled Tab',
                subtitle: `${count} card${count !== 1 ? 's' : ''}`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'cta',
      description: 'Call to action button displayed below the journey cards',
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      tabs: 'tabs',
      ctaText: 'cta.text',
    },
    prepare({title, tabs, ctaText}) {
      const count = tabs?.length || 0
      const ctaLabel = ctaText ? ` • ${ctaText}` : ''
      return {
        title: title || 'Data Journey',
        subtitle: `${count} tab${count !== 1 ? 's' : ''}${ctaLabel}`,
      }
    },
  },
})

import {defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons'

export const iconGrid = defineType({
  name: 'iconGrid',
  title: 'Icon Grid',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'sectionHeading',
      title: 'Section Heading',
      type: 'sectionHeading',
      description: 'Optional heading configuration for the icon grid',
    }),
    defineField({
      name: 'items',
      title: 'Grid Items',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Item Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Item Description',
              type: 'text',
              rows: 4,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'icon',
              title: 'Item Icon',
              type: 'image',
              options: {
                hotspot: true,
              },
              description: 'Icon for the grid item',
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'description',
              media: 'icon',
            },
            prepare({title, subtitle, media}) {
              return {
                title: title || 'Untitled Item',
                subtitle: subtitle ? `${subtitle.substring(0, 50)}...` : 'No description',
                media,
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
      description: 'Call to action button displayed below the grid items',
    }),
  ],
  preview: {
    select: {
      title: 'sectionHeading.heading',
      items: 'items',
      ctaText: 'cta.text',
    },
    prepare({title, items, ctaText}) {
      const count = items?.length || 0
      const ctaLabel = ctaText ? ` • ${ctaText}` : ''
      return {
        title: title || 'Icon Grid',
        subtitle: `${count} item${count !== 1 ? 's' : ''}${ctaLabel}`,
      }
    },
  },
})

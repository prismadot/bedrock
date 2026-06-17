import {defineField, defineType} from 'sanity'
import {DocumentsIcon} from '@sanity/icons'

export const resourceCards = defineType({
  name: 'resourceCards',
  title: 'Resource Cards',
  type: 'object',
  icon: DocumentsIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subHeading',
      title: 'Section Sub Heading',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [{title: 'Normal', value: 'normal'}],
          lists: [],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
            ],
            annotations: [],
          },
        },
      ],
      description: 'Section sub heading with basic formatting support',
    }),
    defineField({
      name: 'selectedResources',
      title: 'Selected Resources',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [
            {type: 'article'},
            {type: 'collateral'},
            {type: 'caseStudy'},
            {type: 'whitepaper'},
            {type: 'ebook'},
            {type: 'webinar'},
            {type: 'event'},
          ],
          options: {
            filter: 'defined(slug.current)',
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(3),
      description: 'Select up to 3 resources to display',
    }),
    defineField({
      name: 'columns',
      title: 'Columns',
      type: 'number',
      description:
        'Optionally manually choose the number of cards to appear per row. Note: This will only affect desktop users.',
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'cta',
      description: 'Button call to action displayed below the resource cards',
    }),
    defineField({
      name: 'variant',
      title: 'Card Variant',
      type: 'string',
      options: {
        list: [
          {title: 'Standard (Vertical)', value: 'standard'},
          {title: 'Horizontal', value: 'horizontal'},
          {title: 'Full Width', value: 'fullWidth'},
        ],
      },
      initialValue: 'standard',
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      selectedResources: 'selectedResources',
      ctaText: 'cta.text',
    },
    prepare({title, selectedResources, ctaText}) {
      const count = selectedResources?.length || 0
      return {
        title: title || 'Resource Cards',
        subtitle: `${count} resource${count !== 1 ? 's' : ''}${ctaText ? ` • ${ctaText}` : ''}`,
      }
    },
  },
})

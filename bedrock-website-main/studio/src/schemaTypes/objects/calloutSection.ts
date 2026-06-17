import {defineField, defineType} from 'sanity'
import {ComponentIcon} from '@sanity/icons'

export const calloutSection = defineType({
  name: 'calloutSection',
  title: 'CTA Section',
  type: 'object',
  icon: ComponentIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Optional small label above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subheading',
      title: 'Subheading',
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
      description: 'Optional subheading below the heading',
    }),
    defineField({
      name: 'cta',
      title: 'Primary Call to Action',
      type: 'cta',
      initialValue: {
        enabled: true,
        color: 'light',
        variant: 'solid',
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'secondaryCta',
      title: 'Secondary Call to Action',
      type: 'cta',
      initialValue: {
        enabled: true,
        color: 'light',
        variant: 'outline',
      },
      description: 'Optional second button rendered next to the primary',
    }),
    defineField({
      name: 'backgroundColor',
      title: 'Background Color',
      type: 'string',
      options: {
        list: [
          {title: 'Brand Primary (purple)', value: 'brand-primary'},
          {title: 'Accent Lime', value: 'accent-lime'},
        ],
        layout: 'radio',
      },
      initialValue: 'brand-primary',
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      ctaText: 'cta.text',
    },
    prepare({title, ctaText}) {
      return {
        title: title || 'CTA Section',
        subtitle: ctaText || 'No CTA text',
      }
    },
  },
})

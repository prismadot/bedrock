import {defineField, defineType} from 'sanity'
import {BulbOutlineIcon} from '@sanity/icons'

export const featureSection = defineType({
  name: 'featureSection',
  title: 'Feature Section',
  type: 'object',
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Optional eyebrow displayed above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subHeading',
      title: 'Sub Heading',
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
      description: 'Sub heading with basic formatting support',
    }),
    defineField({
      name: 'input',
      title: 'Input boolean',
      type: 'boolean',
      description: 'Optional input to be included on this section',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'cta',
      title: 'CTA boolean',
      type: 'boolean',
      description: 'Optional CTA to be included on this section',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'ctaText',
      title: 'CTA Text',
      type: 'string',
      description: 'String to be included on this sections CTA, if enabled',
    }),
    defineField({
      name: 'variant',
      title: 'Section Variant',
      type: 'string',
      options: {
        list: [
          {title: 'Contained', value: 'contained'},
          {title: 'Full', value: 'full'},
        ],
      },
      initialValue: 'contained',
      description: 'Choose whether the image will be contained or full size',
    }),
    defineField({
      name: 'image',
      title: 'Resource Image',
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
      description: 'Image for the feature section',
    }),
  ],
  initialValue: {
    input: false,
    cta: false,
  },
  preview: {
    select: {
      title: 'heading',
      subtitle: 'label',
    },
    prepare({title, subtitle}) {
      return {
        title: title || 'Untitled Feature Section',
        subtitle: subtitle || 'Feature Section',
      }
    },
  },
})

import {defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons'

// Limited PortableText: single 'normal' style, inline marks only (strong, em),
// no lists or annotations. Multiple blocks render as line breaks via SectionHeading.
const limitedBlockContent = [
  {
    type: 'block',
    styles: [{title: 'Normal', value: 'normal'}],
    lists: [],
    marks: {
      decorators: [
        {title: 'Strong', value: 'strong'},
        {title: 'Italic', value: 'em'},
      ],
      annotations: [],
    },
  },
]

export const featureBreakdown = defineType({
  name: 'featureBreakdown',
  title: 'Feature Breakdown',
  type: 'object',
  icon: BlockElementIcon,
  description:
    'Centered stack: eyebrow + heading + subhead + body + CTA, full-width image below, and a strip of short callouts at the bottom.',
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Use Strong (bold) to mark portions of the heading that should render in brand-primary purple. Use new paragraphs for line breaks.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subheading',
      title: 'Subhead',
      type: 'array',
      of: limitedBlockContent,
      description: 'Supports bold + line breaks. Renders below the heading.',
    }),
    defineField({
      name: 'body',
      title: 'Body',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional body copy rendered below the subheading. When present, the subheading switches to light purple (accent-mist). Supports bold + line breaks.',
    }),
    defineField({
      name: 'cta',
      title: 'Primary CTA',
      type: 'cta',
    }),
    defineField({
      name: 'image',
      title: 'Image (desktop)',
      type: 'image',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
    defineField({
      name: 'mobileImage',
      title: 'Image (mobile)',
      type: 'image',
      description: 'Optional alternate image shown below the md: breakpoint',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
    defineField({
      name: 'callouts',
      title: 'Callouts (footer strip)',
      type: 'array',
      description: 'Up to 5 short statements displayed in a horizontal strip with vertical dividers',
      of: [{type: 'string'}],
      validation: (Rule) => Rule.max(5),
    }),
  ],
  preview: {
    select: {title: 'heading', media: 'image'},
    prepare({title, media}) {
      return {title: title || 'Feature Breakdown', subtitle: 'Feature Breakdown', media}
    },
  },
})

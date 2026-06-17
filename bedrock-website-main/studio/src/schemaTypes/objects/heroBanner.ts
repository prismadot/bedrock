import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'

export const heroBanner = defineType({
  name: 'heroBanner',
  title: 'Hero Banner',
  type: 'object',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subHeading',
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
              {title: 'Italic', value: 'em'},
            ],
            annotations: [],
          },
        },
      ],
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'cta',
      title: 'Call to Action',
      type: 'cta',
    }),
    defineField({
      name: 'headingSize',
      title: 'Heading Size',
      type: 'string',
      options: {
        list: [
          {title: 'H1 (Large)', value: 'h1'},
          {title: 'H2 (Medium - Solutions Header)', value: 'h2'},
        ],
        layout: 'radio',
      },
      initialValue: 'h1',
    }),
    defineField({
      name: 'compact',
      title: 'Compact Size',
      type: 'boolean',
      initialValue: false,
    }),
    defineField({
      name: 'backgroundImage',
      title: 'Background Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alt Text', type: 'string'}),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      subtitle: 'subHeading',
      compact: 'compact',
      headingSize: 'headingSize',
    },
    prepare({title, subtitle, compact, headingSize}) {
      const sizeLabel = headingSize === 'h2' ? 'H2' : 'H1'
      const compactLabel = compact ? ' • Compact' : ''
      return {
        title: title || 'Untitled Hero Banner',
        subtitle: `${(subtitle as any) || 'Hero Banner'} • ${sizeLabel}${compactLabel}`,
      }
    },
  },
})

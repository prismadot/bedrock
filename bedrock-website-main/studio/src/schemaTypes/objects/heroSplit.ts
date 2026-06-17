import {defineField, defineType} from 'sanity'
import {SplitHorizontalIcon} from '@sanity/icons'

export const heroSplit = defineType({
  name: 'heroSplit',
  title: 'Hero Split',
  type: 'object',
  icon: SplitHorizontalIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Optional label text displayed above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Main heading text for the hero section',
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
      description: 'Optional secondary heading displayed below the main heading - supports basic formatting',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 4,
      description: 'Optional description text displayed below the headings',
    }),
    defineField({
      name: 'image',
      title: 'Right Side Image',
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
      description: 'Image displayed on the right side of the hero section (desktop only)',
    }),
    defineField({
      name: 'backgroundImage',
      title: 'Background Image',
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
      description: 'Optional background image that covers the entire hero section',
    }),
    defineField({
      name: 'compact',
      title: 'Compact Layout',
      type: 'boolean',
      description: 'Use a more compact layout with reduced spacing and height',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      subtitle: 'subHeading',
      eyebrow: 'eyebrow',
      media: 'image',
    },
    prepare({title, subtitle, eyebrow, media}) {
      return {
        title: title || 'Untitled Hero Split',
        subtitle: eyebrow ? `${eyebrow} | ${subtitle || ''}` : subtitle || '',
        media,
      }
    },
  },
})
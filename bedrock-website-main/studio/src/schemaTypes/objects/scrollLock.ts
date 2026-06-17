import {defineField, defineType} from 'sanity'
import {ControlsIcon} from '@sanity/icons'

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

export const scrollLock = defineType({
  name: 'scrollLock',
  title: 'Scroll Lock (Auto-advancing Tabs)',
  type: 'object',
  icon: ControlsIcon,
  description:
    'Two-column auto-advancing tabbed reveal: left column lists section titles with progress bars, right column cross-fades a single image per active tab.',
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
      title: 'Subheading',
      type: 'array',
      of: limitedBlockContent,
    }),
    defineField({
      name: 'sections',
      title: 'Sections',
      type: 'array',
      validation: (Rule) => Rule.required().min(2).max(6),
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              description: '48px Headline (Founders Grotesk, neutral-800)',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Subhead',
              type: 'array',
              of: limitedBlockContent,
              description: '24px Subhead text in accent-mist, rendered below the title',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'features',
              title: 'Features',
              type: 'array',
              validation: (Rule) => Rule.max(10),
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'text',
                      title: 'Feature Text',
                      type: 'string',
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'style',
                      title: 'Style',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Normal', value: 'normal'},
                          {title: 'Bold', value: 'bold'},
                        ],
                        layout: 'radio',
                      },
                      initialValue: 'normal',
                    }),
                  ],
                  preview: {
                    select: {title: 'text', subtitle: 'style'},
                  },
                },
              ],
            }),
            defineField({
              name: 'image',
              title: 'Image',
              type: 'image',
              options: {hotspot: true},
              validation: (Rule) => Rule.required(),
              fields: [
                defineField({name: 'alt', title: 'Alt Text', type: 'string'}),
              ],
            }),
            defineField({
              name: 'cta',
              title: 'Call to Action',
              type: 'cta',
            }),
          ],
          preview: {
            select: {title: 'title', media: 'image'},
            prepare({title, media}: {title?: string; media?: any}) {
              return {title: title || 'Untitled section', media}
            },
          },
        },
      ],
    }),
    defineField({
      name: 'sectionSize',
      title: 'Section Size',
      type: 'string',
      options: {
        list: [
          {title: 'Small', value: 'sm'},
          {title: 'Medium', value: 'md'},
          {title: 'Large', value: 'lg'},
        ],
        layout: 'radio',
      },
      initialValue: 'md',
    }),
    defineField({
      name: 'theme',
      title: 'Theme',
      type: 'string',
      options: {
        list: [
          {title: 'Light', value: 'light'},
          {title: 'Dark', value: 'dark'},
        ],
        layout: 'radio',
      },
      initialValue: 'dark',
    }),
  ],
  preview: {
    select: {title: 'heading', sections: 'sections'},
    prepare({title, sections}) {
      const count = sections?.length || 0
      return {
        title: title || 'Scroll Lock',
        subtitle: `${count} section${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

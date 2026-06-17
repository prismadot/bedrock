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

export const solutionsGrid = defineType({
  name: 'solutionsGrid',
  title: 'Solutions Grid',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional heading above the cards. Use Strong (bold) to mark portions that render in brand-primary purple. Use new paragraphs for line breaks.',
    }),
    defineField({
      name: 'subheading',
      title: 'Sub Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional subheading below the heading. Supports bold + line breaks.',
    }),
    defineField({
      name: 'labelText',
      title: 'Label text',
      type: 'string',
      description: 'Optional label to be displayed above the heading',
    }),
    defineField({
      name: 'solutions',
      title: 'Solutions',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Solution Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'subhead',
              title: 'Subhead',
              type: 'string',
              description: 'Optional 24px white subhead, rendered between title and description',
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 4,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'cardIcon',
              title: 'Card Icon',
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
              description: 'Icon for the solution card',
            }),
            defineField({
              name: 'cta',
              title: 'Learn More CTA',
              type: 'cta',
              description: 'Call to action for the "Learn more" button',
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'description',
              media: 'cardIcon',
            },
            prepare({title, subtitle, media}) {
              return {
                title: title || 'Untitled Solution',
                subtitle: subtitle ? `${subtitle.substring(0, 60)}...` : 'No description',
                media,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(9),
    }),
  ],
  preview: {
    select: {
      solutions: 'solutions',
    },
    prepare({solutions}) {
      const count = solutions?.length || 0
      const firstSolution = solutions?.[0]?.title
      return {
        title: firstSolution ? `Solutions Grid: ${firstSolution}` : 'Solutions Grid',
        subtitle: `${count} solution${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

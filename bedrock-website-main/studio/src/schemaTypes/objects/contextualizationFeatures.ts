import {defineField, defineType} from 'sanity'
import {DatabaseIcon} from '@sanity/icons'

export const contextualizationFeatures = defineType({
  name: 'contextualizationFeatures',
  title: 'Contextualization Features',
  type: 'object',
  icon: DatabaseIcon,
  fields: [
    defineField({
      name: 'sections',
      title: 'Feature Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'heading',
              title: 'Section Heading',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Section Description',
              type: 'array',
              of: [
                {
                  type: 'block',
                  styles: [{title: 'Normal', value: 'normal'}],
                  lists: [],
                  marks: {
                    decorators: [
                      {title: 'Bold', value: 'strong'},
                      {title: 'Italic', value: 'em'},
                    ],
                    annotations: [
                      {
                        title: 'URL',
                        name: 'link',
                        type: 'object',
                        fields: [
                          {
                            title: 'URL',
                            name: 'href',
                            type: 'url',
                            validation: (Rule) => Rule.required(),
                          },
                          {
                            title: 'Open in new tab',
                            name: 'blank',
                            type: 'boolean',
                            initialValue: true,
                          },
                        ],
                      },
                    ],
                  },
                },
              ],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'cards',
              title: 'Feature Cards',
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
                      rows: 3,
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'icon',
                      title: 'Feature Icon',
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
                      description: 'Icon for the feature section',
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'title',
                      subtitle: 'description',
                    },
                    prepare({title, subtitle}) {
                      return {
                        title: title || 'Untitled Card',
                        subtitle: subtitle ? `${subtitle.substring(0, 50)}...` : 'No description',
                      }
                    },
                  },
                },
              ],
              validation: (Rule) => Rule.required().min(1).max(4),
            }),
          ],
          preview: {
            select: {
              title: 'heading',
              cards: 'cards',
            },
            prepare({title, cards}) {
              const count = cards?.length || 0
              return {
                title: title || 'Untitled Section',
                subtitle: `${count} card${count !== 1 ? 's' : ''}`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      sections: 'sections',
    },
    prepare({sections}) {
      const count = sections?.length || 0
      const firstSection = sections?.[0]?.heading
      return {
        title: firstSection ? `Features: ${firstSection}` : 'Contextualization Features',
        subtitle: `${count} section${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

import {defineField, defineType} from 'sanity'
import {ImageIcon} from '@sanity/icons'

export const graphicSection = defineType({
  name: 'graphicSection',
  title: 'Graphic Section',
  type: 'object',
  icon: ImageIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Name used for internal identification',
    }),
    defineField({
      name: 'graphic',
      title: 'Graphic',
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
      description: 'Graphic to be displayed on the section',
    }),
    defineField({
      name: 'hotspots',
      title: 'Interactive Hotspots',
      type: 'array',
      description: 'Click on the image to add interactive hotspots with tooltips',
      of: [
        {
          type: 'object',
          name: 'hotspot',
          title: 'Hotspot',
          fields: [
            defineField({
              name: 'title',
              title: 'Title',
              type: 'string',
              description: 'Optional title for the tooltip',
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              description: 'Content to display in the tooltip',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'x',
              title: 'X Position',
              type: 'number',
              hidden: true,
            }),
            defineField({
              name: 'y',
              title: 'Y Position',
              type: 'number',
              hidden: true,
            }),
          ],
          preview: {
            select: {
              title: 'title',
              description: 'description',
            },
            prepare({title, description}) {
              return {
                title: title || 'Hotspot',
                subtitle: description ? description.substring(0, 50) + '...' : 'No description',
              }
            },
          },
        },
      ],
      options: {
        imageHotspot: {
          imagePath: 'graphic',
          // Since the image is in the same object, we use pathRoot: 'parent'
          pathRoot: 'parent',
        },
      },
    }),
  ],
  preview: {
    select: {
      name: 'name',
    },
    prepare({name}) {
      return {
        title: name || 'Untitled Graphic Section',
      }
    },
  },
})

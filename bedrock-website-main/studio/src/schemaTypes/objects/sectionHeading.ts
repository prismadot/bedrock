import {defineField, defineType} from 'sanity'
import {TextIcon} from '@sanity/icons'

export const sectionHeading = defineType({
  name: 'sectionHeading',
  title: 'Section Heading',
  type: 'object',
  icon: TextIcon,
  fields: [
    defineField({
      name: 'enabled',
      title: 'Enable Section Heading',
      type: 'boolean',
      description: 'Toggle to show or hide the section heading',
      initialValue: true,
    }),
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Optional text to be displayed on a label above the heading',
      hidden: ({parent}) => !parent?.enabled,
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Main heading text',
      validation: (Rule) => Rule.custom((value, context) => {
        const parent = context.parent as {enabled?: boolean}
        if (parent?.enabled && !value) {
          return 'Heading is required when section heading is enabled'
        }
        return true
      }),
      hidden: ({parent}) => !parent?.enabled,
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
              {title: 'Italic', value: 'em'},
            ],
            annotations: [],
          },
        },
      ],
      description: 'Optional descriptive text below the heading - supports basic formatting',
      hidden: ({parent}) => !parent?.enabled,
    }),
    defineField({
      name: 'align',
      title: 'Alignment',
      type: 'string',
      options: {
        list: [
          {title: 'Center', value: 'center'},
          {title: 'Left', value: 'left'},
        ],
      },
      initialValue: 'center',
      description: 'Text alignment for the section heading',
      hidden: ({parent}) => !parent?.enabled,
    }),
  ],
  preview: {
    select: {
      title: 'heading',
      subtitle: 'subheading',
      eyebrow: 'eyebrow',
      enabled: 'enabled',
    },
    prepare({title, subtitle, eyebrow, enabled}) {
      if (!enabled) {
        return {
          title: 'Section Heading (Disabled)',
          subtitle: 'Toggle is off - section heading will not display',
        }
      }
      return {
        title: title || 'Untitled Section Heading',
        subtitle: eyebrow ? `${eyebrow} | ${subtitle || ''}` : subtitle || '',
      }
    },
  },
})
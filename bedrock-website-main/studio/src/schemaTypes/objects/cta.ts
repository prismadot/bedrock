import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons'

/**
 * Reusable Call to Action (CTA) object for buttons and action links.
 * Used across hero banners, headers, footers, and other components.
 *
 * This object provides a consistent interface for action elements that
 * use the Button component with link functionality.
 */

export const cta = defineType({
  name: 'cta',
  title: 'Call to Action',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'enabled',
      title: 'Show CTA',
      type: 'boolean',
      initialValue: true,
      description: 'Toggle to show or hide this call-to-action',
    }),
    defineField({
      name: 'text',
      title: 'Button Text',
      type: 'string',
      description: 'The text displayed on the button',
      hidden: ({parent}) => !parent?.enabled,
      validation: (rule) =>
        rule.custom((value, context: any) => {
          if (context.parent?.enabled && !value) {
            return 'Button text is required when CTA is enabled'
          }
          return true
        }),
    }),
    defineField({
      name: 'link',
      title: 'Button Link',
      type: 'link',
      description: 'Where the button should link to',
      hidden: ({parent}) => !parent?.enabled,
      validation: (rule) =>
        rule.custom((value, context: any) => {
          if (context.parent?.enabled && !value) {
            return 'Button link is required when CTA is enabled'
          }
          return true
        }),
    }),
    defineField({
      name: 'color',
      title: 'Button Color',
      type: 'string',
      options: {
        list: [
          {title: 'Primary', value: 'primary'},
          {title: 'Accent', value: 'accent'},
          {title: 'Light', value: 'light'},
        ],
        layout: 'radio',
      },
      initialValue: 'primary',
      description: 'The color scheme for the button',
      hidden: ({parent}) => !parent?.enabled,
    }),
    defineField({
      name: 'variant',
      title: 'Button Style',
      type: 'string',
      options: {
        list: [
          {title: 'Solid (Filled)', value: 'solid'},
          {title: 'Outline (Border only)', value: 'outline'},
          {title: 'Transparent', value: 'transparent'},
        ],
        layout: 'radio',
      },
      initialValue: 'solid',
      description: 'The visual style of the button',
      hidden: ({parent}) => !parent?.enabled,
    }),
  ],
  preview: {
    select: {
      enabled: 'enabled',
      text: 'text',
      color: 'color',
      variant: 'variant',
    },
    prepare({enabled, text, color, variant}) {
      if (!enabled) {
        return {
          title: 'CTA (Disabled)',
          subtitle: 'Not shown to users',
        }
      }

      const colorLabel = color === 'accent' ? 'Accent' : color === 'light' ? 'Light' : 'Primary'
      const variantLabel = variant === 'outline' ? 'Outline' : 'Solid'

      return {
        title: text || 'Call to Action',
        subtitle: `${colorLabel} • ${variantLabel}`,
      }
    },
  },
})

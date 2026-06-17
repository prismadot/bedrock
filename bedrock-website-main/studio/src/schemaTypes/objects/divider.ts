import {defineField, defineType} from 'sanity'
import {SquareIcon} from '@sanity/icons'

export const divider = defineType({
  name: 'divider',
  title: 'Divider',
  type: 'object',
  icon: SquareIcon,
  fields: [
    defineField({
      name: 'variant',
      title: 'Divider Style',
      type: 'string',
      options: {
        list: [
          {title: 'Subtle', value: 'subtle'},
          {title: 'Default', value: 'default'},
          {title: 'Bold', value: 'bold'},
          {title: 'Gradient', value: 'gradient'},
        ],
        layout: 'radio',
      },
      initialValue: 'subtle',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'spacing',
      title: 'Spacing',
      type: 'string',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Small', value: 'small'},
          {title: 'Medium', value: 'medium'},
          {title: 'Large', value: 'large'},
          {title: 'Extra Large', value: 'xlarge'},
        ],
        layout: 'dropdown',
      },
      initialValue: 'medium',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'fullWidth',
      title: 'Full Width',
      type: 'boolean',
      description: 'Whether the divider should span the full width of its container',
      initialValue: true,
    }),
    defineField({
      name: 'maxWidth',
      title: 'Max Width',
      type: 'string',
      options: {
        list: [
          {title: 'None', value: 'none'},
          {title: 'Small (640px)', value: 'sm'},
          {title: 'Medium (768px)', value: 'md'},
          {title: 'Large (1024px)', value: 'lg'},
          {title: 'Extra Large (1280px)', value: 'xl'},
          {title: '2XL (1536px)', value: '2xl'},
        ],
        layout: 'dropdown',
      },
      description: 'Maximum width constraint for the divider',
      hidden: ({parent}) => parent?.fullWidth === false,
    }),
  ],
  preview: {
    select: {
      variant: 'variant',
      spacing: 'spacing',
      fullWidth: 'fullWidth',
    },
    prepare({variant, spacing, fullWidth}) {
      const variantLabel = variant ? variant.charAt(0).toUpperCase() + variant.slice(1) : 'Subtle'
      const spacingLabel = spacing ? spacing.charAt(0).toUpperCase() + spacing.slice(1) : 'Medium'
      const widthLabel = fullWidth ? 'Full Width' : 'Constrained'

      return {
        title: `Divider (${variantLabel})`,
        subtitle: `${spacingLabel} spacing • ${widthLabel}`,
      }
    },
  },
})

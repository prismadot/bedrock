import {defineField, defineType} from 'sanity'
import {CogIcon} from '@sanity/icons'

export const contactInfo = defineType({
  name: 'contactInfo',
  title: 'Contact info',
  type: 'object',
  icon: CogIcon,
  fields: [
    defineField({
      name: 'address',
      title: 'Address',
      type: 'object',
      fields: [
        defineField({
          name: 'street',
          title: 'Street Address',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'suite',
          title: 'Suite/Unit',
          type: 'string',
        }),
        defineField({
          name: 'city',
          title: 'City',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'state',
          title: 'State',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
        defineField({
          name: 'zipCode',
          title: 'ZIP Code',
          type: 'string',
          validation: (Rule) => Rule.required(),
        }),
      ],
    }),
    defineField({
      name: 'email',
      title: 'Contact Email',
      type: 'email',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'phone',
      title: 'Phone Number',
      type: 'string',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'email',
      subtitle: 'phone',
    },
    prepare({title, subtitle}) {
      return {
        title: title || 'Untitled Contact Info',
        subtitle: subtitle || 'Contact Info',
      }
    },
  },
})

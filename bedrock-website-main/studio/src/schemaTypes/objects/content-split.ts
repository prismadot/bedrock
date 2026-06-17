import {defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons'

export const contentSplit = defineType({
  name: 'contentSplit',
  title: 'Content Split',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
    }),
    defineField({
      name: 'addTagline',
      title: 'Add Tagline',
      type: 'boolean',
      description: 'Optionally display a tagline below the Description',
    }),
    defineField({
      name: 'tagline',
      title: 'Tagline',
      type: 'string',
      description: 'Tagline displayed below the Description',
      hidden: ({parent}) => !parent?.addTagline,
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
      description: 'Optional background image for the hero section',
    }),
    defineField({
      name: 'addCta',
      title: 'Add CTA Button',
      type: 'boolean',
      description: 'Optionally display a Button below the Description and/or Tagline',
    }),
    defineField({
      name: 'buttonText',
      title: 'Button Text',
      type: 'string',
      hidden: ({parent}) => !parent?.addCta,
    }),
    defineField({
      name: 'buttonLink',
      title: 'Button Link',
      type: 'url',
      description: 'Link for the button',
      hidden: ({parent}) => !parent?.addCta,
    }),
    defineField({
      name: 'layout',
      title: 'Hero Layout',
      type: 'string',
      description: 'Choose the layout for the hero section',
      options: {
        list: [
          {title: 'Standard (Text Left)', value: 'standard'},
          {title: 'Reversed (Text Right)', value: 'Reversed'},
        ],
      },
    }),
    defineField({
      name: 'mediaType',
      title: 'Media Type',
      type: 'string',
      options: {
        list: [
          {title: 'Image Upload', value: 'image'},
          {title: 'Image URL', value: 'imageUrl'},
        ],
        layout: 'dropdown',
      },
      initialValue: 'image',
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      description: 'Upload image',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Important for SEO and accessibility.',
        },
      ],
      hidden: ({parent}) => parent?.mediaType !== 'image',
    }),
    defineField({
      name: 'mediaUrl',
      title: 'Media URL',
      type: 'url',
      description: 'External image URL',
      hidden: ({parent}) => !(parent?.mediaType === 'imageUrl'),
    }),
  ],
  validation: (Rule) =>
    Rule.custom((doc) => {
      const {heading, subHeading, description} = doc || {}

      if (!heading && !subHeading && !description) {
        return 'At least one of Heading, Sub Heading, or Description is required'
      }

      return true
    }),
  initialValue: {
    addTagline: false,
    addCta: false,
    layout: 'standard',
  },
  preview: {
    select: {
      heading: 'heading',
      subHeading: 'subHeading',
      description: 'description',
      media: 'image',
      legacyMedia: 'mediaFile',
    },
    prepare({heading, subHeading, description, media, legacyMedia}) {
      return {
        title: heading || subHeading || description,
        subtitle: 'Content split section',
        media: media || legacyMedia,
      }
    },
  },
})

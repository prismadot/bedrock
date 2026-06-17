import {defineField, defineType} from 'sanity'
import {BlockElementIcon} from '@sanity/icons'

export const heroMedia = defineType({
  name: 'heroMedia',
  title: 'Hero Media',
  type: 'object',
  icon: BlockElementIcon,
  fields: [
    defineField({
      name: 'eyebrow',
      title: 'Eyebrow',
      type: 'string',
      description: 'Optional small label above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
    }),
    defineField({
      name: 'headingSize',
      title: 'Heading Size',
      type: 'string',
      options: {
        list: [
          {title: 'H1 (Large)', value: 'h1'},
          {title: 'H2 (Medium)', value: 'h2'},
        ],
        layout: 'radio',
      },
      initialValue: 'h1',
      description: 'Choose the heading size for this hero',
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
      description: 'Sub heading with basic formatting support',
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
      name: 'textLink',
      title: 'Inline Text Link',
      type: 'link',
      description: 'Optional inline link (e.g. "Learn more") shown between body and buttons',
    }),
    defineField({
      name: 'cta',
      title: 'Primary Call to Action',
      type: 'cta',
      description: 'Optional primary call-to-action button',
    }),
    defineField({
      name: 'secondaryCta',
      title: 'Secondary Call to Action',
      type: 'cta',
      description: 'Optional second button rendered next to the primary',
    }),
    defineField({
      name: 'footerLinks',
      title: 'Footer Link Strip',
      type: 'array',
      description: 'Optional horizontal strip of up to 5 links rendered below the media',
      of: [{type: 'link'}],
      validation: (Rule) => Rule.max(5),
    }),
    defineField({
      name: 'mediaType',
      title: 'Media Type',
      type: 'string',
      options: {
        list: [
          {title: 'Image Upload', value: 'image'},
          {title: 'Video Upload', value: 'video'},
          {title: 'Image URL', value: 'imageUrl'},
          {title: 'Video URL (e.g. YouTube)', value: 'videoUrl'},
          {title: 'Lottie Animation', value: 'lottie'},
          {title: 'Form', value: 'form'},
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
      name: 'mobileImage',
      title: 'Mobile Image',
      type: 'image',
      description: 'Optional alternate image shown below the md: breakpoint. Falls back to the main image if not set.',
      options: {
        hotspot: true,
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
        },
      ],
      hidden: ({parent}) => parent?.mediaType !== 'image' && parent?.mediaType !== 'lottie',
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'file',
      description: 'Upload video file',
      options: {
        accept: 'video/*',
      },
      hidden: ({parent}) => parent?.mediaType !== 'video',
    }),
    defineField({
      name: 'videoPosterTime',
      title: 'Video Poster Time (seconds)',
      type: 'number',
      description: 'Time in seconds to show as the initial video frame (e.g., 5 for 5 seconds). Leave empty to use first frame.',
      validation: (Rule) => Rule.min(0),
      hidden: ({parent}) => parent?.mediaType !== 'video',
    }),
    defineField({
      name: 'mediaUrl',
      title: 'Media URL',
      type: 'url',
      description: 'External image or video URL',
      hidden: ({parent}) => !(parent?.mediaType === 'imageUrl' || parent?.mediaType === 'videoUrl'),
    }),
    defineField({
      name: 'formReference',
      title: 'Form',
      type: 'reference',
      to: [{ type: 'form' }],
      description: 'Select a form to display in the media section',
      hidden: ({parent}) => parent?.mediaType !== 'form',
    }),
    defineField({
      name: 'lottieAsset',
      title: 'Lottie Animation File',
      type: 'file',
      description: 'Upload a Lottie JSON animation file',
      options: {
        accept: '.json',
      },
      hidden: ({parent}) => parent?.mediaType !== 'lottie',
    }),
    defineField({
      name: 'lottieLoop',
      title: 'Loop Animation',
      type: 'boolean',
      description: 'Whether the Lottie animation should loop continuously',
      initialValue: true,
      hidden: ({parent}) => parent?.mediaType !== 'lottie',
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
    mediaType: 'image',
  },
  preview: {
    select: {
      heading: 'heading',
      subHeading: 'subHeading',
      description: 'description',
      media: 'image',
    },
    prepare({heading, subHeading, description, media}) {
      return {
        title: heading || subHeading || description,
        subtitle: 'Hero media section',
        media: media,
      }
    },
  },
})
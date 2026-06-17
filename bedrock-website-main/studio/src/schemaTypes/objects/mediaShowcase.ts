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

export const mediaShowcase = defineType({
  name: 'mediaShowcase',
  title: 'Media Showcase',
  type: 'object',
  icon: BlockElementIcon,
  description:
    'Centered stack: eyebrow + heading + subhead + description + CTAs, with media (image, video, or lottie) below. Radial purple glow at top-center on navy base.',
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
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional body copy rendered below the subheading. When present, the subheading switches to light purple (accent-mist). Supports bold + line breaks.',
    }),
    defineField({
      name: 'cta',
      title: 'Primary CTA',
      type: 'cta',
    }),
    defineField({
      name: 'secondaryCta',
      title: 'Secondary CTA',
      type: 'cta',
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
          {title: 'None', value: 'none'},
        ],
        layout: 'dropdown',
      },
      initialValue: 'lottie',
    }),
    defineField({
      name: 'image',
      title: 'Image',
      type: 'image',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alt Text', type: 'string'}),
      ],
      hidden: ({parent}) => parent?.mediaType !== 'image',
    }),
    defineField({
      name: 'mobileImage',
      title: 'Mobile Image',
      type: 'image',
      description: 'Optional alternate image shown below the md: breakpoint.',
      options: {hotspot: true},
      fields: [
        defineField({name: 'alt', title: 'Alt Text', type: 'string'}),
      ],
      hidden: ({parent}) =>
        parent?.mediaType !== 'image' && parent?.mediaType !== 'lottie',
    }),
    defineField({
      name: 'video',
      title: 'Video',
      type: 'file',
      options: {accept: 'video/*'},
      hidden: ({parent}) => parent?.mediaType !== 'video',
    }),
    defineField({
      name: 'mediaUrl',
      title: 'Media URL',
      type: 'url',
      hidden: ({parent}) =>
        !(parent?.mediaType === 'imageUrl' || parent?.mediaType === 'videoUrl'),
    }),
    defineField({
      name: 'lottieAsset',
      title: 'Lottie Animation File',
      type: 'file',
      options: {accept: '.json'},
      hidden: ({parent}) => parent?.mediaType !== 'lottie',
    }),
    defineField({
      name: 'lottieLoop',
      title: 'Loop Lottie',
      type: 'boolean',
      initialValue: true,
      hidden: ({parent}) => parent?.mediaType !== 'lottie',
    }),
  ],
  validation: (Rule) =>
    Rule.custom((doc) => {
      const {heading, subheading, description} = (doc as any) || {}
      if (!heading && !subheading && !description) {
        return 'At least one of Heading, Subheading, or Description is required'
      }
      return true
    }),
  initialValue: {
    mediaType: 'lottie',
    lottieLoop: true,
  },
  preview: {
    select: {
      title: 'heading',
      mediaType: 'mediaType',
      media: 'image',
    },
    prepare({title, mediaType, media}) {
      return {
        title: title || 'Media Showcase',
        subtitle: `Media Showcase • ${mediaType || 'no media'}`,
        media,
      }
    },
  },
})

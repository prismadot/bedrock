import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons'

export const metadata = defineType({
  name: 'metadata',
  title: 'Metadata',
  type: 'object',
  icon: DocumentIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'SEO title for the page (recommended: ~60 characters)',
      validation: (Rule) =>
        Rule.required().max(80).warning('Keep title under 80 characters for optimal SEO'),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Meta description for SEO and social sharing (recommended: 150-160 characters)',
      rows: 3,
      validation: (Rule) =>
        Rule.max(160).warning('Keep description under 160 characters for optimal SEO'),
    }),
    defineField({
      name: 'ogImage',
      title: 'Open Graph Image',
      type: 'image',
      description: 'Image displayed when shared on social media. Recommended size: 1200x630px',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Important for accessibility and SEO',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.ogImage as any)?.asset?._ref && !alt) {
                return 'Alt text is required when image is provided'
              }
              return true
            })
          },
        }),
      ],
    }),
    defineField({
      name: 'ogTitle',
      title: 'Open Graph Title',
      type: 'string',
      description: 'Custom title for social media sharing (optional, defaults to main title)',
      validation: (Rule) => Rule.max(60).warning('Keep OG title under 60 characters'),
    }),
    defineField({
      name: 'ogDescription',
      title: 'Open Graph Description',
      type: 'text',
      description:
        'Custom description for social media sharing (optional, defaults to main description)',
      rows: 2,
      validation: (Rule) => Rule.max(160).warning('Keep OG description under 160 characters'),
    }),
    defineField({
      name: 'noIndex',
      title: 'Hide from Search Engines',
      type: 'boolean',
      description: 'Prevent search engines from indexing this page',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      title: 'title',
      description: 'description',
      ogImage: 'ogImage',
    },
    prepare({title, description, ogImage}) {
      return {
        title: title || 'No title set',
        subtitle: description ? `${description.substring(0, 50)}...` : 'No description',
        media: ogImage || DocumentIcon,
      }
    },
  },
})

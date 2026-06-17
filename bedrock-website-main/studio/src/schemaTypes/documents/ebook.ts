import {BookIcon} from '@sanity/icons'
import {format, parseISO} from 'date-fns'
import {defineField, defineType} from 'sanity'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Ebook schema for educational content.
 * Primarily PDF-based with optional portable text for additional context.
 */

export const ebook = defineType({
  name: 'ebook',
  title: 'Ebook',
  icon: BookIcon,
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'media',
      title: 'Media & Files',
    },
    {
      name: 'publishing',
      title: 'Publishing',
    },
    {
      name: 'metadata',
      title: 'Metadata',
    },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'A slug is required for the ebook to show up in the preview',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
      group: 'publishing',
    }),
    defineField({
      name: 'excerpt',
      title: 'Description',
      type: 'text',
      description: 'Brief description of the ebook',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'content',
      title: 'Additional Content',
      type: 'blockContent',
      description: 'Optional additional content or context about the ebook',
      group: 'content',
    }),
    defineField({
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Important for SEO and accessibility.',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.coverImage as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        },
      ],
      validation: (rule) => rule.required(),
      group: 'media',
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Image',
      type: 'image',
      description: 'Large banner image for the detail page. If not provided, cover image or fallback will be used.',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        {
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Important for SEO and accessibility.',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.heroImage as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        },
      ],
      group: 'media',
    }),
    defineField({
      name: 'downloadFile',
      title: 'Ebook PDF',
      type: 'file',
      description: 'PDF file of the ebook',
      options: {
        accept: '.pdf',
      },
      validation: (rule) => rule.required(),
      group: 'media',
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      to: [{type: 'person'}],
      description: 'Author of the ebook',
      group: 'publishing',
    }),
    defineField({
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
      validation: (rule) => rule.required(),
      group: 'publishing',
      options: {
        displayTimeZone: 'America/Los_Angeles'
      },
    }),
    defineField({
      name: 'pageCount',
      title: 'Page Count',
      type: 'number',
      description: 'Number of pages in the ebook',
      validation: (rule) => rule.min(1),
      group: 'content',
    }),
    defineField({
      name: 'readingTime',
      title: 'Reading Time (minutes)',
      type: 'number',
      description: 'Estimated reading time in minutes',
      validation: (rule) => rule.min(1),
      group: 'content',
    }),
    defineField({
      name: 'chapters',
      title: 'Chapter Outline',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'title',
              title: 'Chapter Title',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'description',
              title: 'Chapter Description',
              type: 'text',
            },
          ],
        },
      ],
      description: 'Optional chapter outline for the ebook',
      group: 'content',
    }),
    defineField({
      name: 'isGated',
      title: 'Gated Content',
      type: 'boolean',
      description: 'Require form submission to access this ebook',
      initialValue: true,
      group: 'publishing',
    }),
    defineField({
      name: 'gatedForm',
      title: 'Gated Form',
      type: 'reference',
      to: [{type: 'form'}],
      description: 'Form to show before granting access to gated content',
      hidden: ({document}) => !document?.isGated,
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.isGated && !value) {
          return 'A form is required for gated content'
        }
        return true
      }),
      group: 'publishing',
    }),
    defineField({
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{type: 'string'}],
      description: 'Tags for categorizing and filtering ebooks',
      options: {
        layout: 'tags',
      },
      group: 'content',
    }),
    // AI Summary for search results
    {
      ...aiSummaryField,
      group: 'metadata',
    },
    defineField({
      name: 'metadata',
      title: 'SEO & Social Media',
      type: 'metadata',
      description: 'Search engine optimization and social media sharing settings',
      group: 'metadata',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      authorFirstName: 'author.firstName',
      authorLastName: 'author.lastName',
      publishedAt: 'publishedAt',
      media: 'coverImage',
      isGated: 'isGated',
      pageCount: 'pageCount',
    },
    prepare({title, media, authorFirstName, authorLastName, publishedAt, isGated, pageCount}) {
      const subtitles = [
        'Ebook',
        isGated && '🔒 Gated',
        pageCount && `${pageCount} pages`,
        authorFirstName && authorLastName && `by ${authorFirstName} ${authorLastName}`,
        publishedAt && `${format(parseISO(publishedAt), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return {title, media, subtitle: subtitles.join(' • ')}
    },
  },
})
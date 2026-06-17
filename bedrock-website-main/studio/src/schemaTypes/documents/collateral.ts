import {DocumentIcon} from '@sanity/icons'
import {format, parseISO} from 'date-fns'
import {defineField, defineType} from 'sanity'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Collateral schema for marketing materials like datasheets, infographics, and one-pagers.
 * Primarily PDF-based content with optional portable text.
 */

export const collateral = defineType({
  name: 'collateral',
  title: 'Collateral',
  icon: DocumentIcon,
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
      description: 'A slug is required for the collateral to show up in the preview',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
      group: 'publishing',
    }),
    defineField({
      name: 'collateralType',
      title: 'Collateral Type',
      type: 'string',
      options: {
        list: [
          {title: 'Data Sheet', value: 'datasheet'},
          {title: 'Infographic', value: 'infographic'},
          {title: 'One-Pager', value: 'one-pager'},
        ],
      },
      initialValue: 'datasheet',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'excerpt',
      title: 'Description',
      type: 'text',
      description: 'Brief description shown in listings and previews',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'content',
      title: 'Additional Content',
      type: 'blockContent',
      description: 'Optional additional content or description',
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
      title: 'Download File',
      type: 'file',
      description: 'PDF or other file for download',
      options: {
        accept: '.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.png,.jpg,.jpeg,.svg',
      },
      validation: (rule) => rule.required(),
      group: 'media',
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
      name: 'isGated',
      title: 'Gated Content',
      type: 'boolean',
      description: 'Require form submission to access this collateral',
      initialValue: false,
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
      description: 'Tags for categorizing and filtering collateral',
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
      publishedAt: 'publishedAt',
      media: 'coverImage',
      collateralType: 'collateralType',
      isGated: 'isGated',
    },
    prepare({title, media, publishedAt, collateralType, isGated}) {
      const subtitles = [
        collateralType && `${collateralType.charAt(0).toUpperCase() + collateralType.slice(1).replace('-', ' ')}`,
        isGated && '🔒 Gated',
        publishedAt && `${format(parseISO(publishedAt), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return {title, media, subtitle: subtitles.join(' • ')}
    },
  },
})
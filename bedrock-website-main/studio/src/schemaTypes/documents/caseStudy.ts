import {CaseIcon} from '@sanity/icons'
import {format, parseISO} from 'date-fns'
import {defineField, defineType} from 'sanity'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Case Study schema for customer success stories.
 * Structured content with customer information and results.
 */

export const caseStudy = defineType({
  name: 'caseStudy',
  title: 'Case Study',
  icon: CaseIcon,
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'customer',
      title: 'Customer Info',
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
      description: 'A slug is required for the case study to show up in the preview',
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
      title: 'Summary',
      type: 'text',
      description: 'Brief summary of the case study',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'challenge',
      title: 'Challenge',
      type: 'blockContent',
      description: 'What challenge did the customer face?',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'solution',
      title: 'Solution',
      type: 'blockContent',
      description: 'How did you solve their challenge?',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'results',
      title: 'Results',
      type: 'blockContent',
      description: 'What were the outcomes and results?',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'customerName',
      title: 'Customer Name',
      type: 'string',
      description: 'Name of the customer/company',
      validation: (rule) => rule.required(),
      group: 'customer',
    }),
    defineField({
      name: 'customerIndustry',
      title: 'Customer Industry',
      type: 'string',
      description: 'Industry the customer operates in',
      group: 'customer',
    }),
    defineField({
      name: 'customerSize',
      title: 'Customer Size',
      type: 'string',
      description: 'Size of the customer organization',
      options: {
        list: [
          {title: 'Startup (1-10 employees)', value: 'startup'},
          {title: 'Small Business (11-50 employees)', value: 'small'},
          {title: 'Medium Business (51-250 employees)', value: 'medium'},
          {title: 'Large Enterprise (250+ employees)', value: 'large'},
        ],
      },
      group: 'customer',
    }),
    defineField({
      name: 'customerLogo',
      title: 'Customer Logo',
      type: 'image',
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
      group: 'customer',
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
      group: 'content',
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
      group: 'content',
    }),
    defineField({
      name: 'keyMetrics',
      title: 'Key Metrics',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'metric',
              title: 'Metric',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'value',
              title: 'Value',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'description',
              title: 'Description',
              type: 'text',
            },
          ],
        },
      ],
      description: 'Key metrics and improvements achieved',
      group: 'content',
    }),
    defineField({
      name: 'testimonial',
      title: 'Customer Testimonial',
      type: 'object',
      fields: [
        {
          name: 'quote',
          title: 'Quote',
          type: 'text',
          validation: (rule) => rule.required(),
        },
        {
          name: 'author',
          title: 'Author Name',
          type: 'string',
          validation: (rule) => rule.required(),
        },
        {
          name: 'title',
          title: 'Author Title',
          type: 'string',
          validation: (rule) => rule.required(),
        },
        {
          name: 'photo',
          title: 'Author Photo',
          type: 'image',
          options: {
            hotspot: true,
          },
        },
      ],
      description: 'Customer testimonial and quote',
      group: 'customer',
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
      description: 'Require form submission to access this case study',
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
      description: 'Tags for categorizing and filtering case studies',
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
      customerName: 'customerName',
      publishedAt: 'publishedAt',
      media: 'coverImage',
      isGated: 'isGated',
    },
    prepare({title, media, customerName, publishedAt, isGated}) {
      const subtitles = [
        'Case Study',
        isGated && '🔒 Gated',
        customerName && `${customerName}`,
        publishedAt && `${format(parseISO(publishedAt), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return {title, media, subtitle: subtitles.join(' • ')}
    },
  },
})
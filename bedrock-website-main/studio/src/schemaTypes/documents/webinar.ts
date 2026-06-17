import {PlayIcon} from '@sanity/icons'
import {format, parseISO} from 'date-fns'
import {defineField, defineType} from 'sanity'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Webinar schema for educational sessions.
 * Supports both self-hosted videos and external URLs with portable text content.
 */

export const webinar = defineType({
  name: 'webinar',
  title: 'Webinar',
  icon: PlayIcon,
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'media',
      title: 'Media & Links',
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
      description: 'A slug is required for the webinar to show up in the preview',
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
      description: 'Brief description of the webinar',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'content',
      title: 'Webinar Content',
      type: 'blockContent',
      description: 'Detailed description of the webinar including agenda, key takeaways, learning objectives, and any additional information',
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
      name: 'webinarType',
      title: 'Webinar Type',
      type: 'string',
      options: {
        list: [
          {title: 'Upcoming (Live)', value: 'upcoming'},
          {title: 'On-Demand (Recorded)', value: 'on-demand'},
        ],
      },
      initialValue: 'on-demand',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'scheduledAt',
      title: 'Scheduled Date & Time',
      type: 'datetime',
      description: 'When the webinar is scheduled (for upcoming) or was recorded (for on-demand)',
      validation: (rule) => rule.required(),
      group: 'publishing',
      options: {
        displayTimeZone: 'America/Los_Angeles'
      },
    }),
    defineField({
      name: 'videoFile',
      title: 'Video File',
      type: 'file',
      description: 'Self-hosted video file (MP4, MOV, etc.)',
      options: {
        accept: '.mp4,.mov,.avi,.webm',
      },
      hidden: ({document}) => Boolean(!document?.videoFile && document?.externalVideoUrl),
      group: 'media',
    }),
    defineField({
      name: 'externalVideoUrl',
      title: 'External Video URL',
      type: 'url',
      description: 'External link to video (YouTube, Vimeo, etc.)',
      hidden: ({document}) => Boolean(!document?.externalVideoUrl && document?.videoFile),
      group: 'media',
    }),
    defineField({
      name: 'registrationUrl',
      title: 'Registration URL',
      type: 'url',
      description: 'External registration link (for upcoming webinars)',
      hidden: ({document}) => document?.webinarType !== 'upcoming',
      group: 'media',
    }),
    defineField({
      name: 'presenters',
      title: 'Presenters',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'person'}],
        },
      ],
      description: 'People presenting in this webinar',
      group: 'content',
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
      description: 'Require form submission to access this webinar',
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
      description: 'Tags for categorizing and filtering webinars',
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
      scheduledAt: 'scheduledAt',
      media: 'coverImage',
      webinarType: 'webinarType',
      isGated: 'isGated',
    },
    prepare({title, media, scheduledAt, webinarType, isGated}) {
      const subtitles = [
        'Webinar',
        webinarType && `${webinarType.charAt(0).toUpperCase() + webinarType.slice(1).replace('-', ' ')}`,
        isGated && '🔒 Gated',
        scheduledAt && `${format(parseISO(scheduledAt), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return {title, media, subtitle: subtitles.join(' • ')}
    },
  },
})
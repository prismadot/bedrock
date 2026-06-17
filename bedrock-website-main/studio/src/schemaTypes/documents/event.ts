import {CalendarIcon} from '@sanity/icons'
import {format, parseISO} from 'date-fns'
import {defineField, defineType} from 'sanity'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Unified Event schema supporting both single events and multi-event structures.
 * Single events: Traditional standalone events
 * Multi events: Events containing multiple sub-events (e.g., conferences with sessions)
 */

export const event = defineType({
  name: 'event',
  title: 'Event',
  icon: CalendarIcon,
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'structure',
      title: 'Event Structure',
    },
    {
      name: 'details',
      title: 'Event Details',
    },
    {
      name: 'subEvents',
      title: 'Sub-Events',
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
    // Basic Content Fields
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
      description: 'A slug is required for the event to show up in the preview',
      options: {
        source: 'title',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
      group: 'publishing',
    }),
    defineField({
      name: 'breadcrumbTitle',
      title: 'Breadcrumb Title',
      type: 'string',
      description: 'Optional custom title for breadcrumb display (use for special formatting like "AWS re:Invent 2025"). If not set, the slug will be auto-formatted.',
      group: 'publishing',
    }),
    defineField({
      name: 'excerpt',
      title: 'Description',
      type: 'text',
      description: 'Brief description of the event',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'content',
      title: 'Additional Content',
      type: 'blockContent',
      description: 'Additional content about the event',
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

    // Event Structure Configuration
    defineField({
      name: 'eventStructure',
      title: 'Event Structure',
      type: 'string',
      options: {
        list: [
          {title: 'Single Event', value: 'single'},
          {title: 'Multi Event (with sub-events)', value: 'multi'},
        ],
        layout: 'radio',
      },
      initialValue: 'single',
      validation: (rule) => rule.required(),
      group: 'structure',
      description: 'Choose whether this is a standalone event or contains multiple sub-events',
    }),

    // Single Event Type (only for single events)
    defineField({
      name: 'eventType',
      title: 'Event Type',
      type: 'string',
      options: {
        list: [
          {title: 'Conference', value: 'conference'},
          {title: 'Workshop', value: 'workshop'},
          {title: 'Meetup', value: 'meetup'},
          {title: 'Trade Show', value: 'trade-show'},
          {title: 'Seminar', value: 'seminar'},
          {title: 'Talk', value: 'talk'},
          {title: 'Session', value: 'session'},
          {title: 'Networking', value: 'networking'},
          {title: 'Social', value: 'social'},
          {title: 'Podcast', value: 'podcast'},
          {title: 'Other', value: 'other'},
        ],
      },
      initialValue: 'conference',
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.eventStructure === 'single' && !value) {
          return 'Event type is required for single events'
        }
        return true
      }),
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'structure',
    }),

    // Multi Event Category (only for multi events)
    defineField({
      name: 'multiEventCategory',
      title: 'Multi Event Category',
      type: 'string',
      options: {
        list: [
          {title: 'Conference', value: 'conference'},
          {title: 'Trade Show', value: 'trade-show'},
          {title: 'Summit', value: 'summit'},
          {title: 'Convention', value: 'convention'},
          {title: 'Festival', value: 'festival'},
          {title: 'Series', value: 'series'},
          {title: 'Other', value: 'other'},
        ],
      },
      initialValue: 'conference',
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.eventStructure === 'multi' && !value) {
          return 'Category is required for multi events'
        }
        return true
      }),
      hidden: ({document}) => document?.eventStructure === 'single',
      group: 'structure',
    }),

    // Common Event Details
    defineField({
      name: 'eventDate',
      title: 'Event Date & Time',
      type: 'datetime',
      description: 'When the event takes place (for multi events, this is the start of the event period)',
      validation: (rule) => rule.required(),
      group: 'details',
      options: {
        displayTimeZone: 'America/Los_Angeles'
      },
    }),
    defineField({
      name: 'endDate',
      title: 'End Date & Time',
      type: 'datetime',
      description: 'When the event ends',
      group: 'details',
      options: {
        displayTimeZone: 'America/Los_Angeles'
      },
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'object',
      fields: [
        {
          name: 'type',
          title: 'Event Format',
          type: 'string',
          options: {
            list: [
              {title: 'In-Person', value: 'in-person'},
              {title: 'Virtual/Online', value: 'virtual'},
              {title: 'Hybrid', value: 'hybrid'},
            ],
          },
          initialValue: 'in-person',
          validation: (rule) => rule.required(),
        },
        {
          name: 'venue',
          title: 'Venue Name',
          type: 'string',
          hidden: ({parent}) => parent?.type === 'virtual',
        },
        {
          name: 'address',
          title: 'Address',
          type: 'text',
          hidden: ({parent}) => parent?.type === 'virtual',
        },
        {
          name: 'city',
          title: 'City',
          type: 'string',
          hidden: ({parent}) => parent?.type === 'virtual',
        },
        {
          name: 'country',
          title: 'Country',
          type: 'string',
          hidden: ({parent}) => parent?.type === 'virtual',
        },
        {
          name: 'virtualPlatform',
          title: 'Virtual Platform',
          type: 'string',
          hidden: ({parent}) => parent?.type === 'in-person',
        },
      ],
      validation: (rule) => rule.required(),
      group: 'details',
    }),

    // Single Event Specific Fields
    defineField({
      name: 'registrationUrl',
      title: 'Registration URL',
      type: 'url',
      description: 'Link to event registration',
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'details',
    }),
    defineField({
      name: 'capacity',
      title: 'Event Capacity',
      type: 'number',
      description: 'Maximum number of attendees',
      validation: (rule) => rule.min(1),
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'details',
    }),
    defineField({
      name: 'speakers',
      title: 'Speakers',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'person'}],
        },
      ],
      description: 'People speaking at this event',
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'details',
    }),
    defineField({
      name: 'agenda',
      title: 'Agenda',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'time',
              title: 'Time',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'title',
              title: 'Session Title',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'description',
              title: 'Session Description',
              type: 'text',
            },
            {
              name: 'speaker',
              title: 'Speaker',
              type: 'reference',
              to: [{type: 'person'}],
            },
          ],
          preview: {
            select: {
              time: 'time',
              title: 'title',
              speakerName: 'speaker.firstName',
              speakerLastName: 'speaker.lastName',
            },
            prepare({time, title, speakerName, speakerLastName}) {
              const speaker = speakerName && speakerLastName ? `${speakerName} ${speakerLastName}` : '';
              return {
                title: `${time} - ${title}`,
                subtitle: speaker,
              }
            },
          },
        },
      ],
      description: 'Event schedule and agenda',
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'details',
    }),

    // Sub-Event Page Toggle (only for multi events)
    defineField({
      name: 'enableSubEventPages',
      title: 'Enable Sub-Event Detail Pages',
      type: 'boolean',
      description: 'When enabled, each sub-event gets its own detail page with a "View Details" button. When disabled, sub-events are displayed only on the parent event page with no individual pages.',
      initialValue: true,
      hidden: ({document}) => document?.eventStructure === 'single',
      group: 'subEvents',
    }),

    // Multi Event Sub-Events
    defineField({
      name: 'subEvents',
      title: 'Sub-Events',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'title',
              title: 'Event Title',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'slug',
              title: 'URL Slug',
              type: 'string',
              description: 'Used for nested URLs (e.g., /black-hat-2025/data-governance-talk)',
              validation: (rule) => rule.required().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
                name: 'slug',
                invert: false
              }),
            },
            {
              name: 'excerpt',
              title: 'Description',
              type: 'text',
              validation: (rule) => rule.required(),
            },
            {
              name: 'eventType',
              title: 'Event Type',
              type: 'string',
              options: {
                list: [
                  {title: 'Talk', value: 'talk'},
                  {title: 'Session', value: 'session'},
                  {title: 'Workshop', value: 'workshop'},
                  {title: 'Networking', value: 'networking'},
                  {title: 'Social', value: 'social'},
                  {title: 'Podcast', value: 'podcast'},
                  {title: 'Seminar', value: 'seminar'},
                  {title: 'Other', value: 'other'},
                ],
              },
              initialValue: 'talk',
              validation: (rule) => rule.required(),
            },
            {
              name: 'eventDate',
              title: 'Event Date & Time',
              type: 'datetime',
              validation: (rule) => rule.required(),
              options: {
                displayTimeZone: 'America/Los_Angeles'
              },
            },
            {
              name: 'endDate',
              title: 'End Date & Time',
              type: 'datetime',
              options: {
                displayTimeZone: 'America/Los_Angeles'
              },
            },
            {
              name: 'location',
              title: 'Location Override',
              type: 'object',
              description: 'Leave empty to use parent event location',
              fields: [
                {
                  name: 'type',
                  title: 'Event Format',
                  type: 'string',
                  options: {
                    list: [
                      {title: 'In-Person', value: 'in-person'},
                      {title: 'Virtual/Online', value: 'virtual'},
                      {title: 'Hybrid', value: 'hybrid'},
                    ],
                  },
                },
                {
                  name: 'venue',
                  title: 'Venue Name',
                  type: 'string',
                },
                {
                  name: 'address',
                  title: 'Address',
                  type: 'text',
                },
                {
                  name: 'city',
                  title: 'City',
                  type: 'string',
                },
                {
                  name: 'country',
                  title: 'Country',
                  type: 'string',
                },
                {
                  name: 'virtualPlatform',
                  title: 'Virtual Platform',
                  type: 'string',
                },
              ],
            },
            {
              name: 'registrationUrl',
              title: 'Registration URL',
              type: 'url',
              description: 'Link to event registration',
            },
            {
              name: 'isGated',
              title: 'Gated Content',
              type: 'boolean',
              description: 'Require form submission to access this sub-event',
              initialValue: false,
            },
            {
              name: 'gatedForm',
              title: 'Gated Form',
              type: 'reference',
              to: [{type: 'form'}],
              description: 'Form to show before granting access to this sub-event',
              hidden: ({parent}) => !parent?.isGated,
              validation: (rule) => rule.custom((value, context) => {
                if (context.parent?.isGated && !value) {
                  return 'A form is required for gated sub-events'
                }
                return true
              }),
            },
            {
              name: 'speakers',
              title: 'Speakers',
              type: 'array',
              of: [
                {
                  type: 'reference',
                  to: [{type: 'person'}],
                },
              ],
            },
            {
              name: 'agenda',
              title: 'Agenda',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    {
                      name: 'time',
                      title: 'Time',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    },
                    {
                      name: 'title',
                      title: 'Session Title',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    },
                    {
                      name: 'description',
                      title: 'Session Description',
                      type: 'text',
                    },
                    {
                      name: 'speaker',
                      title: 'Speaker',
                      type: 'reference',
                      to: [{type: 'person'}],
                    },
                  ],
                },
              ],
            },
            {
              name: 'coverImage',
              title: 'Cover Image (Optional)',
              type: 'image',
              description: 'Leave empty to use parent event cover image',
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
            },
          ],
          preview: {
            select: {
              title: 'title',
              eventType: 'eventType',
              eventDate: 'eventDate',
              isGated: 'isGated',
            },
            prepare({title, eventType, eventDate, isGated}) {
              const subtitles = [
                eventType && `${eventType.charAt(0).toUpperCase() + eventType.slice(1)}`,
                isGated && '🔒 Gated',
                eventDate && `${format(parseISO(eventDate), 'LLL d, yyyy')}`,
              ].filter(Boolean)

              return {
                title,
                subtitle: subtitles.join(' • '),
              }
            },
          },
        },
      ],
      description: 'Individual events within this multi-event structure',
      hidden: ({document}) => document?.eventStructure === 'single',
      group: 'subEvents',
    }),

    // Common Fields
    defineField({
      name: 'sponsors',
      title: 'Sponsors',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            {
              name: 'name',
              title: 'Sponsor Name',
              type: 'string',
              validation: (rule) => rule.required(),
            },
            {
              name: 'logo',
              title: 'Sponsor Logo',
              type: 'image',
              options: {
                hotspot: true,
              },
              validation: (rule) => rule.required(),
            },
            {
              name: 'url',
              title: 'Sponsor Website',
              type: 'url',
            },
            {
              name: 'tier',
              title: 'Sponsorship Tier',
              type: 'string',
              options: {
                list: [
                  {title: 'Platinum', value: 'platinum'},
                  {title: 'Gold', value: 'gold'},
                  {title: 'Silver', value: 'silver'},
                  {title: 'Bronze', value: 'bronze'},
                  {title: 'Partner', value: 'partner'},
                ],
              },
              initialValue: 'bronze',
            },
          ],
          preview: {
            select: {
              title: 'name',
              media: 'logo',
              tier: 'tier',
            },
            prepare({title, media, tier}) {
              return {
                title,
                media,
                subtitle: tier ? `${tier.charAt(0).toUpperCase() + tier.slice(1)} Sponsor` : 'Sponsor',
              }
            },
          },
        },
      ],
      description: 'Event sponsors and partners',
      group: 'details',
    }),

    // Publishing Fields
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
      description: 'Require form submission to access this event (for single events only)',
      initialValue: false,
      hidden: ({document}) => document?.eventStructure === 'multi',
      group: 'publishing',
    }),
    defineField({
      name: 'gatedForm',
      title: 'Gated Form',
      type: 'reference',
      to: [{type: 'form'}],
      description: 'Form to show before granting access to gated content',
      hidden: ({document}) => !document?.isGated || document?.eventStructure === 'multi',
      validation: (rule) => rule.custom((value, context) => {
        if (context.document?.isGated && context.document?.eventStructure === 'single' && !value) {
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
      description: 'Tags for categorizing and filtering events',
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
      eventDate: 'eventDate',
      media: 'coverImage',
      eventStructure: 'eventStructure',
      eventType: 'eventType',
      multiEventCategory: 'multiEventCategory',
      isGated: 'isGated',
      location: 'location',
      subEventsCount: 'subEvents',
    },
    prepare({title, media, eventDate, eventStructure, eventType, multiEventCategory, isGated, location, subEventsCount}) {
      const typeLabel = eventStructure === 'multi' 
        ? multiEventCategory && `${multiEventCategory.charAt(0).toUpperCase() + multiEventCategory.slice(1).replace('-', ' ')}`
        : eventType && `${eventType.charAt(0).toUpperCase() + eventType.slice(1).replace('-', ' ')}`

      const subtitles = [
        typeLabel,
        eventStructure === 'multi' && subEventsCount?.length > 0 && `${subEventsCount.length} event${subEventsCount.length !== 1 ? 's' : ''}`,
        location?.type && `${location.type.charAt(0).toUpperCase() + location.type.slice(1).replace('-', ' ')}`,
        isGated && '🔒 Gated',
        eventDate && `${format(parseISO(eventDate), 'LLL d, yyyy')}`,
      ].filter(Boolean)

      return {
        title, 
        media, 
        subtitle: subtitles.join(' • ')
      }
    },
  },
})
import {defineField, defineType} from 'sanity'
import {BellIcon} from '@sanity/icons'

/**
 * Intent-based popup schema. Define popups that appear based on user intent.
 * Used for educational content discovery and engagement.
 */

export const popup = defineType({
  name: 'intentPopup',
  title: 'Intent-Based Popup',
  type: 'document',
  icon: BellIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Popup Title',
      type: 'string',
      description: 'Main heading for the popup notification',
      validation: (Rule) => Rule.required().max(60),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Supporting text that explains the value proposition',
      validation: (Rule) => Rule.required().max(150),
    }),
    defineField({
      name: 'targetIntent',
      title: 'Target Intent',
      type: 'reference',
      to: [{type: 'intent'}],
      description: 'Which user intent should trigger this popup',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'actionText',
      title: 'Action Button Text',
      type: 'string',
      description: 'Text for the action button in the popup',
      validation: (Rule) => Rule.required().max(25),
    }),
    defineField({
      name: 'actionUrl',
      title: 'Action URL',
      type: 'url',
      description: 'Where the action button should link to',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'timing',
      title: 'Timing Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'delay',
          title: 'Delay (seconds)',
          type: 'number',
          description: 'How many seconds to wait before showing this popup',
          validation: (Rule) => Rule.required().min(1).max(300),
          initialValue: 10,
        }),
        defineField({
          name: 'duration',
          title: 'Display Duration (seconds)',
          type: 'number',
          description: 'How long the popup should stay visible',
          validation: (Rule) => Rule.min(3).max(30),
          initialValue: 8,
        }),
      ],
    }),
    defineField({
      name: 'cooldown',
      title: 'Cooldown Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'minutes',
          title: 'Cooldown Period (minutes)',
          type: 'number',
          description: 'How long to wait before showing this popup again',
          validation: (Rule) => Rule.min(1).max(1440), // Max 24 hours
          initialValue: 10,
        }),
        defineField({
          name: 'globalCooldown',
          title: 'Global Cooldown',
          type: 'boolean',
          description: 'Apply cooldown across all popups (not just this one)',
          initialValue: false,
        }),
      ],
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'number',
      description: 'Higher numbers show first (if multiple popups match)',
      validation: (Rule) => Rule.min(1).max(10),
      initialValue: 5,
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Turn this popup on/off',
      initialValue: true,
    }),
    defineField({
      name: 'targeting',
      title: 'Advanced Targeting',
      type: 'object',
      fields: [
        defineField({
          name: 'maxShows',
          title: 'Maximum Shows per User',
          type: 'number',
          description: 'Maximum times this popup can be shown to the same user',
          validation: (Rule) => Rule.min(1).max(100),
          initialValue: 3,
        }),
        defineField({
          name: 'sessionLimit',
          title: 'Session Limit',
          type: 'number',
          description: 'Maximum shows per browser session',
          validation: (Rule) => Rule.min(1).max(10),
          initialValue: 1,
        }),
        defineField({
          name: 'intentConfidenceMin',
          title: 'Minimum Intent Confidence',
          type: 'number',
          description: 'Minimum confidence score (0-1) required to show popup',
          validation: (Rule) => Rule.min(0).max(1),
          initialValue: 0.7,
        }),
      ],
    }),
    defineField({
      name: 'analytics',
      title: 'Analytics Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'trackingId',
          title: 'Tracking ID',
          type: 'string',
          description: 'Unique ID for analytics tracking (auto-generated if empty)',
        }),
        defineField({
          name: 'conversionGoal',
          title: 'Conversion Goal',
          type: 'string',
          description: 'What action constitutes a conversion for this popup',
        }),
        defineField({
          name: 'campaignName',
          title: 'Campaign Name',
          type: 'string',
          description: 'Campaign this popup belongs to (for grouping analytics)',
        }),
      ],
    }),
    defineField({
      name: 'design',
      title: 'Design Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'emoji',
          title: 'Emoji/Icon',
          type: 'string',
          description: 'Emoji or icon to show in the popup title',
          validation: (Rule) => Rule.max(4),
        }),
        defineField({
          name: 'style',
          title: 'Popup Style',
          type: 'string',
          options: {
            list: [
              {title: 'Default', value: 'default'},
              {title: 'Success (Green)', value: 'success'},
              {title: 'Info (Blue)', value: 'info'},
              {title: 'Warning (Orange)', value: 'warning'},
            ],
          },
          initialValue: 'default',
        }),
      ],
    }),
  ],
  preview: {
    select: {
      title: 'title',
      intentName: 'targetIntent.name',
      isActive: 'isActive',
      priority: 'priority',
      delay: 'timing.delay',
    },
    prepare(selection) {
      const {title, intentName, isActive, priority, delay} = selection
      return {
        title: title,
        subtitle: `Intent: ${intentName || 'None'} • Delay: ${delay}s • Priority: ${priority} ${!isActive ? '• INACTIVE' : ''}`,
        media: BellIcon,
      }
    },
  },
  orderings: [
    {
      title: 'Priority (High to Low)',
      name: 'priorityDesc',
      by: [{field: 'priority', direction: 'desc'}],
    },
    {
      title: 'Intent',
      name: 'intent',
      by: [{field: 'targetIntent.name', direction: 'asc'}],
    },
    {
      title: 'Delay (Fast to Slow)',
      name: 'delayAsc',
      by: [{field: 'timing.delay', direction: 'asc'}],
    },
  ],
})

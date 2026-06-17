import {defineField, defineType} from 'sanity'
import {ComponentIcon} from '@sanity/icons'

/**
 * Intent-based callout schema. Define callouts that appear based on user intent.
 * Used for conversion-focused CTAs and personalized actions.
 */

export const callout = defineType({
  name: 'callout',
  title: 'Intent-Based Callout',
  type: 'document',
  icon: ComponentIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Callout Title',
      type: 'string',
      description: 'Main heading for the callout',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'Supporting text that explains the value proposition',
      validation: (Rule) => Rule.required().max(200),
    }),
    defineField({
      name: 'targetIntent',
      title: 'Target Intent',
      type: 'reference',
      to: [{type: 'intent'}],
      description: 'Which user intent should trigger this callout',
    }),
    defineField({
      name: 'cta',
      title: 'Primary CTA',
      type: 'link',
      description: 'Main action button with full linking options (pages, resources, external URLs, etc.)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'secondaryCta',
      title: 'Secondary CTA (Optional)',
      type: 'link',
      description: 'Optional secondary action button',
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'number',
      description: 'Higher numbers show first (if multiple callouts match)',
      validation: (Rule) => Rule.min(1).max(10),
      initialValue: 5,
    }),
    defineField({
      name: 'isActive',
      title: 'Active',
      type: 'boolean',
      description: 'Turn this callout on/off',
      initialValue: true,
    }),
    defineField({
      name: 'fallbackCallout',
      title: 'Show as Fallback',
      type: 'boolean',
      description: 'Show this callout when no user intent is detected',
      initialValue: false,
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
          description: 'What action constitutes a conversion for this callout',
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
    },
    prepare(selection) {
      const {title, intentName, isActive, priority} = selection
      return {
        title: title,
        subtitle: `Intent: ${intentName || 'None'} • Priority: ${priority} ${!isActive ? '• INACTIVE' : ''}`,
        media: ComponentIcon,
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
  ],
})

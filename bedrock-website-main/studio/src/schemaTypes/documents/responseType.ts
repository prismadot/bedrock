import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons'

/**
 * Response Type schema for AI Assistant.
 * Defines different types of responses the AI can generate based on query patterns.
 * Replaces hard-coded summary types with flexible, admin-manageable configuration.
 */

export const responseType = defineType({
  name: 'responseType',
  title: 'AI Response Type',
  type: 'document',
  icon: TagIcon,
  groups: [
    {
      name: 'definition',
      title: 'Type Definition',
      default: true,
    },
    {
      name: 'patterns',
      title: 'Pattern Matching',
    },
    {
      name: 'behavior',
      title: 'Response Behavior',
    },
  ],
  fields: [
    defineField({
      name: 'key',
      title: 'Type Key',
      type: 'string',
      description: 'Unique identifier for this response type (e.g., "technical", "product")',
      validation: (Rule) =>
        Rule.required()
          .regex(/^[a-z][a-zA-Z0-9]*$/, {
            name: 'camelCase',
            invert: false,
          })
          .error('Must be camelCase, starting with lowercase letter'),
      group: 'definition',
    }),
    defineField({
      name: 'label',
      title: 'Display Label',
      type: 'string',
      description: 'Human-readable name for this response type',
      validation: (Rule) => Rule.required(),
      group: 'definition',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      rows: 3,
      description: 'Explain when this response type should be used',
      group: 'definition',
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'number',
      description: 'Higher priority types are evaluated first (1-100)',
      initialValue: 50,
      validation: (Rule) => Rule.required().min(1).max(100),
      group: 'definition',
    }),
    defineField({
      name: 'patterns',
      title: 'Query Patterns',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'pattern',
              title: 'Pattern',
              type: 'string',
              description: 'Regex pattern to match queries (e.g., "what is|explain|overview")',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'weight',
              title: 'Confidence Weight',
              type: 'number',
              description: 'Weight for this pattern (0-1). Higher = more confident match',
              initialValue: 0.8,
              validation: (Rule) => Rule.required().min(0).max(1),
            }),
            defineField({
              name: 'description',
              title: 'Pattern Description',
              type: 'string',
              description: 'Explain what this pattern matches',
            }),
          ],
          preview: {
            select: {
              pattern: 'pattern',
              weight: 'weight',
              description: 'description',
            },
            prepare({pattern, weight, description}) {
              return {
                title: pattern,
                subtitle: `Weight: ${weight} ${description ? `• ${description}` : ''}`,
              }
            },
          },
        },
      ],
      description: 'Patterns that trigger this response type',
      validation: (Rule) => Rule.required().min(1),
      group: 'patterns',
    }),
    defineField({
      name: 'negativePatterns',
      title: 'Exclusion Patterns',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'pattern',
              title: 'Exclusion Pattern',
              type: 'string',
              description: 'Regex pattern that prevents this type from matching',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'string',
              description: 'Explain why this pattern excludes',
            }),
          ],
          preview: {
            select: {
              pattern: 'pattern',
              description: 'description',
            },
            prepare({pattern, description}) {
              return {
                title: `NOT: ${pattern}`,
                subtitle: description || 'Exclusion pattern',
              }
            },
          },
        },
      ],
      description: 'Patterns that prevent this response type from being selected',
      group: 'patterns',
    }),
    defineField({
      name: 'minimumQueryLength',
      title: 'Minimum Query Length',
      type: 'number',
      description: 'Minimum character length for queries to match this type',
      initialValue: 3,
      validation: (Rule) => Rule.min(1).max(100),
      group: 'patterns',
    }),
    defineField({
      name: 'confidenceThreshold',
      title: 'Confidence Threshold',
      type: 'number',
      description: 'Minimum confidence score (0-1) required to use this response type',
      initialValue: 0.7,
      validation: (Rule) => Rule.required().min(0).max(1),
      group: 'behavior',
    }),
    defineField({
      name: 'defaultTemplate',
      title: 'Default Response Template',
      type: 'text',
      rows: 4,
      description:
        'Default template when no specific template matches. Supports {{query}}, {{results}}, {{resultCount}}',
      group: 'behavior',
    }),
    defineField({
      name: 'fallbackBehavior',
      title: 'Fallback Behavior',
      type: 'string',
      options: {
        list: [
          {title: 'Use Default Template', value: 'useDefault'},
          {title: 'Skip This Type', value: 'skip'},
          {title: 'Use General Type', value: 'useGeneral'},
        ],
        layout: 'radio',
      },
      initialValue: 'useDefault',
      description: 'What to do when confidence is below threshold',
      group: 'behavior',
    }),
    defineField({
      name: 'analytics',
      title: 'Analytics Configuration',
      type: 'object',
      fields: [
        defineField({
          name: 'trackingEnabled',
          title: 'Enable Tracking',
          type: 'boolean',
          initialValue: true,
        }),
        defineField({
          name: 'eventCategory',
          title: 'Event Category',
          type: 'string',
          description: 'Analytics event category for this response type',
        }),
      ],
      group: 'behavior',
    }),
    defineField({
      name: 'enabled',
      title: 'Enabled',
      type: 'boolean',
      description: 'Whether this response type is active',
      initialValue: true,
      group: 'definition',
    }),
  ],
  preview: {
    select: {
      key: 'key',
      label: 'label',
      enabled: 'enabled',
      priority: 'priority',
      patternCount: 'patterns.length',
    },
    prepare({key, label, enabled, priority, patternCount}) {
      const status = enabled ? '✅' : '❌'
      const patterns = patternCount
        ? `${patternCount} pattern${patternCount !== 1 ? 's' : ''}`
        : 'No patterns'

      return {
        title: `${status} ${label}`,
        subtitle: `Key: ${key} • Priority: ${priority} • ${patterns}`,
        media: TagIcon,
      }
    },
  },
  orderings: [
    {
      title: 'Priority',
      name: 'priorityDesc',
      by: [
        {field: 'priority', direction: 'desc'},
        {field: 'label', direction: 'asc'},
      ],
    },
    {
      title: 'Key',
      name: 'keyAsc',
      by: [{field: 'key', direction: 'asc'}],
    },
    {
      title: 'Status',
      name: 'enabledDesc',
      by: [
        {field: 'enabled', direction: 'desc'},
        {field: 'priority', direction: 'desc'},
      ],
    },
  ],
})

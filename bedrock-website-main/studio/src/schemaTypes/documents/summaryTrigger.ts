import {defineField, defineType} from 'sanity'
import {SparklesIcon} from '@sanity/icons'

/**
 * Summary Trigger schema for intelligent summary activation.
 * Defines when and how summaries should be generated based on user queries.
 */

export const summaryTrigger = defineType({
  name: 'summaryTrigger',
  title: 'Summary Trigger',
  type: 'document',
  icon: SparklesIcon,
  groups: [
    {
      name: 'trigger',
      title: 'Trigger Configuration',
      default: true,
    },
    {
      name: 'actions',
      title: 'Actions & Next Steps',
    },
    {
      name: 'settings',
      title: 'Settings',
    },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Trigger Name',
      type: 'string',
      description: 'Descriptive name for this trigger',
      validation: (Rule) => Rule.required(),
      group: 'trigger',
    }),
    defineField({
      name: 'pattern',
      title: 'Primary Pattern',
      type: 'string',
      description: 'Main pattern to match for summary generation',
      validation: (Rule) => Rule.required(),
      group: 'trigger',
    }),
    defineField({
      name: 'additionalPatterns',
      title: 'Additional Patterns',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'pattern',
              title: 'Pattern',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'operator',
              title: 'Operator',
              type: 'string',
              options: {
                list: [
                  {title: 'AND - Must also match', value: 'AND'},
                  {title: 'OR - Alternative match', value: 'OR'},
                  {title: 'NOT - Must not match', value: 'NOT'},
                ],
              },
              initialValue: 'OR',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'weight',
              title: 'Weight',
              type: 'number',
              description: 'Importance of this pattern (0-1)',
              initialValue: 0.5,
              validation: (Rule) => Rule.min(0).max(1),
            }),
          ],
          preview: {
            select: {
              pattern: 'pattern',
              operator: 'operator',
              weight: 'weight',
            },
            prepare({pattern, operator, weight}) {
              return {
                title: `${operator}: ${pattern}`,
                subtitle: `Weight: ${weight}`,
              }
            },
          },
        },
      ],
      description: 'Additional patterns with logical operators for complex matching',
      group: 'trigger',
    }),
    defineField({
      name: 'responseType',
      title: 'Response Type',
      type: 'reference',
      to: [{type: 'responseType'}],
      description: 'The type of response this trigger generates',
      validation: (Rule) => Rule.required(),
      group: 'trigger',
    }),
    // Keep legacy field for backward compatibility during migration
    defineField({
      name: 'summaryType',
      title: 'Summary Type (Legacy)',
      type: 'string',
      options: {
        list: [
          {title: 'Product Features', value: 'product'},
          {title: 'Technical Implementation', value: 'technical'},
          {title: 'Comparison & Evaluation', value: 'comparison'},
          {title: 'General Information', value: 'general'},
        ],
      },
      hidden: true, // Hide but keep for migration
      group: 'trigger',
    }),
    defineField({
      name: 'trainingText',
      title: 'Training Text',
      type: 'text',
      rows: 5,
      description:
        'Keywords and phrases that should trigger this summary type. Used for AI matching.',
      validation: (Rule) => Rule.required(),
      group: 'trigger',
    }),
    defineField({
      name: 'enabled',
      title: 'Enabled',
      type: 'boolean',
      description: 'Whether this trigger is active',
      initialValue: true,
      group: 'settings',
    }),
    defineField({
      name: 'contextAwareness',
      title: 'Context Awareness',
      type: 'object',
      fields: [
        defineField({
          name: 'considerIntent',
          title: 'Consider User Intent',
          type: 'boolean',
          description: 'Factor in detected user intent when matching',
          initialValue: true,
        }),
        defineField({
          name: 'considerPreviousQueries',
          title: 'Consider Previous Queries',
          type: 'boolean',
          description: 'Look at query history for better matching',
          initialValue: false,
        }),
        defineField({
          name: 'requiredIntents',
          title: 'Required Intents',
          type: 'array',
          of: [{type: 'reference', to: [{type: 'intent'}]}],
          description: 'Only trigger if user has one of these intents',
        }),
      ],
      group: 'trigger',
    }),
    defineField({
      name: 'minimumResults',
      title: 'Minimum Results Required',
      type: 'number',
      description: 'Minimum number of search results required to show summary',
      initialValue: 1,
      validation: (Rule) => Rule.required().min(0).max(10),
      group: 'settings',
    }),
    defineField({
      name: 'confidenceThreshold',
      title: 'Confidence Threshold',
      type: 'number',
      description: 'Minimum confidence score (0-1) to activate this trigger',
      initialValue: 0.7,
      validation: (Rule) => Rule.required().min(0).max(1),
      group: 'settings',
    }),
    defineField({
      name: 'nextSteps',
      title: 'Suggested Next Steps',
      type: 'array',
      of: [{type: 'link'}],
      description: 'Action buttons to display with the summary. Uses the standard link type with all available options (pages, resources, solutions, external URLs, etc.)',
      group: 'actions',
    }),
    defineField({
      name: 'customPrompt',
      title: 'Custom AI Prompt',
      type: 'text',
      rows: 4,
      description: 'Optional custom prompt for AI summary generation. Leave empty to use default.',
      group: 'actions',
    }),
    defineField({
      name: 'analytics',
      title: 'Analytics Tracking',
      type: 'object',
      fields: [
        {
          name: 'trackingEnabled',
          type: 'boolean',
          title: 'Enable Tracking',
          initialValue: true,
        },
        {
          name: 'category',
          type: 'string',
          title: 'Analytics Category',
          description: 'Category for analytics events',
        },
        {
          name: 'label',
          type: 'string',
          title: 'Analytics Label',
          description: 'Label for analytics events',
        },
      ],
      group: 'settings',
    }),
  ],
  preview: {
    select: {
      title: 'name',
      pattern: 'pattern',
      responseTypeLabel: 'responseType.label',
      enabled: 'enabled',
      stepsCount: 'nextSteps.length',
      additionalPatternsCount: 'additionalPatterns.length',
    },
    prepare({title, pattern, responseTypeLabel, enabled, stepsCount, additionalPatternsCount}) {
      const status = enabled ? '✅' : '❌'
      const typeLabel = responseTypeLabel || 'No type'
      const steps = stepsCount ? `${stepsCount} actions` : 'No actions'
      const patterns = additionalPatternsCount ? ` (+${additionalPatternsCount})` : ''

      return {
        title: `${status} ${title}`,
        subtitle: `${typeLabel} • "${pattern}"${patterns} • ${steps}`,
      }
    },
  },
  orderings: [
    {
      title: 'Name',
      name: 'nameAsc',
      by: [{field: 'name', direction: 'asc'}],
    },
    {
      title: 'Type',
      name: 'typeAsc',
      by: [
        {field: 'summaryType', direction: 'asc'},
        {field: 'name', direction: 'asc'},
      ],
    },
  ],
})

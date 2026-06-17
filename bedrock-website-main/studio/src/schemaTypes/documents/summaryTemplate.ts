import {defineField, defineType} from 'sanity'
import {ComposeIcon} from '@sanity/icons'

/**
 * Summary Template schema for query-based summary generation.
 * Allows content editors to define templates for different types of queries.
 */

export const summaryTemplate = defineType({
  name: 'summaryTemplate',
  title: 'Summary Template',
  type: 'document',
  icon: ComposeIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Template Name',
      type: 'string',
      description: 'Internal name for this template',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'queryPattern',
      title: 'Query Pattern',
      type: 'string',
      description: 'Regex pattern to match queries (e.g., "what is.*", "how to.*", ".*pricing.*")',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'responseType',
      title: 'Response Type',
      type: 'reference',
      to: [{type: 'responseType'}],
      description: 'The response type this template is for',
      validation: (Rule) => Rule.required(),
    }),
    // Keep legacy field for migration
    defineField({
      name: 'summaryType',
      title: 'Summary Type (Legacy)',
      type: 'string',
      options: {
        list: [
          {title: 'General Overview', value: 'general'},
          {title: 'Technical Details', value: 'technical'},
          {title: 'Product Information', value: 'product'},
          {title: 'Comparison', value: 'comparison'},
        ],
        layout: 'radio',
      },
      hidden: true,
    }),
    defineField({
      name: 'template',
      title: 'Template Text',
      type: 'text',
      rows: 6,
      description:
        'Template with placeholders: {{query}}, {{results}}, {{topResult}}, {{resultCount}}, {{timestamp}}, {{resultTypes}}',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'conditionalSections',
      title: 'Conditional Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'condition',
              title: 'Condition',
              type: 'string',
              options: {
                list: [
                  {title: 'Result Count > X', value: 'resultCountGreater'},
                  {title: 'Result Count < X', value: 'resultCountLess'},
                  {title: 'Query Contains', value: 'queryContains'},
                  {title: 'Result Type Is', value: 'resultTypeIs'},
                ],
              },
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'value',
              title: 'Condition Value',
              type: 'string',
              description: 'Value to check against (number, text, or result type)',
            }),
            defineField({
              name: 'template',
              title: 'Section Template',
              type: 'text',
              rows: 3,
              description: 'Template to insert if condition is met',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              condition: 'condition',
              value: 'value',
              template: 'template',
            },
            prepare({condition, value, template}) {
              const conditionLabel =
                {
                  resultCountGreater: 'Results >',
                  resultCountLess: 'Results <',
                  queryContains: 'Query Contains',
                  resultTypeIs: 'Result Type Is',
                }[condition] || condition

              return {
                title: `${conditionLabel} ${value || ''}`,
                subtitle: template?.substring(0, 50) + '...',
              }
            },
          },
        },
      ],
      description: 'Add template sections that only appear when conditions are met',
    }),
    defineField({
      name: 'confidence',
      title: 'Confidence Threshold',
      type: 'number',
      description: 'Minimum confidence score (0-1) required to use this template',
      initialValue: 0.7,
      validation: (Rule) => Rule.required().min(0).max(1),
    }),
    defineField({
      name: 'priority',
      title: 'Priority',
      type: 'number',
      description: 'Higher priority templates are checked first (1-100)',
      initialValue: 50,
      validation: (Rule) => Rule.required().min(1).max(100),
    }),
    defineField({
      name: 'inheritsFrom',
      title: 'Inherits From',
      type: 'reference',
      to: [{type: 'summaryTemplate'}],
      description: 'Base template to inherit from (this template will override specific fields)',
    }),
    defineField({
      name: 'enabled',
      title: 'Enabled',
      type: 'boolean',
      description: 'Whether this template is active',
      initialValue: true,
    }),
    defineField({
      name: 'notes',
      title: 'Notes',
      type: 'text',
      rows: 3,
      description: 'Internal notes about when and how to use this template',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      responseTypeLabel: 'responseType.label',
      pattern: 'queryPattern',
      enabled: 'enabled',
      inheritsFromTitle: 'inheritsFrom.title',
    },
    prepare({title, responseTypeLabel, pattern, enabled, inheritsFromTitle}) {
      const status = enabled ? '✅' : '❌'
      const typeLabel = responseTypeLabel || 'No type'
      const inheritance = inheritsFromTitle ? ` (extends ${inheritsFromTitle})` : ''

      return {
        title: `${status} ${title}`,
        subtitle: `${typeLabel} • Pattern: ${pattern}${inheritance}`,
      }
    },
  },
  orderings: [
    {
      title: 'Priority',
      name: 'priorityDesc',
      by: [
        {field: 'priority', direction: 'desc'},
        {field: 'title', direction: 'asc'},
      ],
    },
    {
      title: 'Type',
      name: 'typeAsc',
      by: [
        {field: 'summaryType', direction: 'asc'},
        {field: 'priority', direction: 'desc'},
      ],
    },
  ],
})

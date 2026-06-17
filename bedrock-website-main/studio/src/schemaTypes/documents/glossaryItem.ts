import {BookIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

/**
 * Glossary Item schema for individual glossary terms.
 * Each term gets its own page with detailed definitions and explanations.
 */

export const glossaryItem = defineType({
  name: 'glossaryItem',
  title: 'Glossary Item',
  icon: BookIcon,
  type: 'document',
  groups: [
    {
      name: 'content',
      title: 'Content',
    },
    {
      name: 'metadata',
      title: 'Metadata',
    },
  ],
  fields: [
    defineField({
      name: 'term',
      title: 'Term',
      type: 'string',
      description: 'The glossary term (e.g., "Access Control")',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL slug for the glossary term (e.g., "access-control")',
      options: {
        source: 'term',
        maxLength: 96,
        isUnique: (value, context) => context.defaultIsUnique(value, context),
      },
      validation: (rule) => rule.required(),
    }),
    defineField({
      name: 'definition',
      title: 'Detailed Definition',
      type: 'blockContent',
      description: 'Comprehensive explanation of the term for the dedicated page',
      validation: (rule) => rule.required(),
      group: 'content',
    }),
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
      title: 'term',
      subtitle: 'definition',
    },
    prepare({title, subtitle}) {
      const plainText = subtitle
        ? subtitle
            .map((block: any) => (block.children ? block.children.map((child: any) => child.text).join('') : ''))
            .join(' ')
        : ''
      const subtitles = plainText
        ? plainText.split(' ').slice(0, 10).join(' ') + (plainText.split(' ').length > 10 ? '...' : '')
        : ''

      return {
        title,
        subtitle: subtitles,
      }
    },  
  },
  orderings: [
    {
      title: 'Term A-Z',
      name: 'termAsc',
      by: [
        {field: 'term', direction: 'asc'}
      ]
    },
    {
      title: 'Term Z-A',
      name: 'termDesc',
      by: [
        {field: 'term', direction: 'desc'}
      ]
    },
  ],
})
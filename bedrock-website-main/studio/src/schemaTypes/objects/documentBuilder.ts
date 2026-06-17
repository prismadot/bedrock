import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'

export const documentBuilder = defineType({
  name: 'documentBuilder',
  title: 'Document Builder',
  type: 'object',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Document Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Main title for the document (e.g., "Privacy Policy", "Terms of Service")',
    }),
    defineField({
      name: 'lastUpdated',
      title: 'Last Updated',
      type: 'datetime',
      description: 'Optional. When set, displays a "Last Updated" line under the title.',
      initialValue: () => new Date().toISOString(),
      options: {
        displayTimeZone: 'America/Los_Angeles'
      },
    }),
    defineField({
      name: 'showTableOfContents',
      title: 'Show Table of Contents',
      type: 'boolean',
      description: 'Auto-generate table of contents from H1, H2, and H3 headings',
      initialValue: true,
    }),
    defineField({
      name: 'content',
      title: 'Document Content',
      type: 'array',
      of: [
        {
          type: 'block',
          styles: [
            {title: 'Normal', value: 'normal'},
            {title: 'H1', value: 'h1'},
            {title: 'H2', value: 'h2'},
            {title: 'H3', value: 'h3'},
            {title: 'H4', value: 'h4'},
            {title: 'Quote', value: 'blockquote'},
          ],
          lists: [
            {title: 'Bullet', value: 'bullet'},
            {title: 'Number', value: 'number'},
          ],
          marks: {
            decorators: [
              {title: 'Strong', value: 'strong'},
              {title: 'Emphasis', value: 'em'},
              {title: 'Code', value: 'code'},
              {title: 'Uppercase', value: 'uppercase'},
            ],
            annotations: [
              {
                title: 'Link',
                name: 'link',
                type: 'object',
                fields: [
                  {
                    title: 'URL',
                    name: 'href',
                    type: 'url',
                    validation: (Rule) =>
                      Rule.uri({
                        scheme: ['http', 'https', 'mailto', 'tel'],
                      }),
                  },
                  {
                    title: 'Open in new tab',
                    name: 'blank',
                    type: 'boolean',
                    initialValue: false,
                  },
                ],
              },
            ],
          },
        },
      ],
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      lastUpdated: 'lastUpdated',
      showTableOfContents: 'showTableOfContents',
    },
    prepare({title, lastUpdated, showTableOfContents}) {
      return {
        title: title || 'Document Block',
        subtitle: `${showTableOfContents ? 'With TOC' : 'No TOC'} • Updated ${lastUpdated ? new Date(lastUpdated).toLocaleDateString() : 'Never'}`,
        media: DocumentTextIcon,
      }
    },
  },
})

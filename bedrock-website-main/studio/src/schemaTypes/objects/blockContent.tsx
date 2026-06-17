import {defineArrayMember, defineType, defineField} from 'sanity'
import {RESOURCE_TYPES, LINK_TYPE_OPTIONS} from '../../lib/constants'

/**
 * This is the schema definition for the rich text fields used for
 * for this blog studio. When you import it in schemas.js it can be
 * reused in other parts of the studio with:
 *  {
 *    name: 'someName',
 *    title: 'Some title',
 *    type: 'blockContent'
 *  }
 *
 * Learn more: https://www.sanity.io/docs/block-content
 */
export const blockContent = defineType({
  title: 'Block Content',
  name: 'blockContent',
  type: 'array',
  of: [
    defineArrayMember({
      type: 'block',
      marks: {
        annotations: [
          {
            name: 'link',
            type: 'object',
            title: 'Link',
            fields: [
              defineField({
                name: 'linkType',
                title: 'Link Type',
                type: 'string',
                initialValue: 'href',
                options: {
                  list: LINK_TYPE_OPTIONS,
                  layout: 'radio',
                },
              }),
              defineField({
                name: 'href',
                title: 'URL',
                type: 'url',
                hidden: ({parent}) => parent?.linkType !== 'href' && parent?.linkType != null,
                validation: (Rule) =>
                  Rule.custom((value, context: any) => {
                    if (context.parent?.linkType === 'href' && !value) {
                      return 'URL is required when Link Type is URL'
                    }
                    return true
                  }),
              }),
              defineField({
                name: 'page',
                title: 'Page',
                type: 'reference',
                to: [{type: 'page'}],
                hidden: ({parent}) => parent?.linkType !== 'page',
                validation: (Rule) =>
                  Rule.custom((value, context: any) => {
                    if (context.parent?.linkType === 'page' && !value) {
                      return 'Page reference is required when Link Type is Page'
                    }
                    return true
                  }),
              }),
              defineField({
                name: 'resource',
                title: 'Resource',
                type: 'reference',
                to: RESOURCE_TYPES,
                hidden: ({parent}) => parent?.linkType !== 'resource',
                validation: (Rule) =>
                  Rule.custom((value, context: any) => {
                    if (context.parent?.linkType === 'resource' && !value) {
                      return 'Resource reference is required when Link Type is Resource'
                    }
                    return true
                  }),
              }),
              defineField({
                name: 'email',
                title: 'Email Address',
                type: 'email',
                hidden: ({parent}) => parent?.linkType !== 'email',
                validation: (Rule) =>
                  Rule.custom((value, context: any) => {
                    if (context.parent?.linkType === 'email' && !value) {
                      return 'Email address is required when Link Type is Email'
                    }
                    return true
                  }),
              }),
              defineField({
                name: 'openInNewTab',
                title: 'Open in new tab',
                type: 'boolean',
                initialValue: false,
              }),
            ],
          },
        ],
      },
    }),
    defineArrayMember({
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Important for SEO and accessibility.',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'caption',
          type: 'text',
          title: 'Caption',
          rows: 2,
        }),
      ],
    }),
    defineArrayMember({
      name: 'video',
      type: 'file',
      title: 'Video',
      options: {
        accept: 'video/*',
      },
      fields: [
        defineField({
          name: 'caption',
          type: 'string',
          title: 'Caption',
        }),
      ],
    }),
    defineArrayMember({
      name: 'videoEmbed',
      type: 'object',
      title: 'Video Embed',
      fields: [
        defineField({
          name: 'url',
          type: 'url',
          title: 'Video URL',
          description: 'YouTube, Vimeo, or other video embed URL',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'caption',
          type: 'string',
          title: 'Caption',
        }),
      ],
      preview: {
        select: {
          url: 'url',
          caption: 'caption',
        },
        prepare({url, caption}) {
          return {
            title: caption || 'Video Embed',
            subtitle: url,
          }
        },
      },
    }),
    defineArrayMember({
      name: 'table',
      type: 'object',
      title: 'Table',
      fields: [
        defineField({
          name: 'hasHeader',
          type: 'boolean',
          title: 'First row is header',
          description: 'Enable this if the first row should be treated as column headers',
          initialValue: true,
        }),
        defineField({
          name: 'rows',
          type: 'array',
          title: 'Table Rows',
          of: [
            {
              type: 'object',
              title: 'Row',
              fields: [
                defineField({
                  name: 'cells',
                  type: 'array',
                  title: 'Cells',
                  of: [
                    {
                      type: 'object',
                      title: 'Cell',
                      fields: [
                        defineField({
                          name: 'content',
                          type: 'array',
                          title: 'Cell Content',
                          of: [
                            {
                              type: 'block',
                              styles: [
                                {title: 'Normal', value: 'normal'},
                              ],
                              lists: [],
                              marks: {
                                decorators: [
                                  {title: 'Strong', value: 'strong'},
                                  {title: 'Emphasis', value: 'em'},
                                  {title: 'Code', value: 'code'},
                                ],
                                annotations: [
                                  {
                                    name: 'link',
                                    type: 'object',
                                    title: 'Link',
                                    fields: [
                                      {
                                        name: 'href',
                                        type: 'url',
                                        title: 'URL',
                                      },
                                      {
                                        name: 'openInNewTab',
                                        title: 'Open in new tab',
                                        type: 'boolean',
                                        initialValue: false,
                                      },
                                    ],
                                  },
                                ],
                              },
                            },
                          ],
                        }),
                      ],
                      preview: {
                        select: {
                          content: 'content',
                        },
                        prepare({content}) {
                          const text = content?.[0]?.children?.[0]?.text || '';
                          return {
                            title: text || 'Empty cell',
                          };
                        },
                      },
                    },
                  ],
                }),
              ],
              preview: {
                select: {
                  cells: 'cells',
                },
                prepare({cells}) {
                  const cellCount = cells?.length || 0;
                  const firstCellText = cells?.[0]?.content?.[0]?.children?.[0]?.text || '';
                  return {
                    title: firstCellText || 'Empty row',
                    subtitle: `${cellCount} cell${cellCount !== 1 ? 's' : ''}`,
                  };
                },
              },
            },
          ],
          validation: (rule) => rule.min(1).error('Table must have at least one row'),
        }),
        defineField({
          name: 'caption',
          type: 'string',
          title: 'Caption',
          description: 'Optional caption for the table (improves accessibility)',
        }),
      ],
      preview: {
        select: {
          rows: 'rows',
          caption: 'caption',
          hasHeader: 'hasHeader',
        },
        prepare({rows, caption, hasHeader}) {
          const rowCount = rows?.length || 0;
          const colCount = rows?.[0]?.cells?.length || 0;
          return {
            title: caption || 'Table',
            subtitle: `${rowCount} rows × ${colCount} columns${hasHeader ? ' (with header)' : ''}`,
          };
        },
      },
    }),
  ],
})

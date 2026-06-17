import {defineField, defineType} from 'sanity'

export const footer = defineType({
  name: 'footer',
  title: 'Footer',
  type: 'object',
  fields: [
    defineField({
      name: 'logo',
      title: 'Footer Logo',
      type: 'image',
      description: 'Logo for the footer',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Important for accessibility and SEO',
        }),
      ],
    }),
    defineField({
      name: 'navigation',
      title: 'Navigation Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Section Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'subcategories',
              title: 'Subcategories',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'title',
                      title: 'Subcategory Title',
                      type: 'string',
                      validation: (rule) => rule.required(),
                    }),
                    defineField({
                      name: 'links',
                      title: 'Links',
                      type: 'array',
                      of: [{type: 'link'}],
                      description: 'Navigation links for this subcategory',
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'title',
                      linkCount: 'links.length',
                    },
                    prepare({title, linkCount}) {
                      return {
                        title: title,
                        subtitle: `${linkCount || 0} links`,
                      }
                    },
                  },
                },
              ],
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subcategoryCount: 'subcategories.length',
            },
            prepare({title, subcategoryCount}) {
              return {
                title: title,
                subtitle: `${subcategoryCount || 0} subcategories`,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'social',
      title: 'Social Media Links',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'platform',
              title: 'Platform',
              type: 'string',
              options: {
                list: [
                  {title: 'Twitter/X', value: 'twitter'},
                  {title: 'BlueSky', value: 'bluesky'},
                  {title: 'LinkedIn', value: 'linkedin'},
                  {title: 'Facebook', value: 'facebook'},
                  {title: 'Instagram', value: 'instagram'},
                  {title: 'YouTube', value: 'youtube'},
                  {title: 'GitHub', value: 'github'},
                  {title: 'Other', value: 'other'},
                ],
              },
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'URL',
              type: 'url',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'customLabel',
              title: 'Custom Label',
              type: 'string',
              description: 'Custom label for "Other" platform type',
              hidden: ({parent}) => parent?.platform !== 'other',
            }),
          ],
          preview: {
            select: {
              platform: 'platform',
              customLabel: 'customLabel',
              url: 'url',
            },
            prepare({platform, customLabel, url}) {
              const title = platform === 'other' ? customLabel || 'Other' : platform
              return {
                title: title?.charAt(0).toUpperCase() + title?.slice(1),
                subtitle: url,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'awards',
      title: 'Awards & Logos',
      type: 'object',
      description: 'Awards, certifications, and partner logos section',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Show Awards Section',
          type: 'boolean',
          initialValue: false,
          description: 'Toggle to show/hide the awards section',
        }),
        defineField({
          name: 'title',
          title: 'Section Title',
          type: 'string',
          description: 'Optional title for the awards section',
          placeholder: 'Awards & Recognition',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'logos',
          title: 'Logos',
          type: 'array',
          description: 'Upload award/certification/partner logos',
          hidden: ({parent}) => !parent?.enabled,
          of: [
            {
              type: 'object',
              fields: [
                defineField({
                  name: 'image',
                  title: 'Logo Image',
                  type: 'image',
                  description: 'Logo image file',
                  options: {
                    hotspot: true,
                    aiAssist: {
                      imageDescriptionField: 'alt',
                    },
                  },
                  fields: [
                    defineField({
                      name: 'alt',
                      title: 'Alternative text',
                      type: 'string',
                      description: 'Describe the logo for accessibility',
                      validation: (rule) => rule.required(),
                    }),
                  ],
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'name',
                  title: 'Logo Name',
                  type: 'string',
                  description: 'Name of the award/certification/partner',
                  validation: (rule) => rule.required(),
                }),
                defineField({
                  name: 'link',
                  title: 'Logo Link (Optional)',
                  type: 'url',
                  description: 'Optional link when logo is clicked',
                }),
              ],
              preview: {
                select: {
                  title: 'name',
                  media: 'image',
                  link: 'link',
                },
                prepare({title, media, link}) {
                  return {
                    title: title,
                    subtitle: link ? `Links to: ${link}` : 'No link',
                    media,
                  }
                },
              },
            },
          ],
        }),
      ],
      preview: {
        select: {
          enabled: 'enabled',
          title: 'title',
          logoCount: 'logos.length',
        },
        prepare({enabled, title, logoCount}) {
          if (!enabled) {
            return {
              title: 'Awards (Disabled)',
              subtitle: 'Not shown to users',
            }
          }
          return {
            title: title || 'Awards & Recognition',
            subtitle: `${logoCount || 0} logos`,
          }
        },
      },
    }),
    defineField({
      name: 'legal',
      title: 'Legal & Compliance Links',
      type: 'array',
      of: [{type: 'link'}],
      description: 'Links to privacy policy, terms of service, etc.',
    }),
    defineField({
      name: 'form',
      title: 'Footer Form',
      type: 'reference',
      to: [{type: 'form'}],
      description: 'Select a form to display in the footer (e.g. newsletter signup)',
    }),
    defineField({
      name: 'copyright',
      title: 'Copyright Text',
      type: 'string',
      description: 'Custom copyright text (year will be automatically added)',
      placeholder: 'All rights reserved.',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Footer Configuration',
      }
    },
  },
})

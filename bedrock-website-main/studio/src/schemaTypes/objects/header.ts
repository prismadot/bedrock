import {defineField, defineType} from 'sanity'

export const header = defineType({
  name: 'header',
  title: 'Header',
  type: 'object',
  fields: [
    defineField({
      name: 'logo',
      title: 'Header Logo',
      type: 'object',
      description: 'Logo for the header - can be an image or Lottie animation (JSON file)',
      fields: [
        defineField({
          name: 'logoType',
          title: 'Logo Type',
          type: 'string',
          options: {
            list: [
              { title: 'Image (PNG, JPG, SVG)', value: 'image' },
              { title: 'Lottie Animation (JSON)', value: 'lottie' },
            ],
            layout: 'radio',
          },
          initialValue: 'image',
          validation: (rule) => rule.required(),
        }),
        defineField({
          name: 'imageAsset',
          title: 'Logo Image',
          type: 'image',
          description: 'Upload your logo image file',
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
          hidden: ({ parent }) => parent?.logoType !== 'image',
          validation: (rule) =>
            rule.custom((value, context: any) => {
              if (context.parent?.logoType === 'image' && !value) {
                return 'Image is required when logo type is set to Image'
              }
              return true
            }),
        }),
        defineField({
          name: 'lottieAsset',
          title: 'Lottie Animation File',
          type: 'file',
          description: 'Upload your Lottie JSON animation file',
          options: {
            accept: '.json,application/json',
          },
          hidden: ({ parent }) => parent?.logoType !== 'lottie',
          validation: (rule) =>
            rule.custom((value, context: any) => {
              if (context.parent?.logoType === 'lottie' && !value) {
                return 'Lottie file is required when logo type is set to Lottie Animation'
              }
              return true
            }),
        }),
        defineField({
          name: 'lottieLoop',
          title: 'Loop Animation',
          type: 'boolean',
          description: 'Should the Lottie animation loop continuously?',
          initialValue: true,
          hidden: ({ parent }) => parent?.logoType !== 'lottie',
        }),
        defineField({
          name: 'alt',
          title: 'Alternative text',
          type: 'string',
          description: 'Important for accessibility and SEO',
          validation: (rule) => rule.required(),
        }),
      ],
      preview: {
        select: {
          logoType: 'logoType',
          imageAsset: 'imageAsset',
          lottieAsset: 'lottieAsset',
          alt: 'alt',
        },
        prepare({ logoType, imageAsset, lottieAsset, alt }) {
          const title = alt || 'Header Logo'
          const subtitle = logoType === 'lottie' ? 
            `Lottie Animation${lottieAsset ? ' ✓' : ' (missing file)'}` : 
            `Image${imageAsset ? ' ✓' : ' (missing file)'}`
          
          return {
            title,
            subtitle,
            media: logoType === 'image' ? imageAsset : undefined,
          }
        },
      },
    }),
    defineField({
      name: 'navigation',
      title: 'Navigation Menu',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Menu Item Title',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'hasTitleLink',
              title: 'Make Title Clickable',
              type: 'boolean',
              initialValue: false,
              description: 'Enable to make the menu title a clickable link',
            }),
            defineField({
              name: 'titleLink',
              title: 'Title Link',
              type: 'optionalLink',
              description: 'Link for the menu item title',
              hidden: ({parent}) => !parent?.hasTitleLink,
            }),
            defineField({
              name: 'hasDropdown',
              title: 'Has Dropdown Menu',
              type: 'boolean',
              initialValue: false,
            }),
            defineField({
              name: 'link',
              title: 'Direct Link',
              type: 'link',
              description: 'Use this if the menu item has no dropdown',
              hidden: ({parent}) => parent?.hasDropdown,
            }),
            defineField({
              name: 'columns',
              title: 'Dropdown Columns',
              type: 'number',
              description: 'Number of columns for dropdown (1-4)',
              initialValue: 1,
              validation: (rule) => rule.min(1).max(4),
              hidden: ({parent}) => !parent?.hasDropdown,
            }),
            defineField({
              name: 'dropdownSections',
              title: 'Dropdown Sections',
              type: 'array',
              description: 'Sections within the dropdown menu',
              hidden: ({parent}) => !parent?.hasDropdown,
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'title',
                      title: 'Section Title (Optional)',
                      type: 'string',
                      description: 'Leave empty for sections without headings',
                    }),
                    defineField({
                      name: 'hasTitleLink',
                      title: 'Make Section Title Clickable',
                      type: 'boolean',
                      initialValue: false,
                      description: 'Enable to make the section title a clickable link',
                      hidden: ({parent}) => !parent?.title,
                    }),
                    defineField({
                      name: 'titleLink',
                      title: 'Section Title Link',
                      type: 'optionalLink',
                      description: 'Link for the section title',
                      hidden: ({parent}) => !parent?.hasTitleLink,
                    }),
                    defineField({
                      name: 'links',
                      title: 'Section Links',
                      type: 'array',
                      of: [{type: 'link'}],
                      description: 'Links in this section',
                    }),
                  ],
                  preview: {
                    select: {
                      title: 'title',
                      linkCount: 'links.length',
                    },
                    prepare({title, linkCount}) {
                      return {
                        title: title || 'Section (no heading)',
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
              hasDropdown: 'hasDropdown',
              columns: 'columns',
              sectionCount: 'dropdownSections.length',
            },
            prepare({title, hasDropdown, columns, sectionCount}) {
              const subtitle = hasDropdown
                ? `Dropdown: ${columns || 1} cols, ${sectionCount || 0} sections`
                : 'Direct link'
              return {
                title: title,
                subtitle: subtitle,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'ctaButtons',
      title: 'CTA Buttons',
      type: 'array',
      description: 'Call-to-action buttons for the header (max 3 recommended)',
      validation: (rule) => rule.max(3),
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'buttonText',
              title: 'Button Text',
              type: 'string',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'buttonLink',
              title: 'Button Link',
              type: 'link',
              validation: (rule) => rule.required(),
            }),
            defineField({
              name: 'color',
              title: 'Button Color',
              type: 'string',
              options: {
                list: [
                  {title: 'Primary', value: 'primary'},
                  {title: 'Accent', value: 'accent'},
                  {title: 'Light', value: 'light'},
                ],
                layout: 'radio',
              },
              initialValue: 'primary',
              description: 'The color scheme for the button',
            }),
            defineField({
              name: 'variant',
              title: 'Button Style',
              type: 'string',
              options: {
                list: [
                  {title: 'Solid (Filled)', value: 'solid'},
                  {title: 'Outline (Border only)', value: 'outline'},
                  {title: 'Transparent', value: 'transparent'},
                ],
                layout: 'radio',
              },
              initialValue: 'solid',
              description: 'The visual style of the button',
            }),
            defineField({
              name: 'priority',
              title: 'Display Priority',
              type: 'number',
              description: 'Lower numbers appear first (1 = highest priority)',
              initialValue: 1,
              validation: (rule) => rule.required().min(1).max(10),
            }),
          ],
          preview: {
            select: {
              buttonText: 'buttonText',
              color: 'color',
              variant: 'variant',
              priority: 'priority',
            },
            prepare({buttonText, color, variant, priority}) {
              const colorLabel = color === 'accent' ? 'Accent' : color === 'light' ? 'Light' : 'Primary'
              const variantLabel = variant === 'outline' ? 'Outline' : variant === 'transparent' ? 'Transparent' : 'Solid'
              
              return {
                title: buttonText || 'Untitled Button',
                subtitle: `${colorLabel} • ${variantLabel} • Priority: ${priority || 1}`,
              }
            },
          },
        },
      ],
    }),
    defineField({
      name: 'search',
      title: 'Search Settings',
      type: 'object',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Show Search',
          type: 'boolean',
          initialValue: true,
        }),
        defineField({
          name: 'placeholder',
          title: 'Search Placeholder',
          type: 'string',
          initialValue: 'Search...',
          hidden: ({parent}) => !parent?.enabled,
        }),
      ],
    }),
    defineField({
      name: 'banner',
      title: 'Header Banner',
      type: 'object',
      description: 'Dismissible banner that appears above the header',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Show Banner',
          type: 'boolean',
          initialValue: false,
          description: 'Toggle to show/hide the header banner',
        }),
        defineField({
          name: 'text',
          title: 'Banner Text',
          type: 'string',
          description: 'The text content of the banner',
          hidden: ({parent}) => !parent?.enabled,
          validation: (rule) =>
            rule.custom((value, context: any) => {
              if (context.parent?.enabled && !value) {
                return 'Banner text is required when banner is enabled'
              }
              return true
            }),
        }),
        defineField({
          name: 'link',
          title: 'Banner Link',
          type: 'link',
          description: 'Optional link for the banner text',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'style',
          title: 'Banner Style',
          type: 'string',
          options: {
            list: [
              {title: 'Info (Accent Mist)', value: 'info'},
              {title: 'Warning (Accent Lime)', value: 'warning'},
              {title: 'Success (Success Green)', value: 'success'},
            ],
          },
          initialValue: 'info',
          description: 'Visual style of the banner',
          hidden: ({parent}) => !parent?.enabled,
        }),
        defineField({
          name: 'dismissible',
          title: 'Allow Dismissal',
          type: 'boolean',
          initialValue: true,
          description: 'Allow users to dismiss the banner for 24 hours',
          hidden: ({parent}) => !parent?.enabled,
        }),
      ],
      preview: {
        select: {
          enabled: 'enabled',
          text: 'text',
          style: 'style',
          dismissible: 'dismissible',
        },
        prepare({enabled, text, style, dismissible}) {
          if (!enabled) {
            return {
              title: 'Banner (Disabled)',
              subtitle: 'Not shown to users',
            }
          }
          return {
            title: text || 'Banner (No text)',
            subtitle: `${style || 'info'} style • ${dismissible ? 'Dismissible' : 'Always shown'}`,
          }
        },
      },
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Header Configuration',
      }
    },
  },
})

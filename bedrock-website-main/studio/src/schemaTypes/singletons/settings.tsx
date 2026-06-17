import { CogIcon } from '@sanity/icons'
import { defineArrayMember, defineField, defineType } from 'sanity'

import * as demo from '../../lib/initialValues'
import { RESOURCE_TYPES, LINK_TYPE_OPTIONS } from '../../lib/constants'

/**
 * Settings schema Singleton.  Singletons are single documents that are displayed not in a collection, handy for things like site settings and other global configurations.
 * Learn more: https://www.sanity.io/docs/create-a-link-to-a-single-edit-page-in-your-main-document-type-list
 */

export const settings = defineType({
  name: 'settings',
  title: 'Settings',
  type: 'document',
  icon: CogIcon,
  groups: [
    {
      name: 'general',
      title: 'General',
      default: true,
    },
    {
      name: 'resources',
      title: 'Resources',
    },
    // {
    //   name: 'animations',
    //   title: 'Animations',
    // },
    {
      name: 'header',
      title: 'Header',
    },
    {
      name: 'footer',
      title: 'Footer',
    },
    {
      name: 'analytics',
      title: 'Analytics & Scripts',
    },
  ],
  fields: [
    // Blog Settings Fields
    defineField({
      name: 'fallbackCoverImage',
      title: 'Fallback Cover Image',
      type: 'image',
      description: 'Default cover image for resources that don\'t have their own cover image',
      group: 'resources',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        defineField({
          name: 'alt',
          description: 'Important for accessibility and SEO.',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.fallbackCoverImage as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        }),
      ],
    }),
    defineField({
      name: 'universalCallout',
      title: 'Universal Callout Section',
      type: 'object',
      description: 'Configure the callout section that appears at the bottom of all resource pages',
      group: 'resources',
      fields: [
        defineField({
          name: 'enabled',
          title: 'Enable Universal Callout',
          type: 'boolean',
          initialValue: true,
        }),
        defineField({
          name: 'heading',
          title: 'Heading',
          type: 'string',
          hidden: ({ parent }) => !parent?.enabled,
          validation: (Rule) =>
            Rule.custom((value, context: any) => {
              if (context.parent?.enabled && !value) {
                return 'Heading is required when callout is enabled'
              }
              return true
            }),
        }),
        defineField({
          name: 'buttonText',
          title: 'Button Text',
          type: 'string',
          hidden: ({ parent }) => !parent?.enabled,
          validation: (Rule) =>
            Rule.custom((value, context: any) => {
              if (context.parent?.enabled && !value) {
                return 'Button text is required when callout is enabled'
              }
              return true
            }),
        }),
        defineField({
          name: 'buttonLink',
          title: 'Button Link',
          type: 'link',
          hidden: ({ parent }) => !parent?.enabled,
          validation: (Rule) =>
            Rule.custom((value, context: any) => {
              if (context.parent?.enabled && !value) {
                return 'Button link is required when callout is enabled'
              }
              return true
            }),
        }),
      ],
    }),
    defineField({
      name: 'newsletterForm',
      title: 'Newsletter Form',
      type: 'reference',
      to: [{ type: 'form' }],
      description: 'Select the form to display in the sidebar of resource pages',
      group: 'resources',
    }),
    // Animation Settings Field
    // defineField({
    //   name: 'animationSettings',
    //   title: 'Animation Configuration',
    //   type: 'animationSettings',
    //   description: 'Configure site-wide animation behavior and styles',
    //   group: 'animations',
    // }),
    // Analytics & Scripts Fields
    defineField({
      name: 'googleAdsId',
      title: 'Google Ads Conversion ID',
      type: 'string',
      description: 'Your Google Ads conversion ID (e.g., AW-XXXXXXXXXX)',
      group: 'analytics',
      validation: (Rule) =>
        Rule.custom((value) => {
          if (value && !value.match(/^AW-[0-9]+$/)) {
            return 'Must be in format AW-XXXXXXXXXX'
          }
          return true
        }),
    }),
    defineField({
      name: 'googleAnalyticsId',
      title: 'Google Analytics 4 ID',
      type: 'string',
      description: 'Your GA4 measurement ID (e.g., G-XXXXXXXXXX)',
      group: 'analytics',
      validation: (Rule) =>
        Rule.custom((value) => {
          if (value && !value.match(/^G-[A-Z0-9]+$/)) {
            return 'Must be in format G-XXXXXXXXXX'
          }
          return true
        }),
    }),
    defineField({
      name: 'hubspotHubId',
      title: 'HubSpot Hub ID',
      type: 'string',
      description: 'Your HubSpot Hub ID (e.g., 44048029)',
      group: 'analytics',
      validation: (Rule) =>
        Rule.custom((value) => {
          if (value && !value.match(/^[0-9]+$/)) {
            return 'Must be a numeric Hub ID'
          }
          return true
        }),
    }),
    defineField({
      name: 'enableGoogleAds',
      title: 'Enable Google Ads Conversion Tracking',
      type: 'boolean',
      description: 'Turn on/off Google Ads conversion tracking',
      group: 'analytics',
      initialValue: false,
    }),
    defineField({
      name: 'enableGoogleAnalytics',
      title: 'Enable Google Analytics',
      type: 'boolean',
      description: 'Turn on/off Google Analytics tracking',
      group: 'analytics',
      initialValue: false,
    }),
    defineField({
      name: 'enableHubspot',
      title: 'Enable HubSpot Tracking',
      type: 'boolean',
      description: 'Turn on/off HubSpot tracking script',
      group: 'analytics',
      initialValue: false,
    }),
    defineField({
      name: 'title',
      description: 'This field is the title of your blog.',
      title: 'Title',
      type: 'string',
      initialValue: demo.title,
      validation: (rule) => rule.required(),
      group: 'general',
    }),
    defineField({
      name: 'description',
      description: 'Used on the Homepage',
      title: 'Description',
      type: 'array',
      initialValue: demo.description,
      group: 'general',
      of: [
        // Define a minified block content field for the description. https://www.sanity.io/docs/block-content
        defineArrayMember({
          type: 'block',
          options: {},
          styles: [],
          lists: [],
          marks: {
            decorators: [],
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
                    hidden: ({ parent }) => parent?.linkType !== 'href' && parent?.linkType != null,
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
                    to: [{ type: 'page' }],
                    hidden: ({ parent }) => parent?.linkType !== 'page',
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
                    hidden: ({ parent }) => parent?.linkType !== 'resource',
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
                    hidden: ({ parent }) => parent?.linkType !== 'email',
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
      ],
    }),
    defineField({
      name: 'ogImage',
      title: 'Open Graph Image',
      type: 'image',
      description: 'Displayed on social cards and search engine results.',
      group: 'general',
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
      fields: [
        defineField({
          name: 'alt',
          description: 'Important for accessibility and SEO.',
          title: 'Alternative text',
          type: 'string',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.ogImage as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        }),
        defineField({
          name: 'metadataBase',
          type: 'url',
          description: (
            <a
              href="https://nextjs.org/docs/app/api-reference/functions/generate-metadata#metadatabase"
              rel="noreferrer noopener"
            >
              More information
            </a>
          ),
        }),
      ],
    }),
    defineField({
      name: 'header',
      title: 'Header Configuration',
      type: 'header',
      description: 'Configure the site header navigation and layout',
      group: 'header',
    }),
    defineField({
      name: 'footer',
      title: 'Footer Configuration',
      type: 'footer',
      description: 'Configure the site footer content and layout',
      group: 'footer',
    }),
  ],
  preview: {
    prepare() {
      return {
        title: 'Settings',
      }
    },
  },
})

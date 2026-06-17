import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Page schema.  Define and edit the fields for the 'page' content type.
 * Learn more: https://www.sanity.io/docs/schema-types
 */

export const page = defineType({
  name: 'page',
  title: 'Page',
  type: 'document',
  icon: DocumentIcon,
  groups: [
    {
      name: 'content',
      title: 'Content',
      default: true,
    },
    {
      name: 'metadata',
      title: 'Metadata',
    },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Name',
      type: 'string',
      description: 'Internal name for the page (not shown to users)',
      validation: (Rule) => Rule.required(),
      group: 'content',
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: (Rule) => Rule.required(),
      options: {
        source: 'name',
        maxLength: 96,
      },
      group: 'content',
    }),
    defineField({
      name: 'breadcrumbTitle',
      title: 'Breadcrumb Title',
      type: 'string',
      description: 'Optional custom title for breadcrumb display (use for special formatting). If not set, the slug will be auto-formatted.',
      group: 'content',
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Page builder',
      type: 'array',
      of: [
        {type: 'callToAction'},
        {type: 'infoSection'},
        {type: 'heroBanner'},
        {type: 'heroPanels'},
        {type: 'heroSplit'},
        {type: 'heroMedia'},
        {type: 'featureBreakdown'},
        {type: 'featureSection'},
        {type: 'percentageCta'},
        {type: 'testimonial'},
        {type: 'resourceCards'},
        {type: 'platformFeatures'},
        {type: 'solutionsGrid'},
        {type: 'contextualizationFeatures'},
        {type: 'benefitsSection'},
        {type: 'formComponent'},
        {type: 'dataJourney'},
        {type: 'scrollLock'},
        {type: 'iconGrid'},
        {type: 'integrationShowcase'},
        {type: 'faq'},
        {type: 'mediaShowcase'},
        {type: 'textCallout'},
        {type: 'tableCta'},
        {type: 'comparisonTable'},
        {type: 'contactInfo'},
        {type: 'personCards'},
        {type: 'glossary'},
        {type: 'documentBuilder'},
        {type: 'calloutSection'},
        {type: 'graphicSection'},
        {type: 'divider'},
        {type: 'contentSplit'},
        {type: 'sectionHeading'},
        {type: 'logoCarousel'},
        {type: 'iframeEmbed'},
      ],
      options: {
        insertMenu: {
          // Configure the "Add Item" menu to display a thumbnail preview of the content type. https://www.sanity.io/docs/array-type#efb1fe03459d
          views: [
            {
              name: 'grid',
              previewImageUrl: (schemaTypeName) =>
                `/static/page-builder-thumbnails/${schemaTypeName}.webp`,
            },
          ],
        },
      },
      group: 'content',
      hidden: ({document}) => {
        return Boolean((document as any)?.slug?.current?.includes('resource'))
      },
    }),
    defineField({
      name: 'resourcesPageComponents',
      title: 'Resources Category Page Components',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'componentPlacement',
          fields: [
            defineField({
              name: 'component',
              title: 'Component',
              type: 'array',
              of: [{type: 'heroBanner'}, {type: 'calloutSection'}],
              validation: (Rule) => Rule.required().max(1),
            }),
            defineField({
              name: 'placement',
              title: 'Placement',
              type: 'string',
              options: {
                list: [
                  {title: 'Before Content', value: 'before'},
                  {title: 'After Content', value: 'after'},
                ],
              },
            }),
          ],
          preview: {
            select: {
              component: 'component.0._type',
              componentTitle: 'component.0.heading',
              placement: 'placement',
            },
            prepare({component, componentTitle, placement}) {
              return {
                title: component
                  ? `${component.charAt(0).toUpperCase() + component.slice(1)}`
                  : 'Component',
                subtitle: `${placement.charAt(0).toUpperCase() + placement.slice(1) || 'No placement'} ${componentTitle ? `- ${componentTitle}` : ''}`,
              }
            },
          },
        },
      ],
      group: 'content',
      validation: (Rule) =>
        Rule.max(2).error('A maximum of 2 component sets (One before and one after) are allowed.'),
      hidden: ({document}) => {
        return !Boolean((document as any)?.slug?.current?.includes('resource'))
      },
    }),
    defineField({
      name: 'metadata',
      title: 'Page Metadata',
      type: 'metadata',
      description: 'SEO and social media metadata for this page',
      group: 'metadata',
    }),
    {
      ...aiSummaryField,
      group: 'metadata',
    },
  ],
})

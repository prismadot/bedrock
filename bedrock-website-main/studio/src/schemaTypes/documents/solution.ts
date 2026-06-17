import {defineField, defineType} from 'sanity'
import {CubeIcon} from '@sanity/icons'
import {aiSummaryField} from '../objects/aiSummary'

/**
 * Solution schema. Define and edit the fields for the 'solution' content type.
 * Individual solutions within categories (e.g., AWS, Data Contextualization, etc.)
 */

export const solution = defineType({
  name: 'solution',
  title: 'Solution',
  type: 'document',
  icon: CubeIcon,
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
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Solution name (e.g., AWS, Data Contextualization, etc.)',
      group: 'content',
    }),

    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      validation: (Rule) => Rule.required(),
      options: {
        source: 'title',
        maxLength: 96,
      },
      group: 'content',
    }),
    defineField({
      name: 'category',
      title: 'Category',
      type: 'reference',
      to: [{type: 'solutionCategory'}],
      validation: (Rule) => Rule.required(),
      description: 'The solution category this solution belongs to',
      group: 'content',
    }),

    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      validation: (Rule) => Rule.required(),
      description: 'Detailed description of the solution',
      group: 'content',
    }),
    {
      ...aiSummaryField,
      group: 'metadata',
    },
    defineField({
      name: 'cardIcon',
      title: 'Card icon',
      type: 'image',
      options: {
        hotspot: true,
      },
      fields: [
        defineField({
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
          description: 'Important for accessibility and SEO',
        }),
      ],
      description: 'Icon to be displayed at the top of the card',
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
        {type: 'integrationShowcase'},
        {type: 'faq'},
        {type: 'heroMedia'},
        {type: 'textCallout'},
        {type: 'tableCta'},
        {type: 'contactInfo'},
        {type: 'personCards'},
        {type: 'glossary'},
        {type: 'divider'},
        {type: 'calloutSection'},
      ],
      options: {
        insertMenu: {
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
      title: 'title',
      subtitle: 'category.title',
      media: 'category.title',
    },
    prepare(selection) {
      const {title, subtitle, media} = selection
      return {
        title,
        subtitle,
        media: CubeIcon,
      }
    },
  },
})

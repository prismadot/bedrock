import {defineField, defineType} from 'sanity'
import {TagIcon} from '@sanity/icons'

/**
 * Solution Category schema. Define and edit the fields for the 'solutionCategory' content type.
 * Categories: Technology, Use Case, Industry, Initiative
 */

export const solutionCategory = defineType({
  name: 'solutionCategory',
  title: 'Solution Category',
  type: 'document',
  icon: TagIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
      description: 'Main category name (e.g., Technology, Use Case, Industry, Initiative)',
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
    }),
    defineField({
      name: 'pageBuilder',
      title: 'Integration Showcase Builder',
      type: 'array',
      of: [{type: 'integrationShowcase'}],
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
      hidden: ({parent}) => !parent?.title?.toLowerCase().includes('technology'),
    }),
    defineField({
      name: 'solutionCategoryPageComponents',
      title: 'Solution Category Page Components',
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
              of: [
                {type: 'heroBanner'},
                {type: 'solutionsGrid'},
                {type: 'integrationShowcase'},
                {type: 'calloutSection'},
              ],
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
      validation: (Rule) =>
        Rule.required()
          .max(2)
          .error('A maximum of 2 component sets (One before and one after) are allowed.'),
    }),
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'description',
    },
  },
})

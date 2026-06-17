import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons'
import {RESOURCE_TYPES, LINK_TYPE_OPTIONS} from '../../lib/constants'

/**
 * Link schema object. This link object lets the user first select the type of link and then
 * then enter the URL, page reference, or resource reference - depending on the type selected.
 * Learn more: https://www.sanity.io/docs/object-type
 */

export const link = defineType({
  name: 'link',
  title: 'Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'text',
      title: 'Link Text',
      type: 'string',
      description: 'The visible text for the link',
      validation: (rule) =>
        rule.custom((value, context: any) => {
          // Don't require text field when used in CTA context (CTA has its own text field)
          const isInCTAContext = context.path?.some((segment: any) => segment === 'cta');
          if (isInCTAContext) {
            return true; // Allow empty text in CTA context
          }
          // Require text in other contexts
          if (!value) {
            return 'Link text is required';
          }
          return true;
        }),
    }),
    defineField({
      name: 'linkType',
      title: 'Link Type',
      type: 'string',
      initialValue: 'url',
      options: {
        list: LINK_TYPE_OPTIONS,
        layout: 'radio',
      },
    }),
    defineField({
      name: 'href',
      title: 'URL',
      type: 'url',
      hidden: ({parent}) => parent?.linkType !== 'href',
      validation: (Rule) =>
        // Custom validation to ensure URL is provided if the link type is 'href'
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
        // Custom validation to ensure page reference is provided if the link type is 'page'
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'page' && !value) {
            return 'Page reference is required when Link Type is Page'
          }
          return true
        }),
    }),
    defineField({
      name: 'parameters',
      title: 'URL Parameters',
      type: 'string',
      description: 'Optional query parameters (?type=ebook&category=security) or hash fragment (#section-name)',
      placeholder: '?type=ebook or #metadata-lake',
      hidden: ({parent}) => !['page', 'resourceCategory', 'solutionCategory'].includes(parent?.linkType),
      validation: (Rule) =>
        Rule.custom((value, context: any) => {
          if (['page', 'resourceCategory', 'solutionCategory'].includes(context.parent?.linkType) && value) {
            // Basic validation to ensure it starts with ? or #
            if (!value.startsWith('?') && !value.startsWith('#')) {
              return 'Parameters must start with ? (for query parameters) or # (for hash fragments)'
            }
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
        // Custom validation to ensure resource reference is provided if the link type is 'resource'
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'resource' && !value) {
            return 'Resource reference is required when Link Type is Resource'
          }
          return true
        }),
    }),
    defineField({
      name: 'solution',
      title: 'Solution',
      type: 'reference',
      to: [{type: 'solution'}],
      hidden: ({parent}) => parent?.linkType !== 'solution',
      validation: (Rule) =>
        // Custom validation to ensure solution reference is provided if the link type is 'solution'
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'solution' && !value) {
            return 'Solution reference is required when Link Type is Solution'
          }
          return true
        }),
    }),
    defineField({
      name: 'solutionCategory',
      title: 'Solution Category',
      type: 'reference',
      to: [{type: 'solutionCategory'}],
      hidden: ({parent}) => parent?.linkType !== 'solutionCategory',
      validation: (Rule) =>
        // Custom validation to ensure solutionCategory reference is provided if the link type is 'solutionCategory'
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'solutionCategory' && !value) {
            return 'Solution Category reference is required when Link Type is Solution Category'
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
        // Custom validation to ensure email address is provided if the link type is 'email'
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'email' && !value) {
            return 'Email address is required when Link Type is Email'
          }
          return true
        }),
    }),
    defineField({
      name: 'categoryType',
      title: 'Category Type',
      type: 'string',
      description: 'This will link to the category listing page (e.g., /webinars, /events, /resources)',
      hidden: ({parent}) => !['blog', 'news', 'webinar', 'event', 'caseStudy', 'resourceCategory'].includes(parent?.linkType),
      readOnly: true,
      initialValue: ({parent}: any) => {
        const categoryMap: { [key: string]: string } = {
          blog: '/blog',
          news: '/news', 
          webinar: '/webinars',
          event: '/events',
          caseStudy: '/case-studies',
          resourceCategory: '/resources'
        };
        return categoryMap[parent?.linkType] || '';
      },
    }),
    defineField({
      name: 'openInNewTab',
      title: 'Open in new tab',
      type: 'boolean',
      initialValue: false,
    }),
  ],
})

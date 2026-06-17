import {defineField, defineType} from 'sanity'
import {LinkIcon} from '@sanity/icons'
import {RESOURCE_TYPES, LINK_TYPE_OPTIONS} from '../../lib/constants'

/**
 * Optional Link schema object. This is similar to the regular link object but
 * without required validation on the text field, making it truly optional.
 */

export const optionalLink = defineType({
  name: 'optionalLink',
  title: 'Optional Link',
  type: 'object',
  icon: LinkIcon,
  fields: [
    defineField({
      name: 'text',
      title: 'Link Text',
      type: 'string',
      description: 'The visible text for the link',
      // No required validation here - this is what makes it optional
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
        Rule.custom((value, context: any) => {
          // Only validate if text is provided (indicating user wants to use this link)
          if (context.parent?.linkType === 'href' && context.parent?.text && !value) {
            return 'URL is required when Link Type is URL and Link Text is provided'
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
          if (context.parent?.linkType === 'page' && context.parent?.text && !value) {
            return 'Page reference is required when Link Type is Page and Link Text is provided'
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
      hidden: ({parent}) => parent?.linkType !== 'page',
      validation: (Rule) =>
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'page' && value) {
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
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'resource' && context.parent?.text && !value) {
            return 'Resource reference is required when Link Type is Resource and Link Text is provided'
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
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'solution' && context.parent?.text && !value) {
            return 'Solution reference is required when Link Type is Solution and Link Text is provided'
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
        Rule.custom((value, context: any) => {
          if (context.parent?.linkType === 'solutionCategory' && context.parent?.text && !value) {
            return 'Solution Category reference is required when Link Type is Solution Category and Link Text is provided'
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
          if (context.parent?.linkType === 'email' && context.parent?.text && !value) {
            return 'Email address is required when Link Type is Email and Link Text is provided'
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
})
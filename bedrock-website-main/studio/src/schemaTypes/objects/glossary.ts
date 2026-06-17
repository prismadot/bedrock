import {defineField, defineType} from 'sanity'
import {BookIcon} from '@sanity/icons'

const ALPHABET = Array.from({length: 26}, (_, i) => String.fromCharCode(97 + i))

const alphabetFields = ALPHABET.map((letter) => {
  return defineField({
    name: `${letter}Term`,
    title: `${letter.toLocaleUpperCase()} Term`,
    type: 'array',
    of: [
      {
        type: 'object',
        fields: [
          defineField({
            name: 'term',
            title: 'Term',
            type: 'string',
            validation: (Rule) => Rule.required(),
          }),
          defineField({
            name: 'definition',
            title: 'Definition',
            type: 'array',
            of: [
              {
                type: 'block',
                styles: [{title: 'Normal', value: 'normal'}],
                lists: [],
                marks: {
                  decorators: [
                    {title: 'Strong', value: 'strong'},
                    {title: 'Emphasis', value: 'em'},
                    {title: 'Code', value: 'code'},
                  ],
                  annotations: [
                    {
                      title: 'URL',
                      name: 'link',
                      type: 'object',
                      fields: [
                        {
                          title: 'URL',
                          name: 'href',
                          type: 'url',
                          validation: (Rule) => Rule.required(),
                        },
                        {
                          title: 'Open in new tab',
                          name: 'blank',
                          type: 'boolean',
                          initialValue: true,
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
            title: 'term',
            subtitle: 'definition',
          },
          prepare({title, subtitle}) {
            const plainText =
              subtitle
                ?.map((block: any) =>
                  block._type === 'block'
                    ? block.children?.map((child: any) => child.text).join('')
                    : '',
                )
                .join(' ') || 'No definition'
            return {
              title: title || 'Untitled Term',
              subtitle: plainText.length > 80 ? `${plainText.substring(0, 80)}...` : plainText,
            }
          },
        },
      },
    ],
  })
})

const selectFields = ALPHABET.reduce(
  (acc, letter) => {
    acc[`${letter}Term`] = `${letter}Term`
    return acc
  },
  {} as Record<string, string>,
)

export const glossary = defineType({
  name: 'glossary',
  title: 'Glossary',
  type: 'object',
  icon: BookIcon,
  fields: [
    defineField({
      name: 'heading',
      title: 'Section Heading',
      type: 'string',
      description: 'Optional heading to display above the glossary',
    }),
    ...alphabetFields,
    defineField({
      name: 'metadata',
      title: 'SEO & Social Media',
      type: 'metadata',
      description: 'Search engine optimization and social media sharing settings',
    }),
  ],
  preview: {
    select: {
      heading: 'heading',
      ...selectFields,
    },
    prepare(selection) {
      const {heading, ...letterTerms} = selection

      const totalCount = Object.values(letterTerms).reduce((count: number, terms) => {
        return count + (Array.isArray(terms) ? terms.length : 0)
      }, 0)

      const lettersWithTerms = Object.values(letterTerms).filter(
        (terms) => Array.isArray(terms) && terms.length > 0,
      ).length

      return {
        title: heading || 'Glossary',
        subtitle: `${totalCount} term${totalCount !== 1 ? 's' : ''} across ${lettersWithTerms} letter${lettersWithTerms !== 1 ? 's' : ''}`,
      }
    },
  },
})

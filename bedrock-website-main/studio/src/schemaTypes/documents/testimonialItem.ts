import {TextIcon} from '@sanity/icons'
import {defineField, defineType} from 'sanity'

/**
 * Testimonial schema.  Define and edit the fields for the 'person' content type.
 * Learn more: https://www.sanity.io/docs/schema-types
 */

export const testimonialItem = defineType({
  name: 'testimonialItem',
  title: 'Testimonial',
  icon: TextIcon,
  type: 'document',
  fields: [
    defineField({
      name: 'quote',
      title: 'Quote',
      type: 'text',
      rows: 5,
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description: 'Optional chip rendered on top of the card in the strip layout',
    }),
    defineField({
      name: 'authorName',
      title: 'Author Name',
      type: 'string',
      description: 'Optional.',
    }),
    defineField({
      name: 'authorTitle',
      title: 'Author Title',
      type: 'string',
      description: 'Optional.',
    }),
    defineField({
      name: 'authorCompany',
      title: 'Author Company',
      type: 'string',
      description: 'Optional.',
    }),
    defineField({
      name: 'authorImage',
      title: 'Image',
      type: 'image',
      description:
        "Optional headshot or company logo. Shown on the card only when 'Show image' is enabled on the testimonial section. Displayed without cropping.",
      fields: [
        defineField({
          name: 'alt',
          type: 'string',
          title: 'Alternative text',
          description: 'Important for SEO and accessibility.',
          validation: (rule) => {
            return rule.custom((alt, context) => {
              if ((context.document?.picture as any)?.asset?._ref && !alt) {
                return 'Required'
              }
              return true
            })
          },
        }),
      ],
      options: {
        hotspot: true,
        aiAssist: {
          imageDescriptionField: 'alt',
        },
      },
    }),
  ],
  preview: {
    select: {
      authorName: 'authorName',
      authorTitle: 'authorTitle',
      authorCompany: 'authorCompany',
      quote: 'quote',
      media: 'authorImage',
    },
    prepare({authorName, authorTitle, authorCompany, quote, media}) {
      // Combine name, title and company into a single preview title, e.g.
      // "Jane Doe — CTO, Acme". Each part is optional, so skip the blanks.
      const roleAtCompany = [authorTitle, authorCompany].filter(Boolean).join(', ')
      const title = [authorName, roleAtCompany].filter(Boolean).join(' — ')
      return {
        title: title || 'Anonymous testimonial',
        subtitle: quote,
        media,
      }
    },
  },
})

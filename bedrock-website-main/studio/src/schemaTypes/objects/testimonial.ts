import {defineField, defineType} from 'sanity'
import {UserIcon} from '@sanity/icons'

// Limited PortableText: single 'normal' style, inline marks only (strong, em),
// no lists or annotations. Multiple blocks render as line breaks via SectionHeading.
const limitedBlockContent = [
  {
    type: 'block',
    styles: [{title: 'Normal', value: 'normal'}],
    lists: [],
    marks: {
      decorators: [
        {title: 'Strong', value: 'strong'},
        {title: 'Italic', value: 'em'},
      ],
      annotations: [],
    },
  },
]

export const testimonial = defineType({
  name: 'testimonial',
  title: 'Testimonial',
  type: 'object',
  icon: UserIcon,
  fields: [
    defineField({
      name: 'labelText',
      title: 'Label text',
      type: 'string',
      description: 'Optional eyebrow label displayed above the heading',
    }),
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional heading above the cards. Use Strong (bold) to mark portions that render in brand-primary purple. Use new paragraphs for line breaks.',
    }),
    defineField({
      name: 'subheading',
      title: 'Sub Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Optional subheading below the heading. Supports bold + line breaks.',
    }),
    defineField({
      name: 'testimonials',
      title: 'Select Testimonials',
      type: 'array',
      of: [
        {
          type: 'reference',
          to: [{type: 'testimonialItem'}],
        },
      ],
      validation: (Rule) => Rule.required().min(1).max(10),
      description: 'Select testimonials to display in this section.',
    }),
    defineField({
      name: 'autoAdvance',
      title: 'Auto-advance carousel',
      type: 'boolean',
      initialValue: false,
      description:
        'When enabled (and 3+ testimonials are shown), the cards slowly advance on their own and pause on hover. Leave off for a static strip the visitor steps through with the dots.',
    }),
    defineField({
      name: 'showImages',
      title: 'Show image',
      type: 'boolean',
      initialValue: false,
      description:
        "When enabled, each card shows that testimonial's image (headshot or logo, if one is set), displayed without cropping. Leave off to hide all images in this section.",
    }),
  ],
  preview: {
    select: {
      testimonials: 'testimonials',
    },
    prepare({testimonials}) {
      const count = testimonials?.length || 0
      const firstAuthor = testimonials?.[0]?.authorName
      return {
        title: firstAuthor ? `Testimonial from ${firstAuthor}` : 'Testimonial',
        subtitle: `${count} testimonial${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

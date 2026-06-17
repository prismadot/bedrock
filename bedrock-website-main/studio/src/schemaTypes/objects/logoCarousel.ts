import { defineField, defineType } from 'sanity';

export const logoCarousel = defineType({
  name: 'logoCarousel',
  title: 'Logo Carousel',
  type: 'object',
  icon: () => '🎠',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'string',
      description: 'Optional heading text above the logo carousel',
      initialValue: 'Trusted by leading institutions and ground-breaking innovators',
    }),
    defineField({
      name: 'variant',
      title: 'Style',
      type: 'string',
      description:
        'Default = boxed section with a large heading. Customers row = full-width strip with a lime eyebrow label and up to 6 logos in one evenly-spaced row (matches the "Our customers" design).',
      options: {
        list: [
          {title: 'Default (boxed, large heading)', value: 'default'},
          {title: 'Customers row (full-width, eyebrow, 6 per row)', value: 'customers'},
        ],
        layout: 'radio',
      },
      initialValue: 'default',
    }),
    defineField({
      name: 'logos',
      title: 'Logos',
      type: 'array',
      of: [
        {
          type: 'object',
          name: 'logoItem',
          title: 'Logo Item',
          fields: [
            defineField({
              name: 'name',
              title: 'Company Name',
              type: 'string',
              description: 'Name of the company (used for accessibility)',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'logo',
              title: 'Logo Image',
              type: 'image',
              options: {
                hotspot: true,
              },
              fields: [
                {
                  name: 'alt',
                  type: 'string',
                  title: 'Alt Text',
                  description: 'Important for accessibility and SEO',
                },
              ],
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'url',
              title: 'Website URL',
              type: 'url',
              description: 'Optional link to company website',
              validation: (Rule) =>
                Rule.uri({
                  scheme: ['http', 'https'],
                }),
            }),
          ],
          preview: {
            select: {
              title: 'name',
              media: 'logo',
              subtitle: 'url',
            },
            prepare({ title, media, subtitle }) {
              return {
                title: title || 'Untitled Logo',
                media,
                subtitle: subtitle || 'No website URL',
              };
            },
          },
        },
      ],
      validation: (Rule) => Rule.min(1).max(20).error('Please add between 1 and 20 logos'),
    }),
    defineField({
      name: 'autoplay',
      title: 'Autoplay',
      type: 'boolean',
      description: 'Enable automatic sliding',
      initialValue: true,
    }),
    defineField({
      name: 'autoplayDelay',
      title: 'Autoplay Delay (ms)',
      type: 'number',
      description: 'Time between slides in milliseconds',
      initialValue: 2500,
      validation: (Rule) => Rule.min(1000).max(10000),
      hidden: ({ parent }) => !parent?.autoplay,
    }),
    defineField({
      name: 'loop',
      title: 'Loop',
      type: 'boolean',
      description: 'Enable continuous loop mode',
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      heading: 'heading',
      logos: 'logos',
    },
    prepare({ heading, logos }) {
      const logoCount = logos?.length || 0;
      return {
        title: heading || 'Logo Carousel',
        subtitle: `${logoCount} logo${logoCount !== 1 ? 's' : ''}`,
      };
    },
  },
});
import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'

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

const heroPanelItem = {
  name: 'heroPanelItem',
  title: 'Hero Panel',
  type: 'object',
  fields: [
    defineField({
      name: 'heading',
      title: 'Heading',
      type: 'array',
      of: limitedBlockContent,
      description:
        'Use Strong (bold) to mark portions that render in brand-primary purple. Use Italic for emphasis. Use new paragraphs for line breaks.',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'subHeading',
      title: 'Subheading',
      type: 'array',
      of: limitedBlockContent,
    }),
    defineField({
      name: 'cta',
      title: 'CTA',
      type: 'cta',
      description: 'Optional button rendered below this panel\'s subheading.',
    }),
  ],
  preview: {
    select: {title: 'heading'},
    prepare({title}: {title?: string}) {
      return {title: title || 'Hero Panel'}
    },
  },
}

export const heroPanels = defineType({
  name: 'heroPanels',
  title: 'Hero Panels',
  type: 'object',
  icon: DocumentTextIcon,
  description:
    'Dual-panel hero. Each panel can have its own CTA. Background image optional — falls back to the linear-gradient when not set.',
  fields: [
    defineField({
      name: 'panels',
      title: 'Panels',
      type: 'array',
      of: [heroPanelItem as any],
      validation: (Rule) => Rule.required().min(1).max(2),
    }),
    defineField({
      name: 'backgroundImage',
      title: 'Background Image (desktop)',
      type: 'image',
      description:
        'Optional background image. When set, covers the linear-gradient. Used at all viewports unless a Mobile Background Image is also set.',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
    defineField({
      name: 'mobileBackgroundImage',
      title: 'Background Image (mobile)',
      type: 'image',
      description:
        'Optional mobile-specific background image. Shown below the md: breakpoint. When unset, the desktop background image is used at all viewports.',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
    defineField({
      name: 'brandGlyph',
      title: 'Brand Glyph',
      type: 'image',
      description: 'Optional decorative overlay (e.g. brand mark).',
      options: {hotspot: true},
      fields: [defineField({name: 'alt', title: 'Alt Text', type: 'string'})],
    }),
  ],
  preview: {
    select: {
      panel1: 'panels.0.heading',
      panel2: 'panels.1.heading',
      media: 'backgroundImage',
    },
    prepare({panel1, panel2, media}) {
      const title = panel1 && panel2 ? `${panel1} / ${panel2}` : panel1 || 'Hero Panels'
      return {title, subtitle: 'Hero Panels', media}
    },
  },
})

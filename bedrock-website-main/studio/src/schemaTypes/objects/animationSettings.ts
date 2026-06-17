import { defineField, defineType } from 'sanity'

/**
 * Animation Settings Object Type
 * Reusable animation configuration for the site
 */
export const animationSettings = defineType({
  name: 'animationSettings',
  title: 'Animation Settings',
  type: 'object',
  fields: [
    defineField({
      name: 'enabled',
      title: 'Enable Animations',
      type: 'boolean',
      description: 'Turn animations on or off globally',
      initialValue: true,
    }),
    defineField({
      name: 'reducedMotion',
      title: 'Reduced Motion Behavior',
      type: 'string',
      description: 'How to handle user motion preferences',
      options: {
        list: [
          { title: 'Respect User Preference', value: 'respect' },
          { title: 'Always Enable Animations', value: 'force-on' },
          { title: 'Always Disable Animations', value: 'force-off' },
        ],
        layout: 'radio',
      },
      initialValue: 'respect',
    }),
    defineField({
      name: 'mobile',
      title: 'Mobile Settings',
      type: 'object',
      description: 'Animation behavior on mobile devices',
      fields: [
        defineField({
          name: 'reduced',
          title: 'Reduce Animations on Mobile',
          type: 'boolean',
          description: 'Simplify animations on mobile devices for better performance',
          initialValue: true,
        }),
        defineField({
          name: 'threshold',
          title: 'Mobile Breakpoint (px)',
          type: 'number',
          description: 'Screen width threshold to trigger mobile mode',
          initialValue: 768,
          validation: (Rule) => Rule.min(320).max(1024),
        }),
      ],
    }),
    defineField({
      name: 'presets',
      title: 'Animation Presets',
      type: 'object',
      description: 'Default animation styles for components',
      fields: [
        defineField({
          name: 'buttonHover',
          title: 'Button Hover Effect',
          type: 'string',
          description: 'Default animation for button hover states',
          options: {
            list: [
              { title: 'Lift Effect', value: 'lift' },
              { title: 'Scale Effect', value: 'scale' },
              { title: 'Glow Effect', value: 'glow' },
              { title: 'No Animation', value: 'none' },
            ],
          },
          initialValue: 'lift',
        }),
        defineField({
          name: 'textEntrance',
          title: 'Text Entrance Effect',
          type: 'string',
          description: 'Default animation for text elements appearing on scroll',
          options: {
            list: [
              { title: 'Fade In', value: 'fadeIn' },
              { title: 'Slide Up', value: 'slideUp' },
              { title: 'Slide In from Left', value: 'slideIn' },
              { title: 'No Animation', value: 'none' },
            ],
          },
          initialValue: 'fadeIn',
        }),
        defineField({
          name: 'intensity',
          title: 'Animation Intensity',
          type: 'number',
          description: 'Global animation intensity multiplier (0.5 = subtle, 1.0 = normal, 1.5 = strong)',
          initialValue: 1,
          validation: (Rule) => Rule.min(0.5).max(1.5).precision(1),
        }),
      ],
    }),
  ],
  preview: {
    select: {
      enabled: 'enabled',
      buttonHover: 'presets.buttonHover',
      textEntrance: 'presets.textEntrance',
    },
    prepare({ enabled, buttonHover, textEntrance }) {
      return {
        title: enabled ? 'Animations Enabled' : 'Animations Disabled',
        subtitle: `Button: ${buttonHover || 'lift'}, Text: ${textEntrance || 'fadeIn'}`,
      }
    },
  },
})
import {defineField, defineType} from 'sanity'
import {CubeIcon} from '@sanity/icons'

export const platformFeatures = defineType({
  name: 'platformFeatures',
  title: 'Platform Features',
  type: 'object',
  icon: CubeIcon,
  fields: [
    defineField({
      name: 'sections',
      title: 'Platform Sections',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'sectionHeading',
              title: 'Section Heading',
              type: 'sectionHeading',
              description: 'Optional heading configuration for this platform section',
            }),
            defineField({
              name: 'platformFeatureCta',
              title: 'Platform Feature CTA',
              type: 'cta',
              description: 'Call to action displayed at the bottom of the section',
            }),
            defineField({
              name: 'features',
              title: 'Features',
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    defineField({
                      name: 'showEyebrow',
                      title: 'Show Eyebrow',
                      type: 'boolean',
                      description: 'Toggle to show or hide the eyebrow above the title (Column Variant Only)',
                      initialValue: true,
                    }),
                    defineField({
                      name: 'eyebrow',
                      title: 'Feature Eyebrow',
                      type: 'string',
                      description:
                        'Optionally choose a string to display above the title (Column Variant Only)',
                      hidden: ({parent}) => !parent?.showEyebrow,
                    }),
                    defineField({
                      name: 'title',
                      title: 'Feature Title',
                      type: 'string',
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'description',
                      title: 'Feature Description',
                      type: 'text',
                      rows: 4,
                      validation: (Rule) => Rule.required(),
                    }),
                    defineField({
                      name: 'mediaType',
                      title: 'Media Type',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Image', value: 'image'},
                          {title: 'Video', value: 'video'},
                        ],
                        layout: 'radio',
                      },
                      initialValue: 'image',
                      description: 'Choose whether to display an image or video for this feature',
                    }),
                    defineField({
                      name: 'image',
                      title: 'Feature Image',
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
                      description:
                        'Image for the feature, location is dependent on the feature variant',
                      hidden: ({parent}) => parent?.mediaType === 'video',
                    }),
                    defineField({
                      name: 'video',
                      title: 'Feature Video',
                      type: 'file',
                      options: {
                        accept: 'video/*',
                      },
                      description: 'Video file for the feature (MP4 recommended). Will autoplay when in viewport with no controls.',
                      hidden: ({parent}) => parent?.mediaType !== 'video',
                    }),
                    defineField({
                      name: 'cta',
                      title: 'Feature CTA',
                      type: 'cta',
                      description: 'Call to action for this feature (only shown when section CTA is enabled)',
                    }),
                  ],
                  validation: (Rule) =>
                    Rule.custom((doc) => {
                      const {mediaType, image, video} = doc || {}
                      
                      // If mediaType is image (or not set), require image
                      if (!mediaType || mediaType === 'image') {
                        if (!image) {
                          return 'An image is required when Media Type is set to Image'
                        }
                      }
                      
                      // If mediaType is video, require video
                      if (mediaType === 'video') {
                        if (!video) {
                          return 'A video file is required when Media Type is set to Video'
                        }
                      }
                      
                      return true
                    }),
                  preview: {
                    select: {
                      title: 'title',
                      subtitle: 'description',
                      mediaType: 'mediaType',
                      image: 'image',
                    },
                    prepare({title, subtitle, mediaType, image}) {
                      return {
                        title: title || 'Untitled Feature',
                        subtitle: `${mediaType === 'video' ? '🎥' : '📷'} ${subtitle ? subtitle.substring(0, 60) + '...' : 'No description'}`,
                        media: image,
                      }
                    },
                  },
                },
              ],
              validation: (Rule) => Rule.required().min(1),
            }),
            defineField({
              name: 'variant',
              title: 'Feature Variant',
              type: 'string',
              options: {
                list: [
                  {title: 'Standard (Rows)', value: 'rows'},
                  {title: 'Columns', value: 'columns'},
                  {title: 'Cards', value: 'card'},
                ],
              },
              initialValue: 'rows',
            }),
          ],
          preview: {
            select: {
              title: 'sectionHeading.heading',
              features: 'features',
            },
            prepare({title, features}) {
              const count = features?.length || 0
              return {
                title: title || 'Untitled Section',
                subtitle: `${count} feature${count !== 1 ? 's' : ''}`,
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
    }),
  ],
  preview: {
    select: {
      sections: 'sections',
    },
    prepare({sections}) {
      const count = sections?.length || 0
      const firstSection = sections?.[0]?.sectionHeading?.heading
      return {
        title: firstSection ? `Platform Features: ${firstSection}` : 'Platform Features',
        subtitle: `${count} section${count !== 1 ? 's' : ''}`,
      }
    },
  },
})

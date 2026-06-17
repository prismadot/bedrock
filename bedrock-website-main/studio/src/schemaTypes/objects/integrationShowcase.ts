import {defineField, defineType, StringInputProps, useFormValue} from 'sanity'
import {PlugIcon} from '@sanity/icons'

function ListOverrideField(props: StringInputProps) {
  const pathToBlock = props.path.slice(0, -3) // Remove ['integrations', index, 'category']
  const integrationShowcaseBlock = useFormValue(pathToBlock)

  //@ts-ignore
  const categories = integrationShowcaseBlock?.categories || []
  const options = [
    ...categories.map((cat: any) => ({
      title: cat.label || cat.id,
      value: cat.id,
    })),
  ]

  //@ts-ignore
  props.schemaType.options.list = options

  return props.renderDefault(props)
}

export const integrationShowcase = defineType({
  name: 'integrationShowcase',
  title: 'Integration Showcase',
  type: 'object',
  icon: PlugIcon,
  fields: [
    defineField({
      name: 'categories',
      title: 'Categories',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'id',
              title: 'Category ID',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'Unique identifier (e.g., "workflow", "saas")',
            }),
            defineField({
              name: 'label',
              title: 'Category Label',
              type: 'string',
              validation: (Rule) => Rule.required(),
              description: 'Display name for the category (e.g., "Workflow", "SaaS")',
            }),
          ],
          preview: {
            select: {
              title: 'label',
              subtitle: 'id',
            },
            prepare({title, subtitle}) {
              return {
                title: title || 'Untitled Category',
                subtitle: subtitle || 'No ID',
              }
            },
          },
        },
      ],
      validation: (Rule) => Rule.required().min(1),
      description: 'Define the categories that will appear as tabs',
    }),
    defineField({
      name: 'integrations',
      title: 'Integrations',
      type: 'array',
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'title',
              title: 'Integration Title',
              type: 'string',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'description',
              title: 'Description',
              type: 'text',
              rows: 4,
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'category',
              title: 'Category',
              type: 'string',
              validation: (Rule) => Rule.required(),
              components: {
                input: ListOverrideField,
              },
              options: {
                // @ts-ignore
                listGenerator: ({document}) => {
                  const groups = (document.categories || []).map((group: any) => {
                    return {title: group.label, value: group.id}
                  })
                  return groups
                },
                layout: 'dropdown',
              },
              description: 'Select from the categories defined above',
            }),
            defineField({
              name: 'logo',
              title: 'Logo',
              type: 'image',
              options: {
                hotspot: true,
              },
              description: 'Company/service logo',
              fields: [
                defineField({
                  name: 'alt',
                  title: 'Alt Text',
                  type: 'string',
                  description: 'Important for accessibility and SEO',
                }),
              ],
            }),
          ],
          preview: {
            select: {
              title: 'title',
              subtitle: 'category',
              media: 'logo',
            },
            prepare({title, subtitle, media}) {
              return {
                title: title || 'Untitled Integration',
                subtitle: subtitle || 'No category',
                media,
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
      integrations: 'integrations',
      categories: 'categories',
    },
    prepare({integrations, categories}) {
      const integrationCount = integrations?.length || 0
      const categoryCount = categories?.length || 0
      return {
        title: 'Integration Showcase',
        subtitle: `${categoryCount} categories, ${integrationCount} integrations`,
      }
    },
  },
})

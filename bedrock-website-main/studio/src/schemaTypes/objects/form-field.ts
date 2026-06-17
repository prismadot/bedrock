import {defineField, defineType} from 'sanity'
import {DocumentTextIcon} from '@sanity/icons'

export const formField = defineType({
  name: 'formField',
  title: 'Form Field',
  type: 'object',
  icon: DocumentTextIcon,
  fields: [
    defineField({
      name: 'name',
      title: 'Field Name',
      type: 'string',
      description:
        'HubSpot field identifier (e.g., firstname, lastname, company, email, hs_linkedin_url)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'label',
      title: 'Label',
      type: 'string',
      description:
        'Display label for the form field (Optionally leave empty to only show the Placeholder)',
    }),
    defineField({
      name: 'placeholder',
      title: 'Placeholder',
      type: 'string',
      description:
        'Placeholder text for the input field (Optionally leave empty to only show the Label)',
    }),
    defineField({
      name: 'fieldType',
      title: 'Field Type',
      type: 'string',
      options: {
        list: [
          {title: 'Text', value: 'text'},
          {title: 'Email', value: 'email'},
          {title: 'Telephone', value: 'tel'},
          {title: 'URL', value: 'url'},
          {title: 'Text Area', value: 'textarea'},
          {title: 'Dropdown', value: 'dropdown'},
          {title: 'Radio Button', value: 'radio'},
          {title: 'Checkbox', value: 'checkbox'},
          {title: 'File Upload', value: 'file'},
        ],
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'options',
      title: 'Options',
      type: 'array',
      description: 'Options for dropdown and radio button fields',
      hidden: ({parent}) => !['dropdown', 'radio'].includes(parent?.fieldType),
      of: [
        {
          type: 'object',
          fields: [
            defineField({
              name: 'label',
              title: 'Display Label',
              type: 'string',
              description: 'Text shown to user',
              validation: (Rule) => Rule.required(),
            }),
            defineField({
              name: 'value',
              title: 'Value',
              type: 'string',
              description: 'Value sent to HubSpot',
              validation: (Rule) => Rule.required(),
            }),
          ],
          preview: {
            select: {
              label: 'label',
              value: 'value',
            },
            prepare({label, value}) {
              return {
                title: label,
                subtitle: `Value: ${value}`,
              }
            },
          },
        },
      ],
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (['dropdown', 'radio'].includes(context.parent?.fieldType)) {
            if (!value || value.length === 0) {
              return 'Options are required when field type is dropdown or radio'
            }
            if (value.length < 2) {
              return 'Must have at least 2 options'
            }
          }
          return true
        }),
    }),
    defineField({
      name: 'defaultValue',
      title: 'Default Value',
      type: 'string',
      description: 'Default selected value (must match one of the option values)',
      hidden: ({parent}) => !['dropdown', 'radio'].includes(parent?.fieldType),
    }),
    defineField({
      name: 'required',
      title: 'Required Field',
      type: 'boolean',
      description: 'Whether this field is required',
      initialValue: false,
    }),
    defineField({
      name: 'requiredMessage',
      title: 'Required Message',
      type: 'string',
      description: 'Custom validation message when field is required but empty',
      hidden: ({parent}) => !parent?.required,
      validation: (Rule) =>
        Rule.custom((value, context) => {
          if (context.parent?.required && !value) {
            return 'Required message is needed when field is required'
          }
          return true
        }),
    }),
    defineField({
      name: 'rows',
      title: 'Rows',
      type: 'number',
      description: 'Number of rows for textarea fields',
      hidden: ({parent}) => parent?.fieldType !== 'textarea',
      initialValue: 4,
      validation: (Rule) => Rule.min(1).max(10),
    }),
    defineField({
      name: 'orientation',
      title: 'Radio Button Orientation',
      type: 'string',
      description: 'Layout orientation for radio buttons',
      hidden: ({parent}) => parent?.fieldType !== 'radio',
      options: {
        list: [
          {title: 'Vertical', value: 'vertical'},
          {title: 'Horizontal', value: 'horizontal'},
        ],
      },
      initialValue: 'vertical',
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'string',
      description: 'Additional description text for checkbox fields',
      hidden: ({parent}) => parent?.fieldType !== 'checkbox',
    }),
    defineField({
      name: 'acceptedFileTypes',
      title: 'Accepted File Types',
      type: 'array',
      description: 'Allowed file types (e.g., .pdf, .jpg, .png, image/*, application/pdf)',
      hidden: ({parent}) => parent?.fieldType !== 'file',
      of: [{type: 'string'}],
      options: {
        layout: 'tags',
      },
    }),
    defineField({
      name: 'maxFileSize',
      title: 'Max File Size (MB)',
      type: 'number',
      description: 'Maximum file size in megabytes',
      hidden: ({parent}) => parent?.fieldType !== 'file',
      validation: (Rule) => Rule.min(0.1).max(100),
      initialValue: 10,
    }),
    defineField({
      name: 'allowMultiple',
      title: 'Allow Multiple Files',
      type: 'boolean',
      description: 'Allow users to upload multiple files',
      hidden: ({parent}) => parent?.fieldType !== 'file',
      initialValue: false,
    }),
  ],
  preview: {
    select: {
      label: 'label',
      placeholder: 'placeholder',
      name: 'name',
      fieldType: 'fieldType',
      required: 'required',
      options: 'options',
    },
    prepare({label, placeholder, name, fieldType, required, options}) {
      const requiredText = required ? ' (required)' : ''
      const optionsText =
        ['dropdown', 'radio'].includes(fieldType) && options ? ` - ${options.length} options` : ''
      return {
        title: label || placeholder || name,
        subtitle: `${fieldType}${requiredText}${optionsText}`,
        media: DocumentTextIcon,
      }
    },
  },
})

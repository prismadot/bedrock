import {defineField, defineType} from 'sanity'
import {CheckmarkCircleIcon} from '@sanity/icons'

export const consentField = defineType({
  name: 'consentField',
  title: 'Consent Field',
  type: 'object',
  icon: CheckmarkCircleIcon,
  fields: [
    defineField({
      name: 'content',
      title: 'Consent Text',
      type: 'array',
      of: [
        {
          type: 'block',
          marks: {
            annotations: [
              {
                name: 'link',
                type: 'object',
                title: 'External Link',
                fields: [
                  {
                    name: 'href',
                    type: 'url',
                    title: 'URL',
                    validation: (Rule) => Rule.required(),
                  },
                  {
                    name: 'blank',
                    type: 'boolean',
                    title: 'Open in new tab',
                    initialValue: true,
                  },
                ],
              },
            ],
          },
        },
      ],
      description: 'Rich text content for the consent checkbox with link support',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'required',
      title: 'Required Field',
      type: 'boolean',
      description: 'Whether this consent checkbox is required for form submission',
      initialValue: false,
    }),
    defineField({
      name: 'hubspotFieldName',
      title: 'HubSpot Field Name',
      type: 'string',
      description: 'HubSpot field identifier for legal consent (e.g., GDPR_consent, marketing_consent)',
      placeholder: 'GDPR_consent',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      content: 'content',
      required: 'required',
      hubspotFieldName: 'hubspotFieldName',
    },
    prepare({content, required, hubspotFieldName}) {
      const text = content?.[0]?.children?.[0]?.text || 'Consent checkbox';
      const requiredText = required ? ' (required)' : '';
      return {
        title: text,
        subtitle: `${hubspotFieldName || 'No HubSpot field'}${requiredText}`,
        media: CheckmarkCircleIcon,
      }
    },
  },
})
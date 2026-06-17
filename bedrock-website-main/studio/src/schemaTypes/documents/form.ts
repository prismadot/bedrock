import {defineField, defineType} from 'sanity'
import {DocumentIcon} from '@sanity/icons'

export const form = defineType({
  name: 'form',
  title: 'Form',
  type: 'document',
  icon: DocumentIcon,
  fields: [
    defineField({
      name: 'title',
      title: 'Title',
      type: 'string',
      description: 'Internal title for the form (for CMS organization)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      description: 'URL-friendly identifier for the form',
      options: {
        source: 'title',
        maxLength: 96,
      },
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'fields',
      title: 'Form Fields',
      type: 'array',
      of: [{type: 'formField'}],
      description: 'Configure the fields that will appear in this form',
      validation: (Rule) => Rule.required().min(1),
    }),
    defineField({
      name: 'footer',
      title: 'Footer Content',
      type: 'blockContent',
      description: 'Optional footer content to display below the form (supports rich text and links)',
    }),
    defineField({
      name: 'enableConsent',
      title: 'Enable Consent Checkbox',
      type: 'boolean',
      description: 'Enable legal consent checkbox for GDPR compliance',
      initialValue: false,
    }),
    defineField({
      name: 'consentField',
      title: 'Consent Checkbox Configuration',
      type: 'consentField',
      description: 'Configure the consent checkbox for legal compliance (GDPR, etc.)',
      hidden: ({document}) => !document?.enableConsent,
    }),
    defineField({
      name: 'enableCaptcha',
      title: 'Enable reCAPTCHA',
      type: 'boolean',
      description: 'Enable Google reCAPTCHA v2 verification to prevent spam and bot submissions',
      initialValue: false,
    }),
    defineField({
      name: 'hubspotFormId',
      title: 'HubSpot Form ID',
      type: 'string',
      description: 'The HubSpot form ID that this form will submit to',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'webhookUrl',
      title: 'Webhook URL',
      type: 'url',
      description: 'The webhook URL that will be used to submit the form',
    }),
  ],
  preview: {
    select: {
      title: 'title',
      fieldsCount: 'fields.length',
      hubspotFormId: 'hubspotFormId',
    },
    prepare({title, fieldsCount, hubspotFormId}) {
      return {
        title: title || 'Untitled Form',
        subtitle: `${fieldsCount || 0} fields • HubSpot ID: ${hubspotFormId || 'Not set'}`,
        media: DocumentIcon,
      }
    },
  },
})
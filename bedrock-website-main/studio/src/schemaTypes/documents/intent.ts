import {defineField, defineType} from 'sanity'
import {BulbOutlineIcon} from '@sanity/icons'

/**
 * Intent schema. Define and edit the fields for the 'intent' content type.
 * Used for semantic intent classification and personalization.
 */

export const intent = defineType({
  name: 'intent',
  title: 'Intent Category',
  type: 'document',
  icon: BulbOutlineIcon,
  fields: [
    defineField({
      name: 'intentId',
      title: 'Intent ID',
      type: 'string',
      description: 'Unique identifier for this intent (e.g., data_discovery)',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'name',
      title: 'Intent Name',
      type: 'string',
      description: 'Human readable name',
      validation: (Rule) => Rule.required(),
    }),
    defineField({
      name: 'description',
      title: 'Description',
      type: 'text',
      description: 'What this intent represents',
    }),
    defineField({
      name: 'trainingText',
      title: 'Training Text',
      type: 'text',
      description:
        'All keywords, phrases, and search terms that should match this intent. Separate with spaces.',
      validation: (Rule) => Rule.required(),
    }),
  ],
  preview: {
    select: {
      title: 'name',
      subtitle: 'intentId',
    },
  },
})

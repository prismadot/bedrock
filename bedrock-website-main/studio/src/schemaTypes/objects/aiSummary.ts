import {defineField} from 'sanity'

/**
 * AI Summary field for content types
 * This field can be added to any document type that needs AI-generated summaries
 * for search results and content discovery.
 */

export const aiSummaryField = defineField({
  name: 'aiSummary',
  title: 'AI Summary',
  type: 'text',
  description:
    'Auto-generated summary for search results (150-200 words). This helps users quickly understand content relevance.',
  rows: 4,
  options: {
    // AI Assist configuration for auto-generation
    aiAssist: {
      aiType: 'summary',
      // Source fields to generate summary from
      sourceFields: ['content', 'title', 'excerpt', 'description'],
      instructions:
        'Generate a concise, informative summary (150-200 words) that captures the key points and value proposition of this content. Focus on what problems it solves and who would benefit from reading it.',
    },
  },
  validation: (Rule) =>
    Rule.custom((value) => {
      if (!value) return true
      const wordCount = value.trim().split(/\s+/).length
      if (wordCount < 100) return 'Summary should be at least 100 words for optimal context'
      if (wordCount > 250) return 'Summary should be under 250 words for optimal display'
      return true
    }),
})

// Alternative version with custom generation
export const aiSummaryFieldWithCustomPrompt = (customPrompt?: string) =>
  defineField({
    name: 'aiSummary',
    title: 'AI Summary',
    type: 'text',
    description: 'Auto-generated summary for search results',
    rows: 4,
    options: {
      aiAssist: {
        aiType: 'summary',
        sourceFields: ['content', 'title'],
        instructions:
          customPrompt || 'Generate a concise summary focusing on key benefits and use cases.',
      },
    },
  })

import { groq } from 'next-sanity'

// Fetch all active response types
export const responseTypesQuery = groq`
  *[_type == "responseType" && enabled == true] | order(priority desc) {
    _id,
    key,
    label,
    description,
    priority,
    patterns[] {
      pattern,
      weight,
      description
    },
    negativePatterns[] {
      pattern,
      description
    },
    minimumQueryLength,
    confidenceThreshold,
    defaultTemplate,
    fallbackBehavior,
    analytics
  }
`

// Fetch a specific response type by key
export const responseTypeByKeyQuery = groq`
  *[_type == "responseType" && key == $key && enabled == true][0] {
    _id,
    key,
    label,
    description,
    priority,
    patterns[] {
      pattern,
      weight,
      description
    },
    negativePatterns[] {
      pattern,
      description
    },
    minimumQueryLength,
    confidenceThreshold,
    defaultTemplate,
    fallbackBehavior,
    analytics
  }
`

// Fetch content with AI summaries
export const contentWithSummariesQuery = groq`
  *[_id in $ids && defined(aiSummary)] {
    _id,
    title,
    aiSummary,
    _type
  }
`

// Fetch summary templates with enhanced fields
export const summaryTemplatesQuery = groq`
  *[_type == "summaryTemplate" && enabled == true] | order(priority desc) {
    _id,
    queryPattern,
    responseType->{
      _id,
      key,
      label
    },
    summaryType,
    template,
    conditionalSections[] {
      condition,
      value,
      template
    },
    confidence,
    priority,
    inheritsFrom->{
      _id,
      template,
      conditionalSections
    },
    localization
  }
`

// Fetch summary triggers with enhanced fields
export const summaryTriggersQuery = groq`
  *[_type == "summaryTrigger" && enabled == true] {
    _id,
    name,
    pattern,
    additionalPatterns[] {
      pattern,
      operator,
      weight
    },
    responseType->{
      _id,
      key,
      label
    },
    summaryType,
    trainingText,
    contextAwareness {
      considerIntent,
      considerPreviousQueries,
      requiredIntents[]->{
        _id,
        intentId,
        name
      }
    },
    confidenceThreshold,
    minimumResults,
    nextSteps[] {
      _key,
      text,
      linkType,
      href,
      url,
      page->{
        _id,
        "slug": slug.current,
        title
      },
      resource->{
        _id,
        _type,
        "slug": slug.current,
        title
      },
      solution->{
        _id,
        "slug": slug.current,
        title,
        "categorySlug": category->slug.current
      },
      solutionCategory->{
        _id,
        "slug": slug.current,
        title
      },
      email,
      parameters,
      openInNewTab
    },
    customPrompt,
    analytics
  }
`

// Fetch all content with AI summaries for a specific type
export const contentWithSummariesByTypeQuery = groq`
  *[_type == $contentType && defined(aiSummary)] {
    _id,
    title,
    slug,
    aiSummary,
    _type,
    publishedAt
  } | order(publishedAt desc) [0...$limit]
`

// Fetch specific summary template by pattern match
export const summaryTemplateByPatternQuery = groq`
  *[_type == "summaryTemplate" && enabled == true && queryPattern match $pattern] | order(priority desc) [0] {
    _id,
    queryPattern,
    summaryType,
    template,
    confidence,
    priority
  }
`

// Fetch summary trigger by summary type
export const summaryTriggerByTypeQuery = groq`
  *[_type == "summaryTrigger" && enabled == true && summaryType == $summaryType] | order(_updatedAt desc) [0] {
    _id,
    pattern,
    summaryType,
    trainingText,
    confidenceThreshold,
    minimumResults,
    nextSteps[] {
      text,
      linkType,
      page->{
        _id,
        slug,
        title
      },
      resourceType,
      url
    }
  }
`

// Fetch all active summary triggers with analytics
export const allActiveTriggersQuery = groq`
  *[_type == "summaryTrigger" && enabled == true] {
    _id,
    name,
    pattern,
    summaryType,
    trainingText,
    confidenceThreshold,
    minimumResults,
    analytics,
    nextSteps[] {
      text,
      linkType,
      page->{
        _id,
        slug,
        title
      },
      resourceType,
      url
    }
  } | order(name asc)
`

// Check if content has AI summary
export const hasAISummaryQuery = groq`
  count(*[_id == $id && defined(aiSummary)]) > 0
`

// Fetch triggers by response type key
export const triggersByResponseTypeQuery = groq`
  *[_type == "summaryTrigger" && enabled == true && responseType->key == $responseTypeKey] {
    _id,
    name,
    pattern,
    additionalPatterns[] {
      pattern,
      operator,
      weight
    },
    responseType->{
      _id,
      key,
      label
    },
    trainingText,
    contextAwareness,
    confidenceThreshold,
    minimumResults,
    nextSteps[] {
      text,
      linkType,
      page->{
        _id,
        slug,
        title
      },
      resourceType,
      url
    },
    customPrompt,
    analytics
  }
`

// Fetch templates by response type key
export const templatesByResponseTypeQuery = groq`
  *[_type == "summaryTemplate" && enabled == true && responseType->key == $responseTypeKey] | order(priority desc) {
    _id,
    queryPattern,
    responseType->{
      _id,
      key,
      label
    },
    template,
    conditionalSections,
    confidence,
    priority,
    inheritsFrom->{
      _id,
      template,
      conditionalSections
    },
    localization
  }
`
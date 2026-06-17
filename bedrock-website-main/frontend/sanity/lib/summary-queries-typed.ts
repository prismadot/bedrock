// Typed GROQ queries for Summary System with populated references

// Query for response types with populated fields
export const responseTypesWithDetailsQuery = `
  *[_type == "responseType" && enabled == true] | order(priority desc) {
    _id,
    _type,
    key,
    label,
    description,
    patterns,
    negativePatterns,
    priority,
    confidenceThreshold,
    defaultTemplate,
    fallbackBehavior,
    minimumQueryLength,
    analytics,
    enabled,
    notes
  }
`;

// Query for templates with populated response type
export const templatesWithResponseTypeQuery = `
  *[_type == "summaryTemplate" && enabled == true] | order(priority desc) {
    _id,
    _type,
    title,
    queryPattern,
    "responseType": responseType->{
      _id,
      key,
      label
    },
    template,
    conditionalSections,
    "inheritsFrom": inheritsFrom->{
      _id,
      title,
      template
    },
    confidence,
    priority,
    enabled,
    localizationSettings,
    notes,
    summaryType
  }
`;

// Query for triggers with populated response type and next steps
export const triggersWithDetailsQuery = `
  *[_type == "summaryTrigger" && enabled == true] {
    _id,
    _type,
    title,
    pattern,
    additionalPatterns,
    "responseType": responseType->{
      _id,
      key,
      label
    },
    contextAwareness,
    enabled,
    trainingText,
    confidenceThreshold,
    minimumResults,
    customPrompt,
    nextSteps[]{
      _key,
      text,
      linkType,
      "page": page->{
        _id,
        slug
      },
      resourceType,
      url
    },
    analytics,
    notes,
    summaryType
  }
`;

// Query for templates by response type key
export const templatesByResponseTypeKeyQuery = `
  *[_type == "summaryTemplate" && responseType->key == $responseTypeKey && enabled == true] | order(priority desc) {
    _id,
    _type,
    title,
    queryPattern,
    template,
    conditionalSections,
    confidence,
    priority,
    enabled
  }
`;

// Query for triggers by response type key
export const triggersByResponseTypeKeyQuery = `
  *[_type == "summaryTrigger" && responseType->key == $responseTypeKey && enabled == true] {
    _id,
    _type,
    title,
    pattern,
    additionalPatterns,
    contextAwareness,
    nextSteps[]{
      _key,
      text,
      linkType,
      "page": page->{
        _id,
        slug
      },
      resourceType,
      url
    },
    confidenceThreshold,
    minimumResults
  }
`;

// Export all queries with clean names
export {
  responseTypesWithDetailsQuery as responseTypesQuery,
  templatesWithResponseTypeQuery as summaryTemplatesQuery,
  triggersWithDetailsQuery as summaryTriggersQuery
};
// TypeScript interfaces for Summary System

// Response Type schema
export interface ResponseType {
  _id: string;
  _type: "responseType";
  key: string; // Unique identifier (e.g., "technical")
  label: string; // Display name
  description?: string;
  patterns: Array<{
    _key: string;
    pattern: string; // Regex pattern
    weight: number; // 0-1 confidence weight
    description: string;
  }>;
  negativePatterns?: Array<{
    _key: string;
    pattern: string;
    description: string;
  }>;
  priority: number; // 1-100, higher evaluates first
  confidenceThreshold: number; // Min confidence to activate
  defaultTemplate: string; // Fallback template
  fallbackBehavior?: "useDefault" | "none";
  minimumQueryLength?: number;
  analytics?: {
    trackingEnabled: boolean;
    eventCategory: string;
  };
  enabled: boolean;
  notes?: string; // Internal documentation
}

// Summary Template schema
export interface SummaryTemplate {
  _id: string;
  _type: "summaryTemplate";
  title: string;
  queryPattern: string; // Regex to match
  responseType?: {
    _ref: string;
    _type: "reference";
  };
  template: string; // Template with placeholders
  conditionalSections?: Array<{
    _key: string;
    condition: "resultCountGreater" | "resultCountLess" | "noResults" | "resultTypeIs" | "queryContains";
    value: string; // Comparison value or intent ID
    template: string; // Conditional template text
  }>;
  inheritsFrom?: {
    _ref: string;
    _type: "reference";
  };
  confidence: number; // Template confidence score
  priority: number; // Evaluation order
  enabled: boolean;
  localizationSettings?: {
    supportedLocales: string[];
    defaultLocale: string;
    deviceType?: "mobile" | "desktop" | "voice";
  };
  notes?: string; // Internal documentation
  // Legacy field (hidden in schema)
  summaryType?: string;
}

// Summary Trigger schema
export interface SummaryTrigger {
  _id: string;
  _type: "summaryTrigger";
  title: string;
  pattern: string; // Primary regex pattern
  additionalPatterns?: Array<{
    _key: string;
    pattern: string;
    operator: "AND" | "OR" | "NOT";
    description: string;
  }>;
  responseType?: {
    _ref: string;
    _type: "reference";
  };
  contextAwareness?: {
    considerPreviousQueries: boolean;
    requiredIntents?: string[];
    maxQueryHistory?: number;
  };
  enabled: boolean;
  trainingText?: string;
  confidenceThreshold: number;
  minimumResults?: number;
  customPrompt?: string; // For AI generation
  nextSteps?: Array<{
    _key: string;
    text: string;
    linkType: "page" | "resource" | "external";
    page?: {
      _ref: string;
      _type: "reference";
    };
    resourceType?: string;
    url?: string;
  }>;
  analytics?: {
    trackingEnabled: boolean;
    eventCategory: string;
  };
  notes?: string; // Internal documentation
  // Legacy field (hidden in schema)
  summaryType?: string;
}

// Template placeholders
export interface TemplatePlaceholders {
  query: string; // User's search query
  results: string; // Comma-separated result titles
  topResult: string; // First result title
  resultCount: number; // Number of results
  intent?: string; // Detected user intent
  timestamp: string; // Current timestamp
  resultTypes: string; // Types of content found
}

// Summary API request types
export interface SummaryRequest {
  query: string;
  searchResults?: Array<{
    _id: string;
    title: string;
    excerpt?: string | null;
    _type?: string;
  }>;
  intent?: string;
}

// Summary API response types
export interface SummaryResponse {
  summary: {
    text: string;
    confidence: number;
    type: string | null; // Response type key
    shouldDisplay: boolean;
  };
  nextSteps?: Array<{
    text: string;
    link: string;
  }>;
  // Debug information (development only)
  debug?: {
    responseType: {
      selected: string | null;
      confidence: number;
      responseTypeKey: string | null;
      responseTypeLabel: string | null;
      allCandidates: Array<{
        key: string;
        label: string;
        confidence: number;
        matchedPatterns: string[];
        skippedReason?: string;
      }>;
    };
    template: {
      selected: string | null;
      confidence: number;
      matchedPattern: string | null;
      triggeredConditions: string[];
      skippedConditions: string[];
    };
    triggers: {
      evaluated: string[];
      selected: string | null;
    };
    placeholders: {
      query: string;
      topResult: string | null;
      resultCount: number;
      resultTypes: string | null;
    };
    processing: {
      cacheHit: boolean;
      processingTime: number;
      shouldDisplay: boolean;
      fallbackUsed: boolean;
    };
  };
}

// Cached summary type for internal use
export interface CachedSummary {
  data: SummaryResponse;
  timestamp: number;
}

// Populated Response Type with expanded references
export interface PopulatedResponseType extends Omit<ResponseType, "_id" | "_type"> {
  templates?: SummaryTemplate[];
  triggers?: SummaryTrigger[];
}

// Template evaluation context
export interface TemplateEvaluationContext {
  query: string;
  searchResults?: Array<{
    _id: string;
    title: string;
    excerpt?: string | null;
    _type?: string;
  }>;
  intent?: string;
  previousQueries?: string[];
}

// Conditional section types
export type ConditionalSectionCondition = 
  | "resultCountGreater"
  | "resultCountLess"
  | "noResults"
  | "resultTypeIs"
  | "queryContains";

// Pattern operator types
export type PatternOperator = "AND" | "OR" | "NOT";

// Link types for next steps
export type NextStepLinkType = "page" | "resource" | "external";

// Fallback behavior options
export type FallbackBehavior = "useDefault" | "none";

// Device types for localization
export type DeviceType = "mobile" | "desktop" | "voice";


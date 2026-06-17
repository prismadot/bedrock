# AI Assistant Complete Guide

## Table of Contents

1. [Executive Summary](#executive-summary)
2. [Purpose and Vision](#purpose-and-vision)
3. [Core Functionalities](#core-functionalities)
   - [Semantic Search](#semantic-search)
   - [Intent Classification](#intent-classification)
   - [Dynamic Summaries](#dynamic-summaries)
4. [Technical Architecture](#technical-architecture)
5. [Implementation Details](#implementation-details)
6. [Sanity CMS Integration](#sanity-cms-integration)
7. [API Reference](#api-reference)
8. [Configuration and Setup](#configuration-and-setup)
9. [Migration Guide](#migration-guide)
10. [Performance and Optimization](#performance-and-optimization)
11. [Troubleshooting](#troubleshooting)
12. [Future Roadmap](#future-roadmap)

## Executive Summary

The AI Assistant is a sophisticated, AI-powered module that transforms traditional search into an intelligent, context-aware experience. It combines three core technologies:

1. **Semantic Search** - Understanding user intent beyond keywords
2. **Intent Classification** - Detecting what users are trying to achieve
3. **Dynamic Summaries** - Generating contextual, helpful responses

The system is built with flexibility at its core, allowing content managers to control AI behavior entirely through Sanity CMS without any code changes.

## Purpose and Vision

### Primary Goals

- **Enhanced User Experience**: Move beyond keyword matching to understanding user intent
- **Intelligent Content Discovery**: Surface the most relevant content based on context
- **Personalized Journeys**: Guide users based on their detected intent
- **Scalable AI Framework**: Foundation for future conversational AI capabilities

### Business Value

- **Increased Engagement**: Users find what they need faster
- **Higher Conversion**: Intent-based CTAs and next steps
- **Reduced Support Load**: AI summaries answer common questions
- **Content Intelligence**: Understand what users are searching for

### Technical Excellence

- **Modern Architecture**: React 19, Next.js 15, TypeScript, Tailwind CSS v4
- **Real-time Updates**: Live Content API for instant changes
- **Performance Optimized**: Parallel processing, intelligent caching
- **Future-Ready**: Designed to evolve into full conversational AI

## Core Functionalities

### Semantic Search

Semantic search uses AI embeddings to understand the meaning behind user queries, not just matching keywords.

#### How It Works

```mermaid
graph LR
    A[User Query] --> B[Text Preprocessing]
    B --> C[Generate Embeddings]
    C --> D[Vector Search]
    D --> E[Sanity Content Index]
    E --> F[Ranked Results]
    F --> G[Return to User]
```

#### Technical Implementation

**API Endpoint**: `POST /api/search`

```typescript
// Request
{
  query: string; // User's search query (1-500 chars)
}

// Response
{
  results: Array<{
    _id: string;
    _type: string;
    title: string;
    slug: string;
    excerpt?: string;
    date?: string;
    _score?: number; // Relevance score (0-1)
  }>;
  query: string;
  totalResults: number;
}
```

#### Key Features

- **Sanity Embeddings**: Vector search powered by Sanity's embedding service
- **Sanity Integration**: Leverages Sanity's vector search
- **Context Awareness**: Understands synonyms and related concepts
- **Performance**: ~800ms average response time
- **Relevance Scoring**: Results ranked by semantic similarity

#### Configuration

```env
# Required environment variables
NEXT_PUBLIC_SANITY_PROJECT_ID=xxx
NEXT_PUBLIC_SANITY_DATASET=xxx
SANITY_API_EMBEDDINGS_TOKEN=xxx
```

#### Embeddings Index

- **Index Name**: `main-content-index`
- **Indexed Fields**: title, excerpt, content, aiSummary
- **Update Frequency**: Real-time on content changes

### Intent Classification

Intent classification analyzes user queries to understand their underlying goals and motivations.

#### How It Works

```mermaid
graph TB
    A[User Query] --> B[Parallel Processing]
    B --> C[Intent Embeddings]
    B --> D[Pattern Matching]
    C --> E[Vector Similarity]
    D --> F[Rule-based Scoring]
    E --> G[Confidence Calculation]
    F --> G
    G --> H{Confidence >= 70%?}
    H -->|Yes| I[Apply Intent]
    H -->|No| J[No Intent]
    I --> K[Personalization]
```

#### Intent Categories

1. **data_discovery** - Exploring data management solutions
2. **compliance_prep** - Compliance and regulatory concerns
3. **ai_security** - AI/ML security topics
4. **incident_response** - Security incident handling
5. **platform_evaluation** - Evaluating the product
6. **technical_implementation** - Technical how-to queries

#### Technical Implementation

**API Endpoint**: `POST /api/classify-intent`

```typescript
// Request
{
  query: string; // Query to classify
}

// Response
{
  intentId: string | null;
  confidence: number; // 0-1 score
  shouldApply: boolean; // true if confidence >= 0.7
  intentName?: string;
  description?: string;
  allResults?: Array<{
    intentId: string;
    name: string;
    confidence: number;
  }>;
}
```

#### Intent Tracking System

```typescript
// Stored in localStorage
{
  currentIntent: {
    intentId: string;
    intentName: string;
    confidence: number;
    timestamp: number;
    query: string;
  };
  history: IntentSession[]; // Last 10 classifications
  sessionStarted: number; // 24-hour sessions
}
```

#### Personalization Components

Based on detected intent, the system triggers:

1. **Intent Callouts** - Targeted CTAs
2. **Personalized Popups** - Educational content
3. **Intent-Aware Resources** - Recommended content

### Dynamic Summaries

The summary system generates intelligent, contextual responses based on query patterns and available content. **Important**: The summary system operates independently from intent classification - it uses deterministic pattern matching for predictable, business-controlled responses.

#### How It Works

```mermaid
sequenceDiagram
    participant User
    participant API
    participant Cache
    participant Sanity
    participant AI

    User->>API: Query + Search Results + Intent
    API->>Cache: Check cache
    alt Cache Hit
        Cache-->>API: Cached summary
    else Cache Miss
        API->>Sanity: Fetch response types
        API->>API: Calculate confidence
        API->>Sanity: Fetch templates/triggers
        API->>API: Evaluate conditionals
        opt AI Generation
            API->>AI: Generate with context
            AI-->>API: AI response
        end
        API->>Cache: Store result
    end
    API-->>User: Summary + Next Steps
```

#### Response Type System

The system uses dynamic response types managed in Sanity:

```typescript
interface ResponseType {
  key: string; // Unique identifier (e.g., "technical")
  label: string; // Display name
  description?: string; // Type description
  patterns: Array<{
    pattern: string; // Regex pattern
    weight: number; // 0-1 confidence weight
    description: string;
  }>;
  negativePatterns?: Array<{
    pattern: string;
    description: string;
  }>;
  priority: number; // 1-100, higher evaluates first
  confidenceThreshold: number; // Min confidence to activate
  defaultTemplate: string; // Fallback template
  fallbackBehavior?: string; // 'useDefault' | 'none'
  minimumQueryLength?: number; // Min query length
  analytics?: {
    trackingEnabled: boolean;
    eventCategory: string;
  };
  enabled: boolean;
  notes?: string; // Internal documentation
}
```

#### Summary Generation Pipeline

1. **Response Type Detection**

   ```typescript
   // Dynamic pattern matching with caching
   const patternCache = new Map<string, RegExp>();
   
   for (const responseType of responseTypes) {
     // Check negative patterns first
     if (hasNegativeMatch) continue;

     // Calculate weighted confidence
     let confidence = 0;
     for (const pattern of responseType.patterns) {
       const regex = getCompiledPattern(pattern.pattern);
       if (regex.test(query)) {
         confidence += pattern.weight;
       }
     }
     
     // Apply priority boost
     confidence *= (1 + responseType.priority / 100);
   }
   ```

2. **Template Selection & Evaluation**
   - Find templates matching response type
   - Evaluate conditional sections
   - Apply template inheritance
   - Replace placeholders with context

3. **Trigger Processing**
   - Match triggers by pattern and response type
   - Apply context awareness rules
   - Check required intents
   - Generate next steps

4. **AI Enhancement** (when enabled)
   - Use custom prompts from triggers
   - Merge multiple content summaries
   - Apply Sanity AI generation

#### Technical Implementation

**API Endpoint**: `POST /api/summary`

```typescript
// Request
{
  query: string;
  searchResults?: Array<{
    _id: string;
    title: string;
    excerpt?: string | null;
    _type?: string;
  }>;
}

// Response
{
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
}
```

#### Template System

Templates support advanced features including inheritance and conditional logic:

```typescript
interface SummaryTemplate {
  title: string;
  queryPattern: string; // Regex to match
  responseType: Reference; // Link to response type
  template: string; // Template with placeholders
  conditionalSections?: Array<{
    _key: string;
    condition: 'resultCountGreater' | 'resultCountLess' | 
               'noResults' | 'resultTypeIs' | 'queryContains';
    value: string; // Comparison value or intent ID
    template: string; // Conditional template text
  }>;
  inheritsFrom?: Reference; // Template inheritance
  confidence: number; // Template confidence score
  priority: number; // Evaluation order
  enabled: boolean;
  localizationSettings?: {
    supportedLocales: string[];
    defaultLocale: string;
    deviceType?: string; // mobile, desktop, voice
  };
  notes?: string; // Internal documentation
}
```

#### Real-World Template Example: Product Information Query

Here's a complete example showing how templates work in practice:

```typescript
// Template Configuration
{
  title: "Product Information Query",
  queryPattern: ".*product.*|.*pricing.*|.*features.*|.*demo.*|.*trial.*",
  responseType: -> "product", // Reference to Product Information response type
  
  // Base template with placeholders
  template: `Based on your interest in {{query}}, here's what we offer:

{{results}}

Our product provides comprehensive data security and governance solutions designed for modern enterprises.`,
  
  // Conditional sections that enhance the base template
  conditionalSections: [
    {
      _key: "many-results",
      condition: "resultCountGreater",
      value: "3",
      template: "\n\nWe have extensive resources about our product. Check out {{resultCount}} detailed guides covering features, pricing, and implementation."
    },
    {
      _key: "pricing-query",
      condition: "queryContains", 
      value: "pricing",
      template: "\n\nFor detailed pricing information and custom enterprise quotes, our sales team can provide a personalized consultation based on your specific needs."
    }
  ],
  
  confidence: 0.8, // 80% confidence required
  priority: 80,    // High priority for product queries
  enabled: true
}
```

#### How This Template Works in Practice:

**Example 1: Query "What are your product features?"**
```
Output:
Based on your interest in What are your product features?, here's what we offer:

Product Overview, Core Features Guide, Security Features

Our product provides comprehensive data security and governance solutions designed for modern enterprises.
```

**Example 2: Query "Tell me about pricing and features"**
```
Output:
Based on your interest in Tell me about pricing and features, here's what we offer:

Pricing Plans, Product Overview, Core Features Guide, Enterprise Features

Our product provides comprehensive data security and governance solutions designed for modern enterprises.

We have extensive resources about our product. Check out 4 detailed guides covering features, pricing, and implementation.

For detailed pricing information and custom enterprise quotes, our sales team can provide a personalized consultation based on your specific needs.
```

**Example 3: Query "pricing" (with no results)**
```
Output:
Based on your interest in pricing, here's what we offer:

[No specific results]

Our product provides comprehensive data security and governance solutions designed for modern enterprises.

For detailed pricing information and custom enterprise quotes, our sales team can provide a personalized consultation based on your specific needs.
```

**Available Placeholders**:

- `{{query}}` - User's search query
- `{{results}}` - Comma-separated result titles
- `{{topResult}}` - First result title
- `{{resultCount}}` - Number of results
- `{{intent}}` - Removed (Intent is now separate from summaries)
- `{{timestamp}}` - Current timestamp
- `{{resultTypes}}` - Types of content found

**Conditional Section Types**:

1. **Result Count Conditions**
   - `resultCountGreater` - When results exceed value
   - `resultCountLess` - When results below value
   - `noResults` - When no results found

2. **Intent Conditions** (Removed)
   - Intent conditions have been removed for architectural separation
   - Intent classification is now only used for callouts and popups

3. **Content Type Conditions**
   - `resultTypeIs` - When results match specific type

**Template Inheritance**:

Templates can inherit from other templates, allowing:
- Base templates with common behavior
- Variations for different contexts (mobile, voice, detailed)
- Multi-level inheritance support
- Override specific properties while keeping base behavior

#### Trigger System

Triggers provide advanced control over when and how summaries are generated:

```typescript
interface SummaryTrigger {
  title: string;
  pattern: string; // Primary regex pattern
  additionalPatterns?: Array<{
    _key: string;
    pattern: string;
    operator: 'AND' | 'OR' | 'NOT';
    description: string;
  }>;
  responseType: Reference; // Link to response type
  contextAwareness?: {
    considerPreviousQueries: boolean; // TODO: Not implemented
    requiredIntents?: string[]; // TODO: Not implemented
    maxQueryHistory?: number;
  };
  enabled: boolean;
  confidenceThreshold: number;
  minimumResults?: number;
  customPrompt?: string; // For AI generation
  nextSteps?: Array<{
    _key: string;
    text: string;
    linkType: 'page' | 'resource' | 'external';
    page?: Reference;
    resourceType?: string;
    url?: string;
  }>;
  analytics?: {
    trackingEnabled: boolean;
    eventCategory: string;
  };
  notes?: string; // Internal documentation
}
```

**Pattern Operators**:

- `AND` - All patterns must match
- `OR` - Any pattern can match
- `NOT` - Pattern must not match

**Context Awareness** (TODO: Not yet implemented):

- `considerPreviousQueries` - Use query history for context
- `requiredIntents` - Only activate for specific intents
- `maxQueryHistory` - Number of previous queries to consider

## Technical Architecture

### System Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[AI Assistant Component]
        Hook[useAIAssistant Hook]
        Track[Intent Tracker]
    end

    subgraph "API Layer"
        Search[Search API]
        Intent[Intent API]
        Summary[Summary API]
    end

    subgraph "Data Layer"
        Embeddings[Embeddings Service]
        Sanity[Sanity CMS]
        Cache[In-Memory Cache]
    end

    subgraph "AI Services"
        SanityEmbed[Sanity Embeddings]
        SanityAI[Sanity AI Assist]
    end

    UI --> Hook
    Hook --> Search & Intent & Summary
    Track --> LocalStorage[localStorage]

    Search --> Embeddings --> SanityEmbed
    Intent --> Embeddings
    Summary --> Cache & Sanity

    Sanity --> ContentIndex[Content Index]
    Sanity --> IntentIndex[Intent Index]
    Sanity --> Templates[Templates & Triggers]
```

### Component Structure

```
frontend/app/
├── components/ai/
│   ├── ai-assistant/
│   │   ├── ai-assistant.tsx      # Main component
│   │   ├── index.ts             # Exports
│   │   └── types.ts             # TypeScript types
│   └── components/              # Future sub-components
├── hooks/
│   └── use-ai-assistant.ts      # Main orchestration hook
├── api/
│   ├── search/route.ts          # Semantic search
│   ├── classify-intent/route.ts # Intent classification
│   └── summary/route.ts         # Summary generation
└── lib/
    ├── intent-tracking.ts       # Intent management
    └── rate-limiter.ts          # API rate limiting
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Component
    participant Hook
    participant APIs
    participant Sanity

    User->>Component: Enter query
    Component->>Hook: Handle search

    par Parallel API Calls
        Hook->>APIs: Search request
        APIs->>Sanity: Query embeddings
        Sanity-->>APIs: Results
        APIs-->>Hook: Search results
    and
        Hook->>APIs: Intent classification
        APIs->>Sanity: Check intent patterns
        APIs-->>Hook: Intent data
    end

    Hook->>APIs: Generate summary
    APIs->>Sanity: Fetch templates/types
    APIs-->>Hook: Summary + next steps

    Hook-->>Component: All data
    Component-->>User: Display results
```

## Implementation Details

### Current State

#### ✅ Completed Features

1. **AI Assistant Component**
   - Renamed from EvergreenSearch for clarity
   - Sticky positioning below header
   - Full keyboard navigation (arrows, enter, escape)
   - Accessibility features (ARIA labels, roles)
   - Uses TextInput partial from design system

2. **Three-tier API Architecture**
   - Parallel processing for performance
   - Rate limiting (30 req/min per endpoint)
   - Input validation with Zod
   - Error handling and logging

3. **Dynamic Response System**
   - Response types managed in Sanity
   - Pattern-based matching with weights
   - Negative pattern exclusions
   - Priority-based evaluation

4. **Enhanced Schema System**
   - `responseType` - Dynamic response types
   - `summaryTemplate` - Advanced templates
   - `summaryTrigger` - Intelligent triggers
   - `aiSummary` field on all content

5. **Performance Optimizations**
   - In-memory caching (15-min TTL)
   - Pattern compilation caching
   - Parallel API processing
   - Lazy loading components

### Key Code Components

#### AI Assistant Component

```typescript
// frontend/app/components/ai/ai-assistant/ai-assistant.tsx
export function AIAssistant({ placeholder }: AIAssistantProps) {
  const {
    query,
    setQuery,
    results,
    isLoading,
    error,
    currentIntent,
    summaryData,
    showIntentFeedback,
  } = useAIAssistant({ showIntentFeedback: true });

  // Component renders:
  // - Search input with AI icon
  // - Loading states
  // - Intent feedback (dev mode)
  // - AI summary with next steps
  // - Search results with scores
}
```

#### useAIAssistant Hook

```typescript
// frontend/app/hooks/use-ai-assistant.ts
export function useAIAssistant(options) {
  // Orchestrates:
  // 1. Debounced search (300ms)
  // 2. Parallel API calls
  // 3. Intent tracking
  // 4. Summary generation
  // 5. Error handling

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    currentIntent,
    summaryData,
    showIntentFeedback,
  };
}
```

#### Dynamic Confidence Calculation

```typescript
// frontend/app/api/summary/route.ts
async function calculateSummaryConfidence(
  query: string,
  responseTypes?: any[]
): Promise<{
  confidence: number;
  type: string | null;
  responseTypeData: any | null;
}> {
  // Pattern compilation cache
  const patternCache = new Map<string, RegExp>();

  // Evaluate each response type
  for (const responseType of responseTypes || []) {
    // Check negative patterns first
    // Calculate weighted confidence
    // Apply priority boost
    // Return best match
  }
}
```

## Sanity CMS Integration

### Schema Architecture

#### Response Type Schema

```typescript
// studio/src/schemaTypes/documents/responseType.ts
export const responseType = defineType({
  name: "responseType",
  title: "AI Response Type",
  fields: [
    { name: "key", type: "string" }, // Unique identifier
    { name: "label", type: "string" }, // Display name
    { name: "patterns", type: "array" }, // Match patterns
    { name: "negativePatterns", type: "array" }, // Exclusions
    { name: "priority", type: "number" }, // Evaluation order
    { name: "confidenceThreshold", type: "number" },
    { name: "defaultTemplate", type: "text" },
    { name: "fallbackBehavior", type: "string" },
    { name: "analytics", type: "object" },
    { name: "enabled", type: "boolean" },
  ],
});
```

#### Summary Template Schema

```typescript
// studio/src/schemaTypes/documents/summaryTemplate.ts
export const summaryTemplate = defineType({
  name: "summaryTemplate",
  fields: [
    { name: "queryPattern", type: "string" },
    { name: "responseType", type: "reference" },
    { name: "template", type: "text" },
    { name: "conditionalSections", type: "array" },
    { name: "inheritsFrom", type: "reference" },
    { name: "confidence", type: "number" },
    { name: "priority", type: "number" },
  ],
});
```

#### Summary Trigger Schema

```typescript
// studio/src/schemaTypes/documents/summaryTrigger.ts
export const summaryTrigger = defineType({
  name: "summaryTrigger",
  fields: [
    { name: "pattern", type: "string" },
    { name: "additionalPatterns", type: "array" },
    { name: "responseType", type: "reference" },
    { name: "contextAwareness", type: "object" },
    { name: "nextSteps", type: "array" },
    { name: "customPrompt", type: "text" },
    { name: "analytics", type: "object" },
  ],
});
```

### AI Summary Field

All content types include an AI summary field:

```typescript
// studio/src/schemaTypes/objects/aiSummary.ts
export const aiSummaryField = defineField({
  name: "aiSummary",
  title: "AI Summary",
  type: "text",
  rows: 4,
  description: "Auto-generated summary for search results",
  options: {
    aiAssist: {
      aiType: "summary",
      sourceFields: ["content", "title", "excerpt"],
      maxLength: 200,
      prompt: "Create a concise summary for search results",
      trigger: {
        auto: false,
        button: true,
        onChange: ["content", "title"],
      },
    },
  },
});
```

### GROQ Queries

```groq
// Fetch all active response types
*[_type == "responseType" && enabled == true] | order(priority desc) {
  _id, key, label, patterns, negativePatterns,
  priority, confidenceThreshold, defaultTemplate
}

// Fetch templates by response type
*[_type == "summaryTemplate" && responseType->key == $key] {
  _id, queryPattern, template, conditionalSections,
  confidence, priority, inheritsFrom
}

// Fetch triggers with advanced matching
*[_type == "summaryTrigger" && enabled == true] {
  _id, pattern, additionalPatterns, responseType,
  contextAwareness, nextSteps, customPrompt
}
```

### Sanity AI Assist Configuration

```typescript
// studio/sanity.config.ts
import { assist } from "@sanity/assist";

export default defineConfig({
  plugins: [
    assist({
      aiAssistEnabled: true,
      provider: {
        name: "sanity-ai",
        model: "gpt-4-turbo-preview",
        temperature: 0.7,
        maxTokens: 500,
      },
      fields: {
        aiSummary: {
          type: "summary",
          sourceFields: ["content", "title", "excerpt"],
          maxLength: 200,
          prompt: "Create a concise summary for search results",
        },
      },
    }),
  ],
});
```

## API Reference

### Search API

**Endpoint**: `POST /api/search`

**Purpose**: Semantic search using Sanity's embedding service

**Request**:

```typescript
{
  query: string; // 1-500 characters
}
```

**Response**:

```typescript
{
  results: SearchResult[];
  query: string;
  totalResults: number;
}
```

**Rate Limit**: 30 requests/minute

**Performance**: ~800ms average

### Intent Classification API

**Endpoint**: `POST /api/classify-intent`

**Purpose**: Detect user intent from queries

**Request**:

```typescript
{
  query: string;
}
```

**Response**:

```typescript
{
  intentId: string | null;
  confidence: number;
  shouldApply: boolean;
  intentName?: string;
  description?: string;
  allResults?: IntentResult[];
}
```

**Rate Limit**: 30 requests/minute

**Performance**: ~200ms average

### Summary API

**Endpoint**: `POST /api/summary`

**Purpose**: Generate contextual summaries

**Request**:

```typescript
{
  query: string;
  searchResults?: SearchResult[];
  intent?: string;
}
```

**Response**:

```typescript
{
  summary: {
    text: string;
    confidence: number;
    type: string | null;
    shouldDisplay: boolean;
  };
  nextSteps?: NextStep[];
}
```

**Rate Limit**: 30 requests/minute

**Performance**: ~300ms (cached) / ~1s (generated)

## Configuration and Setup

### Environment Variables

```env
# Required - Sanity Configuration
NEXT_PUBLIC_SANITY_PROJECT_ID=your_project_id
NEXT_PUBLIC_SANITY_DATASET=production
SANITY_API_TOKEN=your_api_token
SANITY_API_EMBEDDINGS_TOKEN=your_embeddings_token

# Optional - AI Features
SANITY_STUDIO_AI_ASSIST_TOKEN=your_ai_assist_token
SANITY_AI_TOKEN=your_ai_api_token
# OPENAI_API_KEY not needed - Sanity handles embeddings

# Optional - Monitoring
OTEL_EXPORTER_OTLP_ENDPOINT=http://localhost:4318
OTEL_SERVICE_NAME=bedrock-frontend
```

### Embeddings Indices

1. **Content Search Index**
   - Name: `main-content-index`
   - Fields: title, excerpt, content, aiSummary
   - Model: text-embedding-ada-002

2. **Intent Classification Index**
   - Name: `intent-classification-index`
   - Fields: trainingText, name, description
   - Model: text-embedding-ada-002

### Performance Settings

```typescript
// Rate limiting
export const RATE_LIMITS = {
  SEARCH: {
    windowMs: 60000, // 1 minute
    max: 30, // requests
  },
};

// Caching
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes
const MAX_CACHE_SIZE = 100; // entries

// Intent tracking
const SESSION_DURATION = 24 * 60 * 60 * 1000; // 24 hours
const MAX_INTENT_HISTORY = 10; // classifications
```

## Migration Guide

### Overview

The migration transforms the hard-coded summary system into a flexible, CMS-managed AI Assistant with advanced features like template inheritance, conditional sections, and context awareness.

### Migration Scripts

Run in order:

```bash
# 1. Create response types
cd studio
sanity exec migrations/populate-response-types.js --with-user-token

# 2. Create initial summary templates
sanity exec migrations/populate-summary-templates.js --with-user-token

# 3. Create initial summary triggers
sanity exec migrations/populate-summary-triggers.js --with-user-token

# 4. Update existing triggers to use response types
sanity exec migrations/update-triggers-response-types.js --with-user-token

# 5. Update existing templates to use response types
sanity exec migrations/update-templates-response-types.js --with-user-token

# 6. Add Notes field and advanced features
sanity exec migrations/add-notes-and-advanced-features.js --with-user-token

# 7. Create template inheritance examples (optional)
sanity exec migrations/create-template-inheritance-examples.js --with-user-token

# 8. Remove hasIntent conditions (architectural separation)
sanity exec migrations/remove-has-intent-conditions.js --with-user-token
```

### Migration Details

#### 1. Response Types Migration
Creates 7 default response types with pattern matching:
- **general** - Overview and explanations
- **technical** - Implementation guides  
- **product** - Features and pricing
- **comparison** - Comparing options
- **security** - Security and compliance
- **dataGovernance** - Data management
- **troubleshooting** - Problem solving

Each type includes:
- Weighted patterns for confidence calculation
- Negative patterns for exclusions
- Priority-based evaluation
- Analytics configuration

#### 2. Summary Templates Migration
Creates initial templates with:
- Query pattern matching
- Response type references
- Template placeholders
- Confidence scoring
- Priority ordering

#### 3. Summary Triggers Migration
Creates triggers with:
- Pattern-based activation
- Next steps configuration
- Response type mapping
- Confidence thresholds
- Analytics tracking

#### 4. Advanced Features Migration
Adds to existing documents:
- **Notes field** - Internal documentation
- **Additional patterns** - Complex pattern matching with operators
- **Context awareness** - Previous query consideration
- **Conditional sections** - Dynamic template parts
- **Localization settings** - Multi-language support
- **Analytics configuration** - Usage tracking

#### 5. Template Inheritance Examples
Demonstrates:
- Mobile-optimized variations
- Detailed variations for power users
- Voice UI templates
- Multi-level inheritance

### Schema Evolution

```mermaid
graph TD
    A[Legacy System] -->|populate-response-types| B[Response Types]
    A -->|populate-templates| C[Summary Templates]
    A -->|populate-triggers| D[Summary Triggers]
    
    B --> E[Linked Templates]
    B --> F[Linked Triggers]
    
    C -->|update-templates| E
    D -->|update-triggers| F
    
    E -->|add-features| G[Enhanced Templates]
    F -->|add-features| H[Enhanced Triggers]
    
    G -->|inheritance| I[Template Variations]
```

### Manual Steps

1. **Verify in Sanity Studio**
   - Check AI Response Types section
   - Review Summary Templates with inheritance
   - Inspect Summary Triggers with context awareness
   - Test pattern matching and operators

2. **Update Content**
   - Add AI summaries to key content
   - Review and adjust templates for your domain
   - Configure next steps with proper references
   - Add Notes for team documentation

3. **Test Advanced Features**
   ```
   # Test conditional sections
   "no results query" → Shows no results template
   
   # Test intent conditions (when implemented)
   "how to implement" + technical intent → Shows technical template
   
   # Test inheritance
   Mobile device → Uses mobile-optimized template
   ```

4. **Configure Analytics**
   - Enable tracking on important types
   - Set up event categories
   - Monitor usage patterns

### Migration Verification

After running all migrations:

```groq
// Verify response types
*[_type == "responseType"] | count()
// Expected: 7+

// Verify templates with response types
*[_type == "summaryTemplate" && defined(responseType)] | count()
// Expected: All templates

// Verify triggers with response types
*[_type == "summaryTrigger" && defined(responseType)] | count()
// Expected: All triggers

// Check for Notes field
*[_type in ["responseType", "summaryTemplate", "summaryTrigger"] && defined(notes)] | count()
// Expected: Most documents

// Check inheritance
*[_type == "summaryTemplate" && defined(inheritsFrom)] | count()
// Expected: 3+ if examples created
```

### Backward Compatibility

- Legacy `summaryType` fields preserved (hidden)
- API checks both new and legacy fields
- Gradual migration supported
- No breaking changes to existing functionality

### Rollback Strategy

If issues occur:

1. Legacy fields remain intact
2. Remove new fields via Sanity Studio
3. Revert API code to previous version
4. No data loss as migrations are additive

## Performance and Optimization

### Caching Strategy

```typescript
// In-memory cache implementation
const summaryCache = new Map<string, CachedSummary>();

function getCacheKey(query: string, resultIds?: string[]): string {
  const ids = resultIds?.slice(0, 3).join(",") || "";
  return `${query.toLowerCase()}:${ids}`;
}

// Auto-cleanup when size > 100
if (summaryCache.size > 100) {
  cleanExpiredCache();
}
```

### Pattern Compilation Cache

```typescript
const patternCache = new Map<string, RegExp>();

function getCompiledPattern(pattern: string): RegExp {
  let compiled = patternCache.get(pattern);
  if (!compiled) {
    compiled = new RegExp(pattern, "i");
    patternCache.set(pattern, compiled);
  }
  return compiled;
}
```

### Parallel Processing

```typescript
// In useAIAssistant hook
useEffect(() => {
  if (debouncedQuery) {
    // Fire both requests in parallel
    Promise.all([
      searchContent(debouncedQuery),
      classifyIntent(debouncedQuery),
    ]);
  }
}, [debouncedQuery]);
```

### Performance Metrics

- **Search Response**: ~800ms average
- **Intent Classification**: ~200ms average
- **Summary Generation**: ~300ms (cached) / ~1s (fresh)
- **First Contentful Paint**: <1.5s
- **Cache Hit Rate**: ~60% in production

### Optimization Tips

1. **Response Types**
   - Limit to 10-15 active types
   - Keep patterns simple
   - Use negative patterns sparingly

2. **Templates**
   - Keep under 200 words
   - Minimize conditional sections
   - Cache frequently used templates

3. **Triggers**
   - Limit additional patterns to 5
   - Use specific patterns
   - Set appropriate thresholds

## Troubleshooting

### Common Issues

#### No Summary Displayed

**Symptoms**: Query returns results but no summary

**Causes & Solutions**:

1. **Low confidence** - Check response type patterns
2. **No matching type** - Verify response types are published
3. **Disabled trigger** - Ensure triggers are enabled
4. **Cache issues** - Clear browser cache

**Debug**:

```typescript
// Enable dev mode in component
process.env.NODE_ENV === "development" && console.log(summaryData);
```

#### Wrong Response Type Selected

**Symptoms**: Summary doesn't match query intent

**Solutions**:

1. Adjust pattern weights
2. Add negative patterns
3. Review priority settings
4. Check pattern conflicts

#### Slow Performance

**Symptoms**: Search takes >2 seconds

**Solutions**:

1. Check embeddings API status
2. Verify rate limits not exceeded
3. Review cache configuration
4. Monitor Sanity API performance

#### Intent Not Detected

**Symptoms**: No intent classification despite clear query

**Solutions**:

1. Verify intent index is populated
2. Check confidence threshold (0.7)
3. Review training data quality
4. Ensure localStorage enabled

### Debug Mode

Enable comprehensive logging:

```typescript
// In development
if (process.env.NODE_ENV === "development") {
  console.log("🔍 Search Results:", results);
  console.log("🎯 Intent:", currentIntent);
  console.log("📝 Summary:", summaryData);
}
```

### Health Checks

```bash
# Check API endpoints
curl -X POST http://localhost:3000/api/search \
  -H "Content-Type: application/json" \
  -d '{"query":"test"}'

# Verify Sanity connection
npm run sanity:health-check

# Test embeddings
npm run test:embeddings
```

## Future Roadmap

### Phase 1: Current State ✅

- Semantic search implementation
- Intent classification system
- Dynamic summary generation
- CMS-managed response types
- Performance optimization

### Phase 2: Enhanced Intelligence (Q1 2025)

- **Multi-intent Support**
  - Detect multiple intents per query
  - Weighted intent combinations
  - Intent conflict resolution

- **Advanced Patterns**
  - Machine learning pattern suggestions
  - Auto-tuning weights based on usage
  - A/B testing framework

- **Conversation Memory**
  - Session-based context
  - Query refinement suggestions
  - Follow-up question generation

### Phase 3: Conversational AI (Q2 2025)

- **Multi-turn Conversations**
  - Context preservation
  - Dialogue management
  - Natural language understanding

- **Proactive Assistance**
  - Predictive suggestions
  - Intent anticipation
  - Guided workflows

- **Voice Integration**
  - Speech-to-text input
  - Text-to-speech responses
  - Multi-modal interactions

### Phase 4: Full AI Assistant (Q3 2025)

- **Task Automation**
  - Complex query resolution
  - Multi-step workflows
  - Integration with external systems

- **Learning System**
  - User feedback incorporation
  - Continuous improvement
  - Personalization at scale

- **Advanced Analytics**
  - User journey mapping
  - Intent flow visualization
  - ROI measurement

### Technical Debt & Improvements

- Consider renaming schemas for clarity
- Implement Redis for production caching
- Add comprehensive test coverage
- Enhanced error recovery
- Accessibility improvements

## Deep Dive: Response Types vs Summary Templates

### Understanding the Two-Level Architecture

The summary system uses a **two-level filtering pipeline** to determine how to respond to user queries. This creates flexibility while maintaining business control:

```
User Query → Response Type Classification → Template Selection → Content Generation
```

#### Level 1: Response Type (Broad Classification)
**Purpose**: "What kind of question is this?"
- Uses multiple weighted patterns that **ADD UP** (not override)
- Determines the general category of response needed
- Provides fallback templates when no specific template matches

#### Level 2: Summary Template (Specific Matching)  
**Purpose**: "Exactly how should I respond to this specific query?"
- Uses specific regex patterns for precise matching
- Contains the actual content generation logic
- Only activates when BOTH response type matches AND template pattern matches

### Pattern Matching: Additive vs Override

**Response Type Patterns: ADDITIVE (Sum)**
Multiple pattern matches increase confidence score:

```javascript
// Example: Query "What subscription plans support SSO?"
Pattern 1: "subscription|license|tier" → Matches "subscription" (weight: 0.75)
Pattern 2: "can it|does it|support|capability" → Matches "support" (weight: 0.7)

// Calculation:
totalWeight = 0.75 + 0.7 = 1.45
patternMatches = 2  
averageConfidence = 1.45 / 2 = 0.725
priorityBoost = 1 + (55-50) * 0.002 = 1.01
finalConfidence = 0.725 * 1.01 = 0.732
```

**Template Patterns: Boolean Match**
Template pattern is a simple yes/no match. If it matches, the template is considered.

### When Each Template is Used

**Scenario A: Specific Template Matches**
```
Query: "What are your pricing plans?"

Step 1: Response Type Classification
- Patterns match → confidence: 0.8 → "product" type selected

Step 2: Template Pattern Check  
- "pricing|cost|plans|features|capabilities" → Matches "pricing" and "plans" ✅
- Template confidence ≥ threshold → Uses Summary Template

Result: Custom template with conditional sections
```

**Scenario B: Only Response Type Matches**
```
Query: "Do you support enterprise authentication?"

Step 1: Response Type Classification
- Patterns match → confidence: 0.75 → "product" type selected

Step 2: Template Pattern Check
- "pricing|cost|plans|features|capabilities" → No match ❌
- Falls back to Response Type's Default Template

Result: Generic product template from response type
```

**Scenario C: No Matches**
```
Query: "Random unrelated question"

Step 1: Response Type Classification
- No patterns match → confidence: 0.2 → Below threshold

Step 2: Fallback Behavior
- "Use Default Template" → Uses generic response
- "Skip This Type" → Tries next response type  
- "Use General Type" → Falls back to "general" response type

Result: Fallback response or no summary
```

### Conditional Sections: How They Work

Conditional sections **ADD EXTRA CONTENT** to the base template. They don't replace it:

**Base Template Example**:
```
"Regarding {{query}}, {{topResult}} contains detailed information about our offerings..."
```

**With Multiple Conditions**:
```javascript
// 15 results found + query contains "pricing"
finalOutput = baseTemplate + 
  "We have extensive resources about our product. Check out 15 detailed guides..." +
  "For detailed pricing information and custom quotes, our sales team can provide..."
```

**All Condition Types Explained**:

```typescript
// Result-based conditions
{ condition: "resultCountGreater", value: "5" }   // Triggers when >5 results
{ condition: "resultCountLess", value: "3" }      // Triggers when <3 results  
{ condition: "noResults", value: "" }             // Triggers when 0 results

// Content-based conditions
{ condition: "resultTypeIs", value: "article" }   // Only when articles found
{ condition: "resultTypeIs", value: "whitepaper" } // Only when whitepapers found

// Query-based conditions  
{ condition: "queryContains", value: "urgent" }   // When query has "urgent"
{ condition: "queryContains", value: "pricing" }  // When query has "pricing"
```

### Template Confidence: Deterministic Pattern Matching

**NOT semantic search confidence** - this is **deterministic pattern matching confidence**.

```javascript
function calculateTemplateConfidence(query, template) {
  const pattern = new RegExp(template.queryPattern, 'i');
  const matches = pattern.test(query);
  
  if (matches) {
    return template.confidence; // Fixed value (e.g., 0.8)
  }
  return 0;
}
```

**Key Points**:
- Template confidence is **static** (set in CMS)
- Either matches (returns confidence) or doesn't (returns 0)
- Threshold determines if template is used
- **Predictable and business-controlled**

### Template Inheritance: Composition Pattern

**NOT multiple summaries** - it's **template composition** like CSS inheritance:

```javascript
// Base Template (Parent)
{
  template: "Here's information about {{query}}: {{topResult}}",
  conditionalSections: [
    { condition: "resultCountGreater", value: "3", template: "Many results found..." }
  ]
}

// Child Template (Mobile Version)
{
  inheritsFrom: "base-template-id",
  template: "MOBILE: Quick info on {{query}} - {{topResult}}", // OVERRIDES parent
  conditionalSections: [
    // INHERITS parent conditions +
    { condition: "resultCountLess", value: "2", template: "Tap for more..." } // ADDS new
  ]
}

// Final Result: 
// - Uses child template text (overridden)
// - Gets parent conditions + child conditions (combined)
// - Child settings override parent settings
```

**Use Cases for Inheritance**:
- **Device Optimization**: Mobile vs desktop templates
- **User Segments**: Basic vs detailed versions
- **Interface Types**: Voice vs text responses
- **Localization**: Different languages/regions

### Complete Example Walkthrough

**Query**: "What subscription plans do you offer with advanced features?"

#### Step 1: Response Type Classification
```javascript
// Evaluate all response types
candidates = [
  {
    key: "product",
    patterns: [
      "subscription|license|tier" → ✅ Matches "subscription" (weight: 0.75)
      "features|capabilities" → ✅ Matches "features" (weight: 0.6)
    ],
    confidence: (0.75 + 0.6) / 2 * 1.01 = 0.68
  },
  {
    key: "technical", 
    patterns: [
      "how to|implement" → ❌ No match
    ],
    confidence: 0
  }
]

// Result: "product" type selected (confidence: 0.68 > 0.6 threshold)
```

#### Step 2: Template Selection
```javascript
// Check templates linked to "product" response type
template = {
  title: "Product Information Template",
  queryPattern: "pricing|cost|plans|features|capabilities",
  confidence: 0.8
}

// Pattern check: "plans" and "features" both match ✅
// Template confidence: 0.8 ≥ 0.8 threshold ✅
// Template selected for processing
```

#### Step 3: Content Generation
```javascript
// Base template processing
baseTemplate = `Regarding {{query}}, {{topResult}} contains detailed information about our offerings. 
Explore {{resultCount}} resources covering features, pricing, and capabilities to make an informed decision.`

// Placeholder replacement
placeholders = {
  query: "What subscription plans do you offer with advanced features?",
  topResult: "Enterprise Subscription Guide", 
  resultCount: 7,
  resultTypes: "articles, whitepapers"
}

// Conditional sections evaluation (assume 7 results found)
conditions = [
  { condition: "resultCountGreater", value: "3" } → 7 > 3 ✅ Add extra content
  { condition: "queryContains", value: "pricing" } → No "pricing" in query ❌ Skip
]

// Final output
finalContent = baseTemplate + conditionalSections[0].template
```

#### Step 4: Debug Information (Development Only)
```javascript
debug: {
  responseType: {
    selected: "product",
    confidence: 0.68,
    allCandidates: [
      { key: "product", confidence: 0.68, matchedPatterns: ["subscription|license|tier", "features|capabilities"] },
      { key: "technical", confidence: 0, skippedReason: "No patterns matched" }
    ]
  },
  template: {
    selected: "Product Information Template",
    confidence: 0.8,
    matchedPattern: "pricing|cost|plans|features|capabilities",
    triggeredConditions: ["resultCountGreater"],
    skippedConditions: ["queryContains(pricing)"]
  },
  processing: {
    cacheHit: false,
    processingTime: 145,
    shouldDisplay: true,
    fallbackUsed: false
  }
}
```

### Key Architectural Benefits

1. **Separation of Concerns**
   - Response types handle classification
   - Templates handle content generation
   - Triggers handle next steps

2. **Business Control**
   - Non-technical users can modify templates
   - Predictable pattern matching
   - No AI black box decisions

3. **Flexibility**
   - Multiple templates per response type
   - Conditional content based on context
   - Template inheritance for variations

4. **Performance**
   - Deterministic matching (no AI calls)
   - Pattern compilation caching
   - Response caching with TTL

5. **Debuggability** 
   - Clear decision trail
   - Pattern match visibility
   - Performance metrics

This architecture provides the perfect balance between AI-powered intelligence and business-controlled predictability.

## Understanding the Complete Summary System Flow

Here's how all the pieces work together when a user searches:

### 1. **User Enters Query**: "What are your pricing options?"

### 2. **Response Type Detection**:
The system evaluates all active response types to find the best match:
- Checks the "product" response type patterns: `.*pricing.*`, `.*product.*`, etc.
- Query matches the pricing pattern with high confidence
- Response type selected: "product" (confidence: 0.85)

### 3. **Template Selection**:
The system searches for templates linked to the "product" response type:
- Finds "Product Information Query" template
- Query matches template pattern: `.*pricing.*`
- Template selected for processing

### 4. **Template Processing**:
```typescript
// Base template:
"Based on your interest in {{query}}, here's what we offer:
{{results}}
Our product provides comprehensive data security..."

// Placeholders filled:
{{query}} → "What are your pricing options?"
{{results}} → "Pricing Plans, Enterprise Options, Starter Guide"

// Conditional sections evaluated:
- resultCountGreater(3) → false (only 3 results)
- queryContains("pricing") → true ✓
```

### 5. **Final Output Generation**:
```
Based on your interest in What are your pricing options?, here's what we offer:

Pricing Plans, Enterprise Options, Starter Guide

Our product provides comprehensive data security and governance solutions designed for modern enterprises.

For detailed pricing information and custom enterprise quotes, our sales team can provide a personalized consultation based on your specific needs.
```

### 6. **Next Steps Generation** (from triggers):
If a matching trigger exists, it provides actionable next steps:
- "View pricing details" → /pricing
- "Request a demo" → /demo
- "Contact sales" → /contact

### Key Features in Action:

**Pattern Matching**:
- Uses regex patterns for flexible matching
- Supports OR operators (`|`) for multiple keywords
- Case-insensitive matching

**Conditional Logic**:
- Only adds sections when conditions are met
- Supports multiple condition types
- Conditions stack (all matching conditions are applied)

**Template Inheritance** (if configured):
- Child templates can extend base templates
- Override specific sections while keeping base content
- Useful for device-specific or user-segment variations

**Priority & Confidence**:
- Higher priority templates evaluated first
- Confidence threshold ensures quality responses
- Fallback to default templates if no match

## Conclusion

The AI Assistant represents a significant leap forward in search technology, transforming from simple keyword matching to intelligent, context-aware interactions. Built on a foundation of modern architecture and designed for extensibility, it provides immediate value while laying the groundwork for future AI capabilities.

The system's strength lies in its flexibility - content managers can shape AI behavior entirely through the CMS, responding to user needs without developer involvement. As we continue to enhance its capabilities, the AI Assistant will evolve from a powerful search tool into a true intelligent companion, guiding users through their journey with understanding and purpose.

### Key Takeaways

1. **Three-Pillar Architecture**: Semantic search, intent classification, and dynamic summaries work independently
2. **CMS-Driven Flexibility**: All AI behavior configurable without code changes
3. **Performance Optimized**: Parallel processing, intelligent caching, pattern compilation
4. **Future-Ready**: Designed to evolve into full conversational AI
5. **Business Value**: Improved user experience, higher conversion, reduced support load

### Important Architectural Note: Intent vs Summary Separation

The system maintains a clear separation between intent classification and summary generation:

- **Intent Classification**: Used ONLY for personalization overlays (callouts, popups)
  - Uses embeddings for probabilistic matching
  - Non-deterministic by nature
  - Perfect for user journey personalization

- **Summary System**: Completely independent and deterministic
  - Uses pattern matching for predictable responses
  - Business-controlled through templates
  - No intent dependencies for core content generation

This separation ensures that business-critical content (summaries, next steps) remains predictable and controllable while still allowing AI-powered personalization through intent-based overlays.

The AI Assistant is not just a feature - it's a platform for intelligent user interactions that will continue to grow and adapt to meet evolving needs.

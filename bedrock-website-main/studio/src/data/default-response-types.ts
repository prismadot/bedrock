/**
 * Default response types that match the current hard-coded behavior.
 * Import these into Sanity to maintain existing functionality while enabling flexibility.
 */

export const defaultResponseTypes = [
  {
    _type: 'responseType',
    key: 'general',
    label: 'General Overview',
    description: 'General information and explanations about topics',
    priority: 50,
    patterns: [
      {
        pattern: 'what is|explain|overview',
        weight: 0.9,
        description: 'Questions asking for explanations or overviews'
      },
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'Based on your search for "{{query}}", I found {{resultCount}} relevant resources: {{results}}. These documents provide comprehensive information about your topic.',
    fallbackBehavior: 'useDefault',
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'technical',
    label: 'Technical Implementation',
    description: 'Technical details, implementation guides, and how-to content',
    priority: 60,
    patterns: [
      {
        pattern: 'how does|how to|implementation',
        weight: 0.85,
        description: 'Technical implementation questions'
      },
      {
        pattern: 'setup|configure|install',
        weight: 0.8,
        description: 'Setup and configuration queries'
      },
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'For technical information about "{{query}}", check out: {{results}}. These documents provide implementation guides and technical specifications.',
    fallbackBehavior: 'useDefault',
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'product',
    label: 'Product Information',
    description: 'Product features, pricing, and plans',
    priority: 55,
    patterns: [
      {
        pattern: 'pricing|cost|plans|features',
        weight: 0.8,
        description: 'Product and pricing inquiries'
      },
      {
        pattern: 'subscription|license|tier',
        weight: 0.75,
        description: 'Licensing and subscription questions'
      },
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'Based on your search for "{{query}}", I found relevant information in: {{results}}. These resources cover our product features, pricing, and implementation details.',
    fallbackBehavior: 'useDefault',
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'comparison',
    label: 'Comparison & Evaluation',
    description: 'Comparing options, differences, and evaluations',
    priority: 70,
    patterns: [
      {
        pattern: 'vs|versus|compare|difference|better than',
        weight: 0.9,
        description: 'Comparison queries'
      },
      {
        pattern: 'alternative|instead of|similar to',
        weight: 0.8,
        description: 'Alternative options'
      },
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'To compare options related to "{{query}}", review: {{results}}. These resources highlight key differences and help you make informed decisions.',
    fallbackBehavior: 'useDefault',
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'security',
    label: 'Security & Compliance',
    description: 'Security features, compliance, and data protection',
    priority: 65,
    patterns: [
      {
        pattern: 'security|secure|protection',
        weight: 0.85,
        description: 'Security-related queries'
      },
      {
        pattern: 'compliance|gdpr|sox|hipaa',
        weight: 0.9,
        description: 'Compliance and regulatory questions'
      },
      {
        pattern: 'encryption|authentication|authorization',
        weight: 0.85,
        description: 'Technical security topics'
      },
    ],
    negativePatterns: [
      {
        pattern: 'social security',
        description: 'Exclude social security number queries'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'For security and compliance information about "{{query}}", see: {{results}}. These resources detail our security measures and compliance certifications.',
    fallbackBehavior: 'useDefault',
    enabled: true
  }
];

/**
 * Example of creating these in Sanity Studio:
 * 
 * 1. Navigate to the Response Types section
 * 2. Create new Response Type documents
 * 3. Copy the values from each object above
 * 4. Save and publish each response type
 * 
 * After creating these default types, you can:
 * - Modify patterns and weights
 * - Add new response types
 * - Customize templates
 * - All without touching code!
 */
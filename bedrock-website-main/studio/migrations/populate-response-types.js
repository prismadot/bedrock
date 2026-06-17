// Migration script to populate initial Response Types
// Run with: sanity exec migrations/populate-response-types.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Initial Response Types Data - matches current hard-coded behavior
const responseTypes = [
  {
    _type: 'responseType',
    key: 'general',
    label: 'General Overview',
    description: 'General information and explanations about topics',
    priority: 50,
    patterns: [
      {
        _key: 'what-is',
        pattern: 'what is|explain|overview',
        weight: 0.9,
        description: 'Questions asking for explanations or overviews'
      },
      {
        _key: 'intro',
        pattern: 'introduction to|intro to|about',
        weight: 0.85,
        description: 'Introduction and about queries'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'Based on your search for "{{query}}", I found {{resultCount}} relevant resources: {{results}}. These documents provide comprehensive information about your topic.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_general'
    },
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
        _key: 'how-to',
        pattern: 'how does|how to|implementation',
        weight: 0.85,
        description: 'Technical implementation questions'
      },
      {
        _key: 'setup',
        pattern: 'setup|configure|install',
        weight: 0.8,
        description: 'Setup and configuration queries'
      },
      {
        _key: 'integrate',
        pattern: 'integrate|integration|connect',
        weight: 0.75,
        description: 'Integration questions'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'For technical information about "{{query}}", check out: {{results}}. These documents provide implementation guides and technical specifications.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_technical'
    },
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
        _key: 'pricing',
        pattern: 'pricing|cost|plans|features',
        weight: 0.8,
        description: 'Product and pricing inquiries'
      },
      {
        _key: 'license',
        pattern: 'subscription|license|tier',
        weight: 0.75,
        description: 'Licensing and subscription questions'
      },
      {
        _key: 'capability',
        pattern: 'can it|does it|support|capability',
        weight: 0.7,
        description: 'Capability questions'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'Based on your search for "{{query}}", I found relevant information in: {{results}}. These resources cover our product features, pricing, and implementation details.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_product'
    },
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
        _key: 'versus',
        pattern: 'vs|versus|compare|comparison|difference|better than',
        weight: 0.9,
        description: 'Comparison queries'
      },
      {
        _key: 'alternative',
        pattern: 'alternative|instead of|similar to',
        weight: 0.8,
        description: 'Alternative options'
      },
      {
        _key: 'choose',
        pattern: 'which one|should I choose|best option',
        weight: 0.75,
        description: 'Decision-making queries'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'To compare options related to "{{query}}", review: {{results}}. These resources highlight key differences and help you make informed decisions.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_comparison'
    },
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
        _key: 'security',
        pattern: 'security|secure|protection',
        weight: 0.85,
        description: 'Security-related queries'
      },
      {
        _key: 'compliance',
        pattern: 'compliance|gdpr|sox|hipaa|ccpa',
        weight: 0.9,
        description: 'Compliance and regulatory questions'
      },
      {
        _key: 'encryption',
        pattern: 'encryption|authentication|authorization|access control',
        weight: 0.85,
        description: 'Technical security topics'
      },
      {
        _key: 'vulnerability',
        pattern: 'vulnerability|threat|risk|attack',
        weight: 0.8,
        description: 'Security threat queries'
      }
    ],
    negativePatterns: [
      {
        _key: 'social',
        pattern: 'social security',
        description: 'Exclude social security number queries'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'For security and compliance information about "{{query}}", see: {{results}}. These resources detail our security measures and compliance certifications.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_security'
    },
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'dataGovernance',
    label: 'Data Governance',
    description: 'Data governance, management, and best practices',
    priority: 62,
    patterns: [
      {
        _key: 'governance',
        pattern: 'data governance|data management|data quality',
        weight: 0.9,
        description: 'Data governance topics'
      },
      {
        _key: 'policy',
        pattern: 'data policy|retention|lifecycle|lineage',
        weight: 0.85,
        description: 'Data policy questions'
      },
      {
        _key: 'catalog',
        pattern: 'data catalog|metadata|classification',
        weight: 0.8,
        description: 'Data cataloging and classification'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.7,
    defaultTemplate: 'Regarding data governance and "{{query}}", explore: {{results}}. These materials cover best practices for managing and governing your data assets.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_governance'
    },
    enabled: true
  },
  {
    _type: 'responseType',
    key: 'troubleshooting',
    label: 'Troubleshooting & Support',
    description: 'Problem solving, error resolution, and support topics',
    priority: 58,
    patterns: [
      {
        _key: 'error',
        pattern: 'error|issue|problem|not working',
        weight: 0.85,
        description: 'Error and problem queries'
      },
      {
        _key: 'fix',
        pattern: 'fix|solve|resolve|troubleshoot',
        weight: 0.85,
        description: 'Solution-seeking queries'
      },
      {
        _key: 'help',
        pattern: 'help|support|assistance|stuck',
        weight: 0.8,
        description: 'Help requests'
      }
    ],
    minimumQueryLength: 3,
    confidenceThreshold: 0.65,
    defaultTemplate: 'To troubleshoot "{{query}}", these {{resultCount}} resources may help: {{results}}. They provide solutions and guidance for common issues.',
    fallbackBehavior: 'useDefault',
    analytics: {
      trackingEnabled: true,
      eventCategory: 'summary_troubleshooting'
    },
    enabled: true
  }
]

async function populateResponseTypes() {
  try {
    console.log('🚀 Creating Response Types...')
    
    const createdTypes = []
    const errors = []
    
    for (const responseType of responseTypes) {
      console.log(`📋 Creating response type: ${responseType.label} (${responseType.key})`)
      
      try {
        // Check if type already exists
        const existing = await client.fetch(
          `*[_type == "responseType" && key == $key][0]`,
          { key: responseType.key }
        )
        
        if (existing) {
          console.log(`⚠️  Response type with key "${responseType.key}" already exists, skipping...`)
          continue
        }
        
        const createdType = await client.create(responseType)
        createdTypes.push(createdType)
        console.log(`✅ Created response type: ${createdType.label}`)
      } catch (error) {
        console.error(`❌ Error creating response type ${responseType.label}:`, error)
        errors.push({ type: responseType.label, error })
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total response types created: ${createdTypes.length}`)
    console.log(`   └── Errors: ${errors.length}`)
    console.log(`   └── Response type priorities:`)
    
    const sortedByPriority = createdTypes.sort((a, b) => b.priority - a.priority)
    sortedByPriority.forEach(type => {
      console.log(`       └── ${type.label}: ${type.priority}`)
    })
    
    console.log('\n🎯 Response Types Created:')
    createdTypes.forEach((type, index) => {
      console.log(`   ${index + 1}. ${type.label} (${type.key})`)
      console.log(`      └── Priority: ${type.priority}`)
      console.log(`      └── Patterns: ${type.patterns.length}`)
      console.log(`      └── Negative Patterns: ${type.negativePatterns?.length || 0}`)
      console.log(`      └── Confidence Threshold: ${type.confidenceThreshold}`)
      console.log(`      └── Min Query Length: ${type.minimumQueryLength}`)
    })
    
    if (errors.length > 0) {
      console.log('\n⚠️  Errors encountered:')
      errors.forEach(({ type, error }) => {
        console.log(`   └── ${type}: ${error.message}`)
      })
    }
    
    return createdTypes

  } catch (error) {
    console.error('❌ Error creating Response Types:', error)
    throw error
  }
}

// Run the migration
populateResponseTypes()
  .then((types) => {
    console.log('\n🎉 Response Types population completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Review response types in Sanity Studio under AI Response Types')
    console.log('   2. Update existing Summary Triggers to use these response types')
    console.log('   3. Update Summary Templates to reference response types')
    console.log('   4. Test pattern matching with various queries')
    console.log('   5. Adjust weights and priorities based on real usage')
    console.log('   6. Add domain-specific response types as needed')
    console.log('\n📝 Migration Guide:')
    console.log('   - Run update-triggers-response-types.js to update existing triggers')
    console.log('   - Run update-templates-response-types.js to update existing templates')
    console.log('\n🌐 View your response types in Sanity Studio')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Population failed:', error)
    process.exit(1)
  })
// Migration script to populate initial Summary Triggers
// Run with: sanity exec migrations/populate-summary-triggers.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Initial Summary Triggers Data with Next Steps
const summaryTriggers = [
  {
    _type: 'summaryTrigger',
    title: 'Data Security Overview Trigger',
    pattern: 'data security|data protection|secure data|data safety',
    summaryType: 'general',
    enabled: true,
    trainingText: 'Triggers when users search for general data security information',
    confidenceThreshold: 0.7,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'demo',
        text: 'Request a Demo',
        linkType: 'page',
        // We'll need to update this with actual page reference after creation
        // For now, we'll use a placeholder that can be updated in Studio
      },
      {
        _key: 'resources',
        text: 'View Security Resources',
        linkType: 'resource',
        resourceType: 'whitepaper'
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'Implementation Guide Trigger',
    pattern: 'how to implement|setup guide|getting started|installation',
    summaryType: 'technical',
    enabled: true,
    trainingText: 'Activates for technical implementation queries',
    confidenceThreshold: 0.75,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'docs',
        text: 'View Documentation',
        linkType: 'external',
        url: 'https://docs.bedrocksecurity.com'
      },
      {
        _key: 'support',
        text: 'Contact Support',
        linkType: 'page',
        // Placeholder for support page reference
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'Pricing & Features Trigger',
    pattern: 'pricing|cost|plans|features|capabilities|what can',
    summaryType: 'product',
    enabled: true,
    trainingText: 'Shows when users inquire about product details and pricing',
    confidenceThreshold: 0.7,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'pricing',
        text: 'View Pricing',
        linkType: 'page',
        // Placeholder for pricing page
      },
      {
        _key: 'compare',
        text: 'Compare Plans',
        linkType: 'page',
        // Placeholder for comparison page
      },
      {
        _key: 'trial',
        text: 'Start Free Trial',
        linkType: 'external',
        url: 'https://app.bedrocksecurity.com/trial'
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'Comparison Trigger',
    pattern: 'vs|versus|compare|comparison|difference|better than',
    summaryType: 'comparison',
    enabled: true,
    trainingText: 'Activates when users compare solutions or approaches',
    confidenceThreshold: 0.8,
    minimumResults: 2,
    nextSteps: [
      {
        _key: 'comparison',
        text: 'See Full Comparison',
        linkType: 'resource',
        resourceType: 'whitepaper'
      },
      {
        _key: 'demo',
        text: 'See It In Action',
        linkType: 'page',
        // Placeholder for demo page
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'Compliance & Governance Trigger',
    pattern: 'compliance|gdpr|ccpa|sox|hipaa|governance|regulation',
    summaryType: 'general',
    enabled: true,
    trainingText: 'Responds to compliance and regulatory queries',
    confidenceThreshold: 0.75,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'compliance',
        text: 'Compliance Resources',
        linkType: 'resource',
        resourceType: 'all'
      },
      {
        _key: 'assessment',
        text: 'Get Compliance Assessment',
        linkType: 'external',
        url: 'https://bedrocksecurity.com/compliance-assessment'
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'AI and ML Security Trigger',
    pattern: 'ai security|ml security|llm security|ai data|machine learning',
    summaryType: 'technical',
    enabled: true,
    trainingText: 'Specialized trigger for AI/ML security topics',
    confidenceThreshold: 0.8,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'ai-guide',
        text: 'AI Security Guide',
        linkType: 'resource',
        resourceType: 'ebook'
      },
      {
        _key: 'webinar',
        text: 'Watch AI Security Webinar',
        linkType: 'resource',
        resourceType: 'webinar'
      }
    ]
  },
  {
    _type: 'summaryTrigger',
    title: 'Case Study Trigger',
    pattern: 'case study|success story|customer story|results|roi',
    summaryType: 'general',
    enabled: true,
    trainingText: 'Shows when users look for proof points and success stories',
    confidenceThreshold: 0.7,
    minimumResults: 1,
    nextSteps: [
      {
        _key: 'cases',
        text: 'View All Case Studies',
        linkType: 'resource',
        resourceType: 'caseStudy'
      },
      {
        _key: 'contact',
        text: 'Talk to Our Customers',
        linkType: 'page',
        // Placeholder for contact page
      }
    ]
  }
]

// Helper function to find or create page references
async function findPageReferences() {
  const pageMap = {}
  
  // Common pages to look for
  const pageSlugs = ['demo', 'pricing', 'support', 'contact', 'compare-plans']
  
  for (const slug of pageSlugs) {
    try {
      const page = await client.fetch(
        `*[_type == "page" && slug.current == $slug][0]`,
        { slug }
      )
      if (page) {
        pageMap[slug] = page._id
      }
    } catch (error) {
      console.warn(`Could not find page with slug: ${slug}`)
    }
  }
  
  return pageMap
}

async function populateSummaryTriggers() {
  try {
    console.log('🚀 Creating Summary Triggers...')
    
    // First, try to find existing pages to reference
    console.log('🔍 Looking for existing pages to reference...')
    const pageReferences = await findPageReferences()
    console.log(`   └── Found ${Object.keys(pageReferences).length} existing pages`)
    
    const createdTriggers = []
    
    for (const trigger of summaryTriggers) {
      console.log(`📋 Creating trigger: ${trigger.title}`)
      
      // Update next steps with actual page references where available
      const updatedTrigger = {
        ...trigger,
        nextSteps: trigger.nextSteps.map(step => {
          if (step.linkType === 'page') {
            // Try to map common page types to their references
            let pageRef = null
            if (step.text.includes('Demo') && pageReferences['demo']) {
              pageRef = pageReferences['demo']
            } else if (step.text.includes('Pricing') && pageReferences['pricing']) {
              pageRef = pageReferences['pricing']
            } else if (step.text.includes('Support') && pageReferences['support']) {
              pageRef = pageReferences['support']
            } else if (step.text.includes('Contact') && pageReferences['contact']) {
              pageRef = pageReferences['contact']
            } else if (step.text.includes('Compare') && pageReferences['compare-plans']) {
              pageRef = pageReferences['compare-plans']
            }
            
            if (pageRef) {
              return {
                ...step,
                page: {
                  _type: 'reference',
                  _ref: pageRef
                }
              }
            }
          }
          return step
        })
      }
      
      try {
        const createdTrigger = await client.create(updatedTrigger)
        createdTriggers.push(createdTrigger)
        console.log(`✅ Created trigger: ${createdTrigger.title}`)
      } catch (error) {
        console.error(`❌ Error creating trigger ${trigger.title}:`, error)
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total triggers created: ${createdTriggers.length}`)
    console.log(`   └── Trigger types:`)
    
    const typeCount = createdTriggers.reduce((acc, trigger) => {
      acc[trigger.summaryType] = (acc[trigger.summaryType] || 0) + 1
      return acc
    }, {})
    
    Object.entries(typeCount).forEach(([type, count]) => {
      console.log(`       └── ${type}: ${count}`)
    })
    
    console.log('\n🎯 Triggers Created:')
    createdTriggers.forEach((trigger, index) => {
      console.log(`   ${index + 1}. ${trigger.title}`)
      console.log(`      └── Type: ${trigger.summaryType}`)
      console.log(`      └── Pattern: ${trigger.pattern}`)
      console.log(`      └── Confidence: ${trigger.confidenceThreshold}`)
      console.log(`      └── Next Steps: ${trigger.nextSteps.length}`)
      console.log(`      └── Min Results: ${trigger.minimumResults}`)
    })
    
    return createdTriggers

  } catch (error) {
    console.error('❌ Error creating Summary Triggers:', error)
    throw error
  }
}

// Run the migration
populateSummaryTriggers()
  .then((triggers) => {
    console.log('\n🎉 Summary Triggers population completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Update page references in Sanity Studio for any missing links')
    console.log('   2. Test triggers with various search queries')
    console.log('   3. Monitor trigger activation rates')
    console.log('   4. Adjust confidence thresholds based on performance')
    console.log('   5. Add more domain-specific triggers as needed')
    console.log('\n🌐 View your triggers in Sanity Studio under Personalization > Summary Triggers')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Population failed:', error)
    process.exit(1)
  })
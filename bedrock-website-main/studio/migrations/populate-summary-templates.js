// Migration script to populate initial Summary Templates
// Run with: sanity exec migrations/populate-summary-templates.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Initial Summary Templates Data
const summaryTemplates = [
  {
    _type: 'summaryTemplate',
    title: 'General Overview Template',
    queryPattern: 'what is|explain|overview|introduction to',
    summaryType: 'general',
    template: 'Based on your search for "{{query}}", {{topResult}} provides comprehensive insights. Our platform offers {{resultCount}} relevant resources to help you understand this topic better.',
    confidence: 0.9,
    priority: 10,
    enabled: true
  },
  {
    _type: 'summaryTemplate',
    title: 'Technical Implementation Template',
    queryPattern: 'how to|implement|setup|configure|install',
    summaryType: 'technical',
    template: 'For implementing {{query}}, we found {{resultCount}} technical resources. {{topResult}} offers step-by-step guidance on getting started. These materials cover best practices and common implementation patterns.',
    confidence: 0.85,
    priority: 9,
    enabled: true
  },
  {
    _type: 'summaryTemplate',
    title: 'Product Information Template',
    queryPattern: 'pricing|cost|plans|features|capabilities',
    summaryType: 'product',
    template: 'Regarding {{query}}, {{topResult}} contains detailed information about our offerings. Explore {{resultCount}} resources covering features, pricing, and capabilities to make an informed decision.',
    confidence: 0.8,
    priority: 8,
    enabled: true
  },
  {
    _type: 'summaryTemplate',
    title: 'Comparison Template',
    queryPattern: 'vs|versus|compare|comparison|difference between',
    summaryType: 'comparison',
    template: 'Your comparison search for "{{query}}" yielded {{resultCount}} relevant results. {{topResult}} provides a detailed analysis of the differences and similarities. These resources will help you make an informed choice.',
    confidence: 0.9,
    priority: 10,
    enabled: true
  },
  {
    _type: 'summaryTemplate',
    title: 'Security Best Practices Template',
    queryPattern: 'security|secure|protect|vulnerability|threat',
    summaryType: 'technical',
    template: 'For security-related queries about {{query}}, we have {{resultCount}} expert resources. {{topResult}} addresses key security considerations and best practices to protect your data infrastructure.',
    confidence: 0.85,
    priority: 9,
    enabled: true
  },
  {
    _type: 'summaryTemplate',
    title: 'Data Governance Template',
    queryPattern: 'data governance|compliance|regulation|gdpr|ccpa|privacy',
    summaryType: 'general',
    template: 'Regarding {{query}}, our {{resultCount}} resources provide comprehensive coverage. {{topResult}} explains the regulatory landscape and compliance requirements relevant to your organization.',
    confidence: 0.8,
    priority: 8,
    enabled: true
  }
]

async function populateSummaryTemplates() {
  try {
    console.log('🚀 Creating Summary Templates...')
    
    const createdTemplates = []
    
    for (const template of summaryTemplates) {
      console.log(`📋 Creating template: ${template.title}`)
      
      try {
        const createdTemplate = await client.create(template)
        createdTemplates.push(createdTemplate)
        console.log(`✅ Created template: ${createdTemplate.title}`)
      } catch (error) {
        console.error(`❌ Error creating template ${template.title}:`, error)
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total templates created: ${createdTemplates.length}`)
    console.log(`   └── Template types:`)
    
    const typeCount = createdTemplates.reduce((acc, template) => {
      acc[template.summaryType] = (acc[template.summaryType] || 0) + 1
      return acc
    }, {})
    
    Object.entries(typeCount).forEach(([type, count]) => {
      console.log(`       └── ${type}: ${count}`)
    })
    
    console.log('\n🎯 Templates Created:')
    createdTemplates.forEach((template, index) => {
      console.log(`   ${index + 1}. ${template.title}`)
      console.log(`      └── Type: ${template.summaryType}`)
      console.log(`      └── Pattern: ${template.queryPattern}`)
      console.log(`      └── Priority: ${template.priority}`)
      console.log(`      └── Confidence: ${template.confidence}`)
    })
    
    return createdTemplates

  } catch (error) {
    console.error('❌ Error creating Summary Templates:', error)
    throw error
  }
}

// Run the migration
populateSummaryTemplates()
  .then((templates) => {
    console.log('\n🎉 Summary Templates population completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Review and adjust template patterns in Sanity Studio')
    console.log('   2. Test templates with various search queries')
    console.log('   3. Fine-tune confidence thresholds based on results')
    console.log('   4. Add more specific templates for your domain')
    console.log('\n🌐 View your templates in Sanity Studio under Personalization > Summary Templates')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Population failed:', error)
    process.exit(1)
  })
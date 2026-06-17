// Migration script to create example templates demonstrating inheritance
// Run with: sanity exec migrations/create-template-inheritance-examples.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

async function createTemplateInheritanceExamples() {
  try {
    console.log('🚀 Creating template inheritance examples...')
    
    // First, get existing templates to use as base templates
    const existingTemplates = await client.fetch(
      `*[_type == "summaryTemplate"] | order(priority desc)[0...3]`
    )
    
    if (existingTemplates.length === 0) {
      console.log('⚠️  No existing templates found to use as base templates')
      console.log('   Please run populate-summary-templates.js first')
      return
    }
    
    console.log(`📋 Found ${existingTemplates.length} base templates to extend`)
    
    const inheritanceExamples = []
    
    // Create examples for each base template
    for (const baseTemplate of existingTemplates) {
      console.log(`\n🔄 Creating variations for: ${baseTemplate.title}`)
      
      // Example 1: Mobile-optimized variation
      const mobileVariation = {
        _type: 'summaryTemplate',
        title: `${baseTemplate.title} (Mobile)`,
        queryPattern: baseTemplate.queryPattern,
        responseType: baseTemplate.responseType,
        inheritsFrom: {
          _type: 'reference',
          _ref: baseTemplate._id
        },
        template: 'Quick answer: {{topResult}}. Swipe for more.',
        conditionalSections: [
          {
            _key: 'mobile-many-results',
            condition: 'resultCountGreater',
            value: '5',
            template: 'Tap "View All" to see {{resultCount}} results.'
          }
        ],
        confidence: 0.85,
        priority: baseTemplate.priority - 1,
        enabled: true,
        notes: `Mobile-optimized variation of ${baseTemplate.title}. Inherits base behavior but uses shorter, mobile-friendly templates.`,
        localizationSettings: {
          supportedLocales: ['en'],
          defaultLocale: 'en',
          deviceType: 'mobile'
        }
      }
      
      // Example 2: Detailed variation for power users
      const detailedVariation = {
        _type: 'summaryTemplate',
        title: `${baseTemplate.title} (Detailed)`,
        queryPattern: `${baseTemplate.queryPattern}|detailed|comprehensive|in-depth`,
        responseType: baseTemplate.responseType,
        inheritsFrom: {
          _type: 'reference',
          _ref: baseTemplate._id
        },
        template: 'Comprehensive analysis for "{{query}}":\n\n{{results}}\n\nKey insights: Based on {{resultCount}} sources, {{topResult}} provides the most thorough coverage.',
        conditionalSections: [
          {
            _key: 'detailed-sources',
            condition: 'resultCountGreater',
            value: '3',
            template: '\nAdditional Sources: We found {{resultCount}} relevant documents covering different aspects of your query.'
          }
        ],
        confidence: 0.9,
        priority: baseTemplate.priority + 1,
        enabled: true,
        notes: `Detailed variation of ${baseTemplate.title}. Provides comprehensive summaries for users seeking in-depth information.`,
        analytics: {
          trackingEnabled: true,
          eventCategory: 'summary_detailed',
          userSegment: 'power_users'
        }
      }
      
      try {
        // Create mobile variation
        const createdMobile = await client.create(mobileVariation)
        inheritanceExamples.push(createdMobile)
        console.log(`   ✅ Created mobile variation: ${createdMobile.title}`)
        
        // Create detailed variation
        const createdDetailed = await client.create(detailedVariation)
        inheritanceExamples.push(createdDetailed)
        console.log(`   ✅ Created detailed variation: ${createdDetailed.title}`)
        
      } catch (error) {
        console.error(`   ❌ Error creating variations:`, error)
      }
    }
    
    // Create one example showing multi-level inheritance
    if (inheritanceExamples.length > 0) {
      console.log('\n🔗 Creating multi-level inheritance example...')
      
      const multiLevelExample = {
        _type: 'summaryTemplate',
        title: 'Voice Assistant Response Template',
        queryPattern: 'voice search|hey|ok|what\'s|tell me about',
        responseType: existingTemplates[0].responseType,
        inheritsFrom: {
          _type: 'reference',
          _ref: inheritanceExamples[0]._id // Inherit from mobile variation
        },
        template: 'Here\'s what I found: {{topResult}}. Would you like to hear more?',
        conditionalSections: [
          {
            _key: 'voice-multiple',
            condition: 'resultCountGreater',
            value: '1',
            template: 'I found {{resultCount}} results. Say "next" to hear more.'
          }
        ],
        confidence: 0.8,
        priority: 5,
        enabled: true,
        notes: 'Voice assistant template inheriting from mobile template (multi-level inheritance). Optimized for voice UI interactions.',
        metadata: {
          interfaceType: 'voice',
          maxResponseLength: 100,
          supportedAssistants: ['alexa', 'google', 'siri']
        }
      }
      
      try {
        const createdVoice = await client.create(multiLevelExample)
        inheritanceExamples.push(createdVoice)
        console.log(`   ✅ Created voice assistant template (multi-level inheritance)`)
      } catch (error) {
        console.error(`   ❌ Error creating voice template:`, error)
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total templates created: ${inheritanceExamples.length}`)
    console.log(`   └── Base templates used: ${existingTemplates.length}`)
    console.log(`   └── Inheritance levels demonstrated: 2`)
    
    console.log('\n🎯 Created Templates:')
    inheritanceExamples.forEach((template, index) => {
      console.log(`   ${index + 1}. ${template.title}`)
      if (template.inheritsFrom) {
        const parentName = existingTemplates.find(t => t._id === template.inheritsFrom._ref)?.title || 
                          inheritanceExamples.find(t => t._id === template.inheritsFrom._ref)?.title ||
                          'Unknown'
        console.log(`      └── Inherits from: ${parentName}`)
      }
    })
    
    return inheritanceExamples

  } catch (error) {
    console.error('❌ Error creating template inheritance examples:', error)
    throw error
  }
}

// Run the migration
createTemplateInheritanceExamples()
  .then((templates) => {
    console.log('\n🎉 Template inheritance examples created successfully!')
    console.log('💡 What was demonstrated:')
    console.log('   1. Mobile variations - Shorter templates for mobile devices')
    console.log('   2. Detailed variations - Comprehensive templates for power users')
    console.log('   3. Voice UI templates - Multi-level inheritance for voice assistants')
    console.log('\n📝 Key concepts:')
    console.log('   - Templates can inherit from other templates')
    console.log('   - Child templates override specific properties')
    console.log('   - Multi-level inheritance is supported')
    console.log('   - Use cases: device optimization, user segments, interface types')
    console.log('\n🌐 View template hierarchy in Sanity Studio under Summary Templates')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
// Migration script to add Notes field and advanced features to existing documents
// Run with: sanity exec migrations/add-notes-and-advanced-features.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Advanced features to add
const advancedFeatures = {
  summaryTrigger: {
    notes: 'Internal documentation for this trigger',
    additionalPatterns: [
      {
        _key: 'pattern1',
        pattern: 'additional pattern',
        operator: 'AND',
        description: 'Example additional pattern'
      }
    ],
    contextAwareness: {
      considerPreviousQueries: true,
      requiredIntents: [],
      maxQueryHistory: 5
    },
    analytics: {
      trackingEnabled: true,
      eventCategory: 'trigger_activation'
    }
  },
  summaryTemplate: {
    notes: 'Internal documentation for this template',
    conditionalSections: [
      {
        _key: 'no-results',
        condition: 'noResults',
        value: '',
        template: 'No results found for your query. Try different keywords or browse our resources.'
      },
    ],
    localizationSettings: {
      supportedLocales: ['en'],
      defaultLocale: 'en'
    }
  },
  responseType: {
    notes: 'Internal documentation for this response type'
  }
}

async function addNotesAndAdvancedFeatures() {
  try {
    console.log('🚀 Adding Notes field and advanced features...')
    
    const results = {
      triggers: { updated: 0, errors: 0 },
      templates: { updated: 0, errors: 0 },
      responseTypes: { updated: 0, errors: 0 }
    }
    
    // Update Summary Triggers
    console.log('\n📋 Updating Summary Triggers...')
    const triggers = await client.fetch(`*[_type == "summaryTrigger"]`)
    console.log(`   └── Found ${triggers.length} triggers`)
    
    for (const trigger of triggers) {
      try {
        const updateData = {}
        
        // Add notes if missing
        if (!trigger.notes) {
          updateData.notes = `${advancedFeatures.summaryTrigger.notes} - ${trigger.title || trigger.pattern}`
        }
        
        // Add additionalPatterns if missing
        if (!trigger.additionalPatterns || trigger.additionalPatterns.length === 0) {
          updateData.additionalPatterns = trigger.pattern.includes('|') 
            ? trigger.pattern.split('|').slice(1).map((p, i) => ({
                _key: `pattern${i + 1}`,
                pattern: p.trim(),
                operator: 'OR',
                description: `Alternative pattern for ${p.trim()}`
              }))
            : advancedFeatures.summaryTrigger.additionalPatterns
        }
        
        // Add contextAwareness if missing
        if (!trigger.contextAwareness) {
          updateData.contextAwareness = {
            ...advancedFeatures.summaryTrigger.contextAwareness,
            requiredIntents: trigger.summaryType === 'technical' 
              ? ['technical_implementation'] 
              : []
          }
        }
        
        // Add analytics if missing
        if (!trigger.analytics) {
          updateData.analytics = advancedFeatures.summaryTrigger.analytics
        }
        
        if (Object.keys(updateData).length > 0) {
          await client.patch(trigger._id).set(updateData).commit()
          results.triggers.updated++
          console.log(`   ✅ Updated trigger: ${trigger.title || trigger._id}`)
        } else {
          console.log(`   ⏭️  Skipped trigger (already complete): ${trigger.title || trigger._id}`)
        }
      } catch (error) {
        console.error(`   ❌ Error updating trigger ${trigger.title || trigger._id}:`, error)
        results.triggers.errors++
      }
    }
    
    // Update Summary Templates
    console.log('\n📋 Updating Summary Templates...')
    const templates = await client.fetch(`*[_type == "summaryTemplate"]`)
    console.log(`   └── Found ${templates.length} templates`)
    
    for (const template of templates) {
      try {
        const updateData = {}
        
        // Add notes if missing
        if (!template.notes) {
          updateData.notes = `${advancedFeatures.summaryTemplate.notes} - ${template.title || template.queryPattern}`
        }
        
        // Add conditionalSections if missing or limited
        if (!template.conditionalSections || template.conditionalSections.length < 2) {
          const existingKeys = (template.conditionalSections || []).map(s => s._key)
          const newSections = []
          
          if (!existingKeys.includes('no-results')) {
            newSections.push(advancedFeatures.summaryTemplate.conditionalSections[0])
          }
          
          
          if (newSections.length > 0) {
            updateData.conditionalSections = [
              ...(template.conditionalSections || []),
              ...newSections
            ]
          }
        }
        
        // Add localizationSettings if missing
        if (!template.localizationSettings) {
          updateData.localizationSettings = advancedFeatures.summaryTemplate.localizationSettings
        }
        
        if (Object.keys(updateData).length > 0) {
          await client.patch(template._id).set(updateData).commit()
          results.templates.updated++
          console.log(`   ✅ Updated template: ${template.title || template._id}`)
        } else {
          console.log(`   ⏭️  Skipped template (already complete): ${template.title || template._id}`)
        }
      } catch (error) {
        console.error(`   ❌ Error updating template ${template.title || template._id}:`, error)
        results.templates.errors++
      }
    }
    
    // Update Response Types
    console.log('\n📋 Updating Response Types...')
    const responseTypes = await client.fetch(`*[_type == "responseType"]`)
    console.log(`   └── Found ${responseTypes.length} response types`)
    
    for (const responseType of responseTypes) {
      try {
        const updateData = {}
        
        // Add notes if missing
        if (!responseType.notes) {
          updateData.notes = `${advancedFeatures.responseType.notes} - ${responseType.label}: ${responseType.description || 'Response type for ' + responseType.key}`
        }
        
        if (Object.keys(updateData).length > 0) {
          await client.patch(responseType._id).set(updateData).commit()
          results.responseTypes.updated++
          console.log(`   ✅ Updated response type: ${responseType.label}`)
        } else {
          console.log(`   ⏭️  Skipped response type (already complete): ${responseType.label}`)
        }
      } catch (error) {
        console.error(`   ❌ Error updating response type ${responseType.label}:`, error)
        results.responseTypes.errors++
      }
    }
    
    console.log('\n📊 Summary:')
    console.log('   Summary Triggers:')
    console.log(`      └── Updated: ${results.triggers.updated}`)
    console.log(`      └── Errors: ${results.triggers.errors}`)
    console.log('   Summary Templates:')
    console.log(`      └── Updated: ${results.templates.updated}`)
    console.log(`      └── Errors: ${results.templates.errors}`)
    console.log('   Response Types:')
    console.log(`      └── Updated: ${results.responseTypes.updated}`)
    console.log(`      └── Errors: ${results.responseTypes.errors}`)
    
    return results

  } catch (error) {
    console.error('❌ Error adding notes and advanced features:', error)
    throw error
  }
}

// Run the migration
addNotesAndAdvancedFeatures()
  .then((results) => {
    console.log('\n🎉 Notes and advanced features added successfully!')
    console.log('💡 What was added:')
    console.log('   Summary Triggers:')
    console.log('      - Notes field for internal documentation')
    console.log('      - Additional patterns with operators (AND, OR, NOT)')
    console.log('      - Context awareness settings')
    console.log('      - Analytics configuration')
    console.log('   Summary Templates:')
    console.log('      - Notes field for internal documentation')
    console.log('      - Conditional sections (no results, intent-based)')
    console.log('      - Localization settings')
    console.log('   Response Types:')
    console.log('      - Notes field for internal documentation')
    console.log('\n🌐 Review your enhanced documents in Sanity Studio')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
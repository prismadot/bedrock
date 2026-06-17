// Migration script to remove hasIntent conditions from summary templates
// Run with: sanity exec migrations/remove-has-intent-conditions.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

async function removeHasIntentConditions() {
  try {
    console.log('🚀 Removing hasIntent conditions from summary templates...')
    
    // Fetch all summary templates
    const templates = await client.fetch(`*[_type == "summaryTemplate"]`)
    console.log(`📋 Found ${templates.length} templates to check`)
    
    let updatedCount = 0
    let removedConditions = 0
    
    for (const template of templates) {
      if (template.conditionalSections && template.conditionalSections.length > 0) {
        // Filter out any hasIntent conditions
        const filteredSections = template.conditionalSections.filter(section => {
          if (section.condition === 'hasIntent') {
            removedConditions++
            console.log(`   🗑️  Removing hasIntent condition from template: ${template.title || template._id}`)
            console.log(`      └── Intent value was: ${section.value}`)
            return false
          }
          return true
        })
        
        // Only update if we actually removed something
        if (filteredSections.length !== template.conditionalSections.length) {
          await client.patch(template._id)
            .set({ conditionalSections: filteredSections })
            .commit()
          updatedCount++
          console.log(`   ✅ Updated template: ${template.title || template._id}`)
        }
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Templates checked: ${templates.length}`)
    console.log(`   └── Templates updated: ${updatedCount}`)
    console.log(`   └── hasIntent conditions removed: ${removedConditions}`)
    
    // Also check for any references to intent in triggers' contextAwareness
    console.log('\n🔍 Checking triggers for intent dependencies...')
    const triggers = await client.fetch(`*[_type == "summaryTrigger"]`)
    let triggerUpdates = 0
    
    for (const trigger of triggers) {
      if (trigger.contextAwareness?.requiredIntents && trigger.contextAwareness.requiredIntents.length > 0) {
        console.log(`   ⚠️  Found trigger with requiredIntents: ${trigger.title || trigger._id}`)
        console.log(`      └── Required intents: ${trigger.contextAwareness.requiredIntents.join(', ')}`)
        
        // Clear the requiredIntents array
        await client.patch(trigger._id)
          .set({ 
            'contextAwareness.requiredIntents': [] 
          })
          .commit()
        triggerUpdates++
        console.log(`   ✅ Cleared requiredIntents from trigger`)
      }
    }
    
    if (triggerUpdates > 0) {
      console.log(`\n   └── Triggers updated: ${triggerUpdates}`)
    }
    
    return { updatedCount, removedConditions, triggerUpdates }

  } catch (error) {
    console.error('❌ Error removing hasIntent conditions:', error)
    throw error
  }
}

// Run the migration
removeHasIntentConditions()
  .then((results) => {
    console.log('\n🎉 Successfully removed hasIntent conditions!')
    console.log('\n💡 What was done:')
    console.log('   - Removed all hasIntent conditional sections from templates')
    console.log('   - Cleared requiredIntents from trigger context awareness')
    console.log('   - Intent is now completely separated from the summary system')
    console.log('\n📝 Next steps:')
    console.log('   - Intent classification will only be used for callouts and popups')
    console.log('   - Summary generation is now fully deterministic')
    console.log('   - Templates use pattern matching and result-based conditions only')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
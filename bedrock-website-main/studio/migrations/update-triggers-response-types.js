// Migration script to update existing Summary Triggers to use Response Types
// Run with: sanity exec migrations/update-triggers-response-types.js --with-user-token

import {getCliClient} from 'sanity/cli'

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Mapping from legacy summaryType to new responseType keys
const typeMapping = {
  'general': 'general',
  'technical': 'technical',
  'product': 'product',
  'comparison': 'comparison'
}

async function getResponseTypes() {
  try {
    const types = await client.fetch(`*[_type == "responseType" && enabled == true]`)
    const typeMap = {}
    types.forEach(type => {
      typeMap[type.key] = type._id
    })
    return typeMap
  } catch (error) {
    console.error('Error fetching response types:', error)
    return {}
  }
}

async function updateTriggersWithResponseTypes() {
  try {
    console.log('🚀 Updating Summary Triggers with Response Types...')
    
    // First, get all response types
    console.log('🔍 Fetching response types...')
    const responseTypeMap = await getResponseTypes()
    console.log(`   └── Found ${Object.keys(responseTypeMap).length} response types`)
    
    // Fetch all summary triggers
    console.log('🔍 Fetching existing summary triggers...')
    const triggers = await client.fetch(`*[_type == "summaryTrigger"]`)
    console.log(`   └── Found ${triggers.length} triggers to update`)
    
    const updatedTriggers = []
    const errors = []
    
    for (const trigger of triggers) {
      console.log(`\n📋 Processing trigger: ${trigger.name || trigger.title || trigger._id}`)
      console.log(`   └── Current summaryType: ${trigger.summaryType}`)
      
      // Skip if already has responseType
      if (trigger.responseType) {
        console.log(`   └── ✅ Already has responseType, skipping...`)
        continue
      }
      
      // Map the legacy summaryType to new responseType
      const mappedTypeKey = typeMapping[trigger.summaryType]
      const responseTypeId = mappedTypeKey ? responseTypeMap[mappedTypeKey] : null
      
      if (!responseTypeId) {
        console.warn(`   └── ⚠️  No matching response type found for summaryType: ${trigger.summaryType}`)
        
        // Try to find best match based on pattern
        let bestMatch = null
        if (trigger.pattern) {
          const pattern = trigger.pattern.toLowerCase()
          if (pattern.includes('security') || pattern.includes('compliance')) {
            bestMatch = responseTypeMap['security']
          } else if (pattern.includes('governance')) {
            bestMatch = responseTypeMap['dataGovernance']
          } else if (pattern.includes('error') || pattern.includes('problem')) {
            bestMatch = responseTypeMap['troubleshooting']
          }
        }
        
        if (bestMatch) {
          console.log(`   └── 🔄 Found pattern-based match: ${Object.keys(responseTypeMap).find(k => responseTypeMap[k] === bestMatch)}`)
        } else {
          console.log(`   └── ⚠️  Defaulting to 'general' response type`)
          bestMatch = responseTypeMap['general']
        }
        
        if (bestMatch) {
          try {
            const updated = await client
              .patch(trigger._id)
              .set({
                responseType: {
                  _type: 'reference',
                  _ref: bestMatch
                }
              })
              .commit()
            
            updatedTriggers.push(updated)
            console.log(`   └── ✅ Updated with response type`)
          } catch (error) {
            console.error(`   └── ❌ Error updating trigger:`, error)
            errors.push({ trigger: trigger.name || trigger._id, error })
          }
        }
      } else {
        try {
          const updated = await client
            .patch(trigger._id)
            .set({
              responseType: {
                _type: 'reference',
                _ref: responseTypeId
              }
            })
            .commit()
          
          updatedTriggers.push(updated)
          console.log(`   └── ✅ Updated with response type: ${mappedTypeKey}`)
        } catch (error) {
          console.error(`   └── ❌ Error updating trigger:`, error)
          errors.push({ trigger: trigger.name || trigger._id, error })
        }
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total triggers processed: ${triggers.length}`)
    console.log(`   └── Triggers updated: ${updatedTriggers.length}`)
    console.log(`   └── Errors: ${errors.length}`)
    
    console.log('\n🎯 Updated Triggers:')
    updatedTriggers.forEach((trigger, index) => {
      console.log(`   ${index + 1}. ${trigger.name || trigger.title || trigger._id}`)
    })
    
    if (errors.length > 0) {
      console.log('\n⚠️  Errors encountered:')
      errors.forEach(({ trigger, error }) => {
        console.log(`   └── ${trigger}: ${error.message}`)
      })
    }
    
    return updatedTriggers

  } catch (error) {
    console.error('❌ Error updating triggers:', error)
    throw error
  }
}

// Run the migration
updateTriggersWithResponseTypes()
  .then((triggers) => {
    console.log('\n🎉 Trigger update completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Review updated triggers in Sanity Studio')
    console.log('   2. Verify response type assignments are correct')
    console.log('   3. Update any triggers that need different response types')
    console.log('   4. Consider adding advanced pattern matching to triggers')
    console.log('   5. Test triggers with sample queries')
    console.log('\n📝 Note:')
    console.log('   - Legacy summaryType field is preserved but hidden')
    console.log('   - The API will use responseType if available, falling back to summaryType')
    console.log('   - You can safely remove summaryType values after verification')
    console.log('\n🌐 View your updated triggers in Sanity Studio under Summary Triggers')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Update failed:', error)
    process.exit(1)
  })
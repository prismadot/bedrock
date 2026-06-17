// Migration script to update existing Summary Templates to use Response Types
// Run with: sanity exec migrations/update-templates-response-types.js --with-user-token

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

async function updateTemplatesWithResponseTypes() {
  try {
    console.log('🚀 Updating Summary Templates with Response Types...')
    
    // First, get all response types
    console.log('🔍 Fetching response types...')
    const responseTypeMap = await getResponseTypes()
    console.log(`   └── Found ${Object.keys(responseTypeMap).length} response types`)
    
    // Fetch all summary templates
    console.log('🔍 Fetching existing summary templates...')
    const templates = await client.fetch(`*[_type == "summaryTemplate"]`)
    console.log(`   └── Found ${templates.length} templates to update`)
    
    const updatedTemplates = []
    const errors = []
    const enhancedTemplates = []
    
    for (const template of templates) {
      console.log(`\n📋 Processing template: ${template.title || template._id}`)
      console.log(`   └── Current summaryType: ${template.summaryType}`)
      console.log(`   └── Query pattern: ${template.queryPattern}`)
      
      // Skip if already has responseType
      if (template.responseType) {
        console.log(`   └── ✅ Already has responseType, skipping update...`)
        continue
      }
      
      // Map the legacy summaryType to new responseType
      const mappedTypeKey = typeMapping[template.summaryType]
      const responseTypeId = mappedTypeKey ? responseTypeMap[mappedTypeKey] : null
      
      let targetResponseTypeId = responseTypeId
      
      if (!responseTypeId) {
        console.warn(`   └── ⚠️  No direct mapping for summaryType: ${template.summaryType}`)
        
        // Try to find best match based on query pattern
        let bestMatch = null
        let matchedKey = null
        
        if (template.queryPattern) {
          const pattern = template.queryPattern.toLowerCase()
          
          if (pattern.includes('security') || pattern.includes('vulnerability') || pattern.includes('threat')) {
            bestMatch = responseTypeMap['security']
            matchedKey = 'security'
          } else if (pattern.includes('governance') || pattern.includes('compliance') || pattern.includes('gdpr')) {
            bestMatch = responseTypeMap['dataGovernance']
            matchedKey = 'dataGovernance'
          } else if (pattern.includes('error') || pattern.includes('problem') || pattern.includes('issue')) {
            bestMatch = responseTypeMap['troubleshooting']
            matchedKey = 'troubleshooting'
          } else {
            bestMatch = responseTypeMap['general']
            matchedKey = 'general'
          }
        }
        
        if (bestMatch) {
          console.log(`   └── 🔄 Found pattern-based match: ${matchedKey}`)
          targetResponseTypeId = bestMatch
        }
      }
      
      if (targetResponseTypeId) {
        try {
          // Prepare update object
          const updateData = {
            responseType: {
              _type: 'reference',
              _ref: targetResponseTypeId
            }
          }
          
          // Add enhanced template features
          if (!template.conditionalSections && template.template) {
            // Add example conditional sections based on content
            const conditionalSections = []
            
            // Add result count conditions
            if (template.template.includes('{{resultCount}}')) {
              conditionalSections.push({
                _key: 'many-results',
                condition: 'resultCountGreater',
                value: '10',
                template: 'Note: I found many results. Consider refining your search for more specific information.'
              })
              
              conditionalSections.push({
                _key: 'few-results',
                condition: 'resultCountLess',
                value: '3',
                template: 'Note: Limited results found. Try broadening your search terms.'
              })
            }
            
            if (conditionalSections.length > 0) {
              updateData.conditionalSections = conditionalSections
              enhancedTemplates.push(template.title)
              console.log(`   └── 🎨 Adding ${conditionalSections.length} conditional sections`)
            }
          }
          
          // Update template with enhanced placeholders in description
          const enhancedDescription = 'Template with placeholders: {{query}}, {{results}}, {{topResult}}, {{resultCount}}, {{intent}}, {{timestamp}}, {{resultTypes}}'
          
          const updated = await client
            .patch(template._id)
            .set(updateData)
            .commit()
          
          updatedTemplates.push(updated)
          console.log(`   └── ✅ Updated with response type: ${Object.keys(responseTypeMap).find(k => responseTypeMap[k] === targetResponseTypeId)}`)
          
        } catch (error) {
          console.error(`   └── ❌ Error updating template:`, error)
          errors.push({ template: template.title || template._id, error })
        }
      } else {
        console.log(`   └── ❌ Could not determine appropriate response type`)
        errors.push({ 
          template: template.title || template._id, 
          error: new Error('No suitable response type found') 
        })
      }
    }
    
    console.log('\n📊 Summary:')
    console.log(`   └── Total templates processed: ${templates.length}`)
    console.log(`   └── Templates updated: ${updatedTemplates.length}`)
    console.log(`   └── Templates enhanced: ${enhancedTemplates.length}`)
    console.log(`   └── Errors: ${errors.length}`)
    
    console.log('\n🎯 Updated Templates:')
    updatedTemplates.forEach((template, index) => {
      console.log(`   ${index + 1}. ${template.title || template._id}`)
    })
    
    if (enhancedTemplates.length > 0) {
      console.log('\n🎨 Enhanced Templates (with conditional sections):')
      enhancedTemplates.forEach((title, index) => {
        console.log(`   ${index + 1}. ${title}`)
      })
    }
    
    if (errors.length > 0) {
      console.log('\n⚠️  Errors encountered:')
      errors.forEach(({ template, error }) => {
        console.log(`   └── ${template}: ${error.message}`)
      })
    }
    
    return updatedTemplates

  } catch (error) {
    console.error('❌ Error updating templates:', error)
    throw error
  }
}

// Run the migration
updateTemplatesWithResponseTypes()
  .then((templates) => {
    console.log('\n🎉 Template update completed successfully!')
    console.log('💡 Next steps:')
    console.log('   1. Review updated templates in Sanity Studio')
    console.log('   2. Verify response type assignments match template purposes')
    console.log('   3. Test enhanced templates with conditional sections')
    console.log('   4. Update template text to use new placeholders:')
    console.log('      - {{intent}} - Detected user intent')
    console.log('      - {{timestamp}} - Current timestamp')
    console.log('      - {{resultTypes}} - Types of results found')
    console.log('   5. Consider adding localization settings')
    console.log('   6. Explore template inheritance for variations')
    console.log('\n📝 Note:')
    console.log('   - Legacy summaryType field is preserved but hidden')
    console.log('   - Enhanced templates now support conditional sections')
    console.log('   - You can create template variations using inheritance')
    console.log('\n🌐 View your updated templates in Sanity Studio under Summary Templates')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Update failed:', error)
    process.exit(1)
  })
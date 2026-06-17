// Script to complete the remaining 4 glossary items migration
// Run with: SANITY_STUDIO_DATASET="production" sanity exec migrations/complete-glossary-migration.js --with-user-token

const {getCliClient} = require('sanity/cli')

// Create clients for both environments
const stagingClient = getCliClient({
  projectId: 'dlhsngeu',
  dataset: 'staging',
  apiVersion: '2024-01-01',
  useCdn: false
})

const productionClient = getCliClient({
  projectId: 'dlhsngeu',
  dataset: 'production',
  apiVersion: '2024-01-01',
  useCdn: false
})

async function completeGlossaryMigration() {
  try {
    console.log('🎯 Completing final glossary migration...')

    // Get the specific items we need to create
    const targetTerms = ['tokenized data', 'unmanaged data stores', 'unstructured data', 'vulnerability']

    console.log(`📝 Looking for these terms in staging: ${targetTerms.join(', ')}`)

    // Fetch only the specific items from staging
    const stagingItems = await stagingClient.fetch(
      `*[_type == "glossaryItem" && term in $terms] | order(term asc) {
        _id,
        _type,
        term,
        slug,
        definition,
        metadata,
        _createdAt,
        _updatedAt
      }`,
      { terms: targetTerms }
    )

    console.log(`📊 Found ${stagingItems.length} items to migrate`)

    const createdItems = []
    const errors = []

    // Process each item
    for (const item of stagingItems) {
      try {
        // Prepare the item data (remove staging-specific fields)
        const {_id, _createdAt, _updatedAt, ...itemData} = item

        console.log(`➕ Creating: ${item.term}`)
        const result = await productionClient.create(itemData)
        createdItems.push(result)
        console.log(`✅ Created: ${item.term}`)

      } catch (error) {
        console.error(`❌ Error creating item "${item.term}":`, error.message)
        errors.push({ term: item.term, error: error.message })
      }
    }

    // Summary
    console.log('\n📊 Final Migration Summary:')
    console.log(`   ➕ Created: ${createdItems.length} items`)
    console.log(`   ❌ Errors: ${errors.length} items`)

    if (errors.length > 0) {
      console.log('\n❌ Items with errors:')
      errors.forEach(({term, error}) => {
        console.log(`   - ${term}: ${error}`)
      })
    }

    if (createdItems.length > 0) {
      console.log('\n✨ Successfully created final items:')
      createdItems.forEach(item => {
        console.log(`   - ${item.term}`)
      })
    }

    return { createdItems, errors }

  } catch (error) {
    console.error('❌ Error in final migration:', error)
    throw error
  }
}

// Run the completion
completeGlossaryMigration()
  .then((result) => {
    console.log(`\n🎉 Final migration completed! ${result.createdItems.length} items created.`)
    console.log('\n💡 Next steps:')
    console.log('   1. Verify all 122 glossary items are now in production')
    console.log('   2. Check the production website: https://bedrockdata.ai/data-security-101')
    console.log('   3. Test the alphabet filtering functionality')
    console.log('   4. All done! ✨')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Final migration failed:', error)
    process.exit(1)
  })
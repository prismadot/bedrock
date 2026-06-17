// Migration script to copy glossary items from staging to production
// Run with: SANITY_STUDIO_DATASET="production" sanity exec migrations/migrate-glossary-staging-to-production.js --with-user-token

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

async function migrateGlossaryItems() {
  try {
    console.log('🚀 Starting glossary migration from staging to production...')

    // Fetch all glossary items from staging
    console.log('📚 Fetching glossary items from staging...')
    const stagingItems = await stagingClient.fetch(
      `*[_type == "glossaryItem"] | order(term asc) {
        _id,
        _type,
        term,
        slug,
        definition,
        metadata,
        _createdAt,
        _updatedAt
      }`
    )

    console.log(`📊 Found ${stagingItems.length} glossary items in staging`)

    // Fetch existing glossary items from production
    console.log('🔍 Checking existing glossary items in production...')
    const productionItems = await productionClient.fetch(
      `*[_type == "glossaryItem"] { _id, term, slug }`
    )

    console.log(`📊 Found ${productionItems.length} existing glossary items in production`)

    const createdItems = []
    const updatedItems = []
    const skippedItems = []
    const errors = []

    // Process each staging item
    for (const item of stagingItems) {
      try {
        // Check if item already exists in production by slug
        const existingProdItem = productionItems.find(
          (prodItem) => prodItem.slug?.current === item.slug?.current
        )

        // Prepare the item data (remove staging-specific fields)
        const {_id, _createdAt, _updatedAt, ...itemData} = item

        if (existingProdItem) {
          // Update existing item
          console.log(`🔄 Updating existing item: ${item.term}`)
          const result = await productionClient
            .patch(existingProdItem._id)
            .set(itemData)
            .commit()

          updatedItems.push(result)
          console.log(`✅ Updated: ${item.term}`)
        } else {
          // Create new item
          console.log(`➕ Creating new item: ${item.term}`)
          const result = await productionClient.create(itemData)
          createdItems.push(result)
          console.log(`✅ Created: ${item.term}`)
        }

      } catch (error) {
        console.error(`❌ Error processing item "${item.term}":`, error.message)
        errors.push({ term: item.term, error: error.message })
      }
    }

    // Summary
    console.log('\n📊 Migration Summary:')
    console.log(`   ➕ Created: ${createdItems.length} items`)
    console.log(`   🔄 Updated: ${updatedItems.length} items`)
    console.log(`   ⚠️  Skipped: ${skippedItems.length} items`)
    console.log(`   ❌ Errors: ${errors.length} items`)

    if (errors.length > 0) {
      console.log('\n❌ Items with errors:')
      errors.forEach(({term, error}) => {
        console.log(`   - ${term}: ${error}`)
      })
    }

    if (createdItems.length > 0) {
      console.log('\n✨ Successfully created items:')
      createdItems.forEach(item => {
        console.log(`   - ${item.term}`)
      })
    }

    if (updatedItems.length > 0) {
      console.log('\n🔄 Successfully updated items:')
      updatedItems.forEach(item => {
        console.log(`   - ${item.term}`)
      })
    }

    return { createdItems, updatedItems, errors }

  } catch (error) {
    console.error('❌ Error in migration:', error)
    throw error
  }
}

// Run the migration
migrateGlossaryItems()
  .then((result) => {
    const totalSuccess = result.createdItems.length + result.updatedItems.length
    console.log(`\n🎉 Migration completed successfully! ${totalSuccess} items processed.`)
    console.log('\n💡 Next steps:')
    console.log('   1. Verify glossary items in production Sanity Studio')
    console.log('   2. Check the production website glossary page')
    console.log('   3. Test a few individual glossary term pages')
    console.log('   4. Deploy the frontend if needed')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
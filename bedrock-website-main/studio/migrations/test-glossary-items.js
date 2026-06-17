// Test migration script to populate a few glossary items
// Run with: sanity exec migrations/test-glossary-items.js --with-user-token

const {getCliClient} = require('sanity/cli')
const fs = require('fs')
const path = require('path')

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Read the parsed glossary data
const glossaryItemsPath = path.join(__dirname, '../data/glossary-items.json')

let glossaryItems = []

try {
  glossaryItems = JSON.parse(fs.readFileSync(glossaryItemsPath, 'utf-8'))
} catch (error) {
  console.error('❌ Error reading parsed data files:', error)
  console.log('💡 Make sure to run the parser script first:')
  console.log('   node studio/scripts/parse-glossary.js')
  process.exit(1)
}

async function testGlossaryItems() {
  try {
    console.log('🧪 Starting TEST migration with first 3 glossary items...')

    // Take only first 3 items for testing
    const testItems = glossaryItems.slice(0, 3)
    console.log(`📚 Testing with ${testItems.length} glossary items`)

    const createdItems = []
    const errors = []

    // Process each test item
    for (const item of testItems) {
      try {
        // Check if item already exists by slug
        const existing = await client.fetch(
          `*[_type == "glossaryItem" && slug.current == $slug][0]`,
          { slug: item.slug.current }
        )

        if (existing) {
          console.log(`⚠️  Glossary item "${item.term}" already exists with ID: ${existing._id}`)
          // Delete it for testing purposes
          console.log(`🗑️  Deleting existing item for re-import...`)
          await client.delete(existing._id)
        }

        // Remove the _id field and let Sanity generate it
        const {_id, ...itemWithoutId} = item

        // Log the item structure for verification
        console.log(`\n📝 Creating item: ${item.term}`)
        console.log(`   Slug: ${item.slug.current}`)
        console.log(`   Definition blocks: ${itemWithoutId.definition.length}`)
        console.log(`   SEO Title: ${itemWithoutId.metadata.title}`)
        console.log(`   SEO Description: ${itemWithoutId.metadata.description.substring(0, 50)}...`)

        // Create the glossary item
        const createdItem = await client.create(itemWithoutId)
        createdItems.push(createdItem)
        console.log(`✅ Created glossary item: ${item.term} with ID: ${createdItem._id}`)

      } catch (error) {
        console.error(`❌ Error creating glossary item "${item.term}":`, error.message)
        errors.push({ term: item.term, error: error.message })
      }
    }

    // Summary
    console.log('\n📊 Test Import Summary:')
    console.log(`   ✅ Created: ${createdItems.length} items`)
    console.log(`   ❌ Errors: ${errors.length} items`)

    if (createdItems.length > 0) {
      console.log('\n✨ Successfully created items:')
      createdItems.forEach(item => {
        console.log(`   - ${item.term} (${item._id})`)
      })
    }

    if (errors.length > 0) {
      console.log('\n❌ Items with errors:')
      errors.forEach(({term, error}) => {
        console.log(`   - ${term}: ${error}`)
      })
    }

    return createdItems

  } catch (error) {
    console.error('❌ Error in test migration:', error)
    throw error
  }
}

// Run the test migration
testGlossaryItems()
  .then((items) => {
    console.log('\n🎉 Test migration completed successfully!')
    console.log('\n💡 Next steps:')
    console.log('   1. Check the created items in Sanity Studio')
    console.log('   2. Verify the data structure is correct')
    console.log('   3. If everything looks good, run the full migration:')
    console.log('      sanity exec migrations/populate-glossary-items.js --with-user-token')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Test migration failed:', error)
    process.exit(1)
  })
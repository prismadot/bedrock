// Migration script to populate glossary items
// Run with: sanity exec migrations/populate-glossary-items.js --with-user-token

const {getCliClient} = require('sanity/cli')
const fs = require('fs')
const path = require('path')

// Use CLI client which automatically uses the authenticated user's token
const client = getCliClient()

// Read the parsed glossary data
const glossaryItemsPath = path.join(__dirname, '../data/glossary-items.json')
const glossaryGroupedPath = path.join(__dirname, '../data/glossary-grouped.json')

let glossaryItems = []
let glossaryGrouped = {}

try {
  glossaryItems = JSON.parse(fs.readFileSync(glossaryItemsPath, 'utf-8'))
  glossaryGrouped = JSON.parse(fs.readFileSync(glossaryGroupedPath, 'utf-8'))
} catch (error) {
  console.error('❌ Error reading parsed data files:', error)
  console.log('💡 Make sure to run the parser script first:')
  console.log('   node studio/scripts/parse-glossary.js')
  process.exit(1)
}

async function populateGlossaryItems() {
  try {
    console.log('🚀 Starting glossary items population...')
    console.log(`📚 Found ${glossaryItems.length} glossary items to import`)

    // Check for existing glossary items
    const existingItems = await client.fetch(
      `*[_type == "glossaryItem"] { _id, term, slug }`
    )

    console.log(`📊 Found ${existingItems.length} existing glossary items`)

    const createdItems = []
    const skippedItems = []
    const errors = []

    // Process each glossary item
    for (const item of glossaryItems) {
      try {
        // Check if item already exists by slug
        const existing = existingItems.find(
          (existingItem) => existingItem.slug?.current === item.slug.current
        )

        if (existing) {
          console.log(`⚠️  Glossary item "${item.term}" already exists, skipping...`)
          skippedItems.push(item.term)
          continue
        }

        // Remove the _id field and let Sanity generate it
        const {_id, ...itemWithoutId} = item

        // Create the glossary item
        const createdItem = await client.create(itemWithoutId)
        createdItems.push(createdItem)
        console.log(`✅ Created glossary item: ${item.term}`)

      } catch (error) {
        console.error(`❌ Error creating glossary item "${item.term}":`, error.message)
        errors.push({ term: item.term, error: error.message })
      }
    }

    // Summary
    console.log('\n📊 Import Summary:')
    console.log(`   ✅ Created: ${createdItems.length} items`)
    console.log(`   ⚠️  Skipped (already exists): ${skippedItems.length} items`)
    console.log(`   ❌ Errors: ${errors.length} items`)

    if (errors.length > 0) {
      console.log('\n❌ Items with errors:')
      errors.forEach(({term, error}) => {
        console.log(`   - ${term}: ${error}`)
      })
    }

    // Create or update the glossary object (if needed)
    console.log('\n🔄 Updating glossary object...')

    // Check if a glossary singleton exists in settings or as a separate document
    const settings = await client.fetch(`*[_type == "settings"][0]`)

    if (settings) {
      // Prepare the glossary data with alphabet structure
      const glossaryData = {}
      const alphabet = 'abcdefghijklmnopqrstuvwxyz'.split('')

      alphabet.forEach(letter => {
        const letterKey = `${letter}Term`
        const items = glossaryGrouped[letter] || []

        if (items.length > 0) {
          glossaryData[letterKey] = items.map(item => ({
            _key: item._key,
            term: item.term,
            definition: item.definition
          }))
        }
      })

      // Update settings with glossary data
      const result = await client
        .patch(settings._id)
        .setIfMissing({glossary: {}})
        .set(glossaryData)
        .commit()

      console.log('✅ Updated glossary object in settings')
    } else {
      console.log('ℹ️  No settings document found. Glossary items created as individual documents.')
    }

    return createdItems

  } catch (error) {
    console.error('❌ Error in migration:', error)
    throw error
  }
}

// Run the migration
populateGlossaryItems()
  .then((items) => {
    console.log('\n🎉 Glossary migration completed successfully!')
    console.log('\n💡 Next steps:')
    console.log('   1. Review glossary items in Sanity Studio')
    console.log('   2. Check the Data Security 101 page on the frontend')
    console.log('   3. Verify SEO metadata for each term')
    console.log('   4. Test search functionality')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Migration failed:', error)
    process.exit(1)
  })
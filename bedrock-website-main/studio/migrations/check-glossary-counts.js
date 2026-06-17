// Script to check glossary item counts in both staging and production
// Run with: sanity exec migrations/check-glossary-counts.js --with-user-token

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

async function checkGlossaryCounts() {
  try {
    console.log('📊 Checking glossary item counts...\n')

    // Check staging
    console.log('🔧 STAGING Environment:')
    const stagingItems = await stagingClient.fetch(
      `*[_type == "glossaryItem"] | order(term asc) { term, "slug": slug.current }`
    )
    console.log(`   📚 Total items: ${stagingItems.length}`)
    if (stagingItems.length > 0) {
      console.log(`   📝 First few terms:`)
      stagingItems.slice(0, 5).forEach(item => {
        console.log(`      - ${item.term} (${item.slug})`)
      })
      if (stagingItems.length > 5) {
        console.log(`      ... and ${stagingItems.length - 5} more`)
      }
    }

    console.log('\n🚀 PRODUCTION Environment:')
    const productionItems = await productionClient.fetch(
      `*[_type == "glossaryItem"] | order(term asc) { term, "slug": slug.current }`
    )
    console.log(`   📚 Total items: ${productionItems.length}`)
    if (productionItems.length > 0) {
      console.log(`   📝 Current terms:`)
      productionItems.forEach(item => {
        console.log(`      - ${item.term} (${item.slug})`)
      })
    }

    // Calculate what would be migrated
    const newItems = stagingItems.filter(stagingItem =>
      !productionItems.some(prodItem => prodItem.slug === stagingItem.slug)
    )

    const existingItems = stagingItems.filter(stagingItem =>
      productionItems.some(prodItem => prodItem.slug === stagingItem.slug)
    )

    console.log('\n📈 Migration Preview:')
    console.log(`   ➕ New items to create: ${newItems.length}`)
    console.log(`   🔄 Existing items to update: ${existingItems.length}`)
    console.log(`   📊 Total items after migration: ${stagingItems.length}`)

    if (newItems.length > 0) {
      console.log('\n➕ New items that will be created:')
      newItems.forEach(item => {
        console.log(`      - ${item.term}`)
      })
    }

    if (existingItems.length > 0) {
      console.log('\n🔄 Existing items that will be updated:')
      existingItems.forEach(item => {
        console.log(`      - ${item.term}`)
      })
    }

  } catch (error) {
    console.error('❌ Error checking counts:', error)
    throw error
  }
}

// Run the check
checkGlossaryCounts()
  .then(() => {
    console.log('\n✅ Count check completed!')
    console.log('\n💡 To proceed with migration, run:')
    console.log('   SANITY_STUDIO_DATASET="production" sanity exec migrations/migrate-glossary-staging-to-production.js --with-user-token')
    process.exit(0)
  })
  .catch((error) => {
    console.error('💥 Check failed:', error)
    process.exit(1)
  })
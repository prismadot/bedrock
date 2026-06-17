/**
 * Compare what embeddings API returns vs what search API sees
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;

async function testBoth(query: string) {
  console.log(`\n${"=".repeat(60)}`);
  console.log(`Testing: "${query}"`);
  console.log("=".repeat(60));

  // Test 1: Direct embeddings API call
  console.log("\n1️⃣ DIRECT EMBEDDINGS API CALL:");
  const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

  const embeddingsResponse = await fetch(embeddingsUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query, maxResults: 10 }),
  });

  const embeddingsResults = await embeddingsResponse.json();

  console.log(`   Status: ${embeddingsResponse.status}`);
  console.log(`   Results count: ${embeddingsResults.length}`);
  if (embeddingsResults.length > 0) {
    console.log(`   Top 3 scores:`);
    embeddingsResults.slice(0, 3).forEach((r: any, i: number) => {
      console.log(`      ${i + 1}. ${(r.score * 100).toFixed(1)}% - ${r.value.type} (${r.value.documentId.substring(0, 8)}...)`);
    });
  }

  // Test 2: Your search API
  console.log("\n2️⃣ YOUR SEARCH API CALL:");
  const searchUrl = "http://localhost:3000/api/search";

  const searchResponse = await fetch(searchUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ query }),
  });

  const searchResults = await searchResponse.json();

  console.log(`   Status: ${searchResponse.status}`);
  console.log(`   Results count: ${searchResults.results?.length || 0}`);
  console.log(`   Total results: ${searchResults.totalResults}`);
  console.log(`   No relevant results: ${searchResults.noRelevantResults}`);

  if (searchResults.metadata) {
    console.log(`   Metadata:`);
    console.log(`      Query type: ${searchResults.metadata.queryType}`);
    console.log(`      Threshold: ${(searchResults.metadata.threshold * 100).toFixed(0)}%`);
    console.log(`      Best score: ${(searchResults.metadata.bestScore * 100).toFixed(1)}%`);
    if (searchResults.metadata.absoluteMinimum) {
      console.log(`      Absolute minimum: ${(searchResults.metadata.absoluteMinimum * 100).toFixed(1)}%`);
    }
  }

  if (searchResults.results?.length > 0) {
    console.log(`   Top 3 results:`);
    searchResults.results.slice(0, 3).forEach((r: any, i: number) => {
      console.log(`      ${i + 1}. ${(r._score * 100).toFixed(1)}% - ${r._type} - ${r.title}`);
    });
  }

  // Compare
  console.log("\n3️⃣ COMPARISON:");
  console.log(`   Embeddings returned: ${embeddingsResults.length} results`);
  console.log(`   Search API returned: ${searchResults.results?.length || 0} results`);

  if (embeddingsResults.length > 0 && searchResults.results?.length === 0) {
    console.log(`   ⚠️  ISSUE: Embeddings has results, but search API filtered them out!`);
  } else if (embeddingsResults.length === 0) {
    console.log(`   ⚠️  ISSUE: Embeddings API is not returning any results!`);
  }
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  console.log("🔍 TESTING SEARCH API vs EMBEDDINGS API\n");

  // Test the problematic queries
  await testBoth("databricks");
  await testBoth("azure");
  await testBoth("mongodb");
}

main();

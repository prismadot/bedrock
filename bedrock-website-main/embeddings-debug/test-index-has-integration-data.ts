/**
 * Test if the embeddings index actually has integration data
 * by searching for a very specific integration phrase
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_PAGE_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function testIndexHasIntegrationData() {
  console.log("=" .repeat(80));
  console.log("TESTING IF EMBEDDINGS INDEX HAS INTEGRATION DATA");
  console.log("=".repeat(80));

  // Test with increasingly specific queries
  const testQueries = [
    "By Technology",  // The page title itself
    "Google Workspace Microsoft 365", // Multiple integration names together
    "technology integrations", // Generic term
    "saas platforms", // Another generic term
  ];

  for (const query of testQueries) {
    console.log(`\n${"─".repeat(80)}`);
    console.log(`Query: "${query}"`);
    console.log("─".repeat(80));

    const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

    const response = await fetch(embeddingsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SANITY_TOKEN}`,
      },
      body: JSON.stringify({ query, maxResults: 10 }),
    });

    const results = await response.json();

    // Check if Technology page is in results
    const techPageResult = results.find((r: any) => r.value.documentId === TECHNOLOGY_PAGE_ID);

    if (techPageResult) {
      const rank = results.indexOf(techPageResult) + 1;
      console.log(`✅ Technology page FOUND at position #${rank}`);
      console.log(`   Score: ${(techPageResult.score * 100).toFixed(1)}%`);
    } else {
      console.log(`❌ Technology page NOT in top 10`);
      if (results.length > 0) {
        console.log(`   Top result: ${(results[0].score * 100).toFixed(1)}% - ${results[0].value.type}`);
      }
    }
  }

  console.log("\n\n" + "=".repeat(80));
  console.log("CONCLUSION");
  console.log("=".repeat(80));
  console.log("\nIf Technology page IS found for 'By Technology' but NOT for integration names,");
  console.log("then the embeddings index does NOT have the integration data indexed.");
  console.log("\nThis means the projection was NOT updated before the index rebuild,");
  console.log("or the rebuild hasn't completed yet.");
  console.log("\n" + "=".repeat(80));
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await testIndexHasIntegrationData();
}

main();

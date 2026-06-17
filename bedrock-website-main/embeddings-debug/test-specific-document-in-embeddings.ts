/**
 * Test if the Technology solutionCategory is actually in the embeddings index
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;

const TECHNOLOGY_DOC_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function testSpecificDocument() {
  console.log("=== TESTING IF TECHNOLOGY SOLUTIONCATEGORY IS INDEXED ===\n");

  // Test 1: Search for unique text that ONLY appears in Technology page
  const uniqueQueries = [
    "Databricks",
    "MongoDB Atlas",
    "Google Workspace",
    "By Technology", // The title
  ];

  for (const query of uniqueQueries) {
    console.log(`\n🔍 Searching for: "${query}"`);

    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SANITY_TOKEN}`,
      },
      body: JSON.stringify({
        query,
        maxResults: 10,
      }),
    });

    const results = await response.json();

    console.log(`   Results count: ${results.length}`);

    // Check if Technology doc is in results
    const foundTechDoc = results.find((r: any) =>
      r.value?.documentId === TECHNOLOGY_DOC_ID
    );

    if (foundTechDoc) {
      console.log(`   ✅ FOUND Technology doc! Score: ${(foundTechDoc.score * 100).toFixed(1)}%`);
    } else {
      console.log(`   ❌ Technology doc NOT in results`);
      console.log(`   Top result types: ${results.slice(0, 3).map((r: any) => r.value?.type).join(", ")}`);
    }
  }

  // Test 2: Check what documents ARE in the index
  console.log("\n\n=== CHECKING ALL SOLUTIONCATEGORY DOCUMENTS ===\n");

  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;
  const groqQuery = `*[_type == "solutionCategory"] { _id, title, "slug": slug.current }`;

  const docsResponse = await fetch(`${groqUrl}?query=${encodeURIComponent(groqQuery)}`, {
    headers: { "Authorization": `Bearer ${SANITY_TOKEN}` },
  });

  const docsData = await docsResponse.json();
  console.log("All solutionCategory documents:");
  docsData.result.forEach((doc: any) => {
    console.log(`  - ${doc.title} (${doc.slug}) - ID: ${doc._id}`);
  });

  // Test 3: Search embeddings for each solutionCategory by title
  console.log("\n\n=== TESTING IF ANY SOLUTIONCATEGORY IS IN EMBEDDINGS ===\n");

  for (const doc of docsData.result) {
    const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${SANITY_TOKEN}`,
      },
      body: JSON.stringify({
        query: doc.title,
        maxResults: 10,
      }),
    });

    const results = await response.json();
    const foundDoc = results.find((r: any) => r.value?.documentId === doc._id);

    if (foundDoc) {
      console.log(`✅ ${doc.title}: FOUND (score: ${(foundDoc.score * 100).toFixed(1)}%)`);
    } else {
      console.log(`❌ ${doc.title}: NOT FOUND in embeddings`);
    }
  }
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  try {
    await testSpecificDocument();
  } catch (error) {
    console.error("Error:", error);
  }
}

main();

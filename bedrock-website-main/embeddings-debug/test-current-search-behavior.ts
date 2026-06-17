/**
 * Test current search behavior for different query types
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;

async function testQuery(query: string, description: string) {
  console.log("\n" + "=".repeat(80));
  console.log(`${description}: "${query}"`);
  console.log("=".repeat(80));

  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query, maxResults: 10 }),
  });

  const results = await response.json();

  // Fetch document details
  const docIds = results.map((r: any) => r.value.documentId);
  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;
  const groqQuery = `*[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      _type == "solution" => title,
      _type == "solutionCategory" => title,
      title
    ),
    "slug": slug.current
  }`;

  const docsResponse = await fetch(groqUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query: groqQuery, params: { ids: docIds } }),
  });

  const docsData = await docsResponse.json();
  const docsMap = new Map(docsData.result.map((d: any) => [d._id, d]));

  console.log(`\nTop 10 Results:`);
  results.forEach((r: any, i: number) => {
    const doc = docsMap.get(r.value.documentId);
    const titleLower = (doc?.title || "").toLowerCase();
    const queryLower = query.toLowerCase();

    const hasExactMatch = titleLower === queryLower;
    const hasPartialMatch = titleLower.includes(queryLower);
    const marker = hasExactMatch ? "🎯" : hasPartialMatch ? "⭐" : "  ";

    console.log(`${marker} ${i + 1}. [${(r.score * 100).toFixed(1)}%] (${r.value.type}) ${doc?.title || "Unknown"}`);
    if (hasExactMatch) console.log(`      ✅ EXACT title match!`);
    if (hasPartialMatch && !hasExactMatch) console.log(`      ⭐ Partial title match`);
  });
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  // Test different query types
  await testQuery("Pranava Adduri", "Person name (multi-word, works well)");
  await testQuery("databricks", "Platform name (single-word, problematic)");
  await testQuery("snowflake", "Platform name (single-word)");
  await testQuery("DSPM", "Acronym (single-word)");

  console.log("\n" + "=".repeat(80));
  console.log("ANALYSIS COMPLETE");
  console.log("=".repeat(80));
}

main();

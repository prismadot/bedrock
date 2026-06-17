/**
 * Analyze what documents are returned for "Databricks" and why
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_DOC_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function analyzeDatabricksResults() {
  console.log("=== ANALYZING DATABRICKS SEARCH RESULTS ===\n");

  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({
      query: "Databricks",
      maxResults: 20, // Get more results to see if Technology is further down
    }),
  });

  const results = await response.json();

  console.log(`Total results: ${results.length}\n`);

  // Fetch document details for each result
  const docIds = results.map((r: any) => r.value.documentId);
  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;
  const groqQuery = `*[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "solutionCategory" => title,
      _type == "page" => name,
      title
    ),
    "slug": slug.current,
    "excerpt": select(
      _type in ["article", "whitepaper", "collateral"] => excerpt,
      _type == "solutionCategory" => title,
      ""
    )
  }`;

  const docsResponse = await fetch(groqUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({
      query: groqQuery,
      params: { ids: docIds },
    }),
  });

  const docsData = await docsResponse.json();
  const docsMap = new Map(docsData.result.map((d: any) => [d._id, d]));

  // Print results with details
  console.log("📊 RESULTS RANKED BY SCORE:\n");
  results.forEach((result: any, index: number) => {
    const doc = docsMap.get(result.value.documentId);
    const isTechPage = result.value.documentId === TECHNOLOGY_DOC_ID;
    const marker = isTechPage ? "🎯 " : "   ";

    console.log(`${marker}${index + 1}. [${(result.score * 100).toFixed(1)}%] (${result.value.type}) ${doc?.title || "Unknown"}`);
    if (doc?.excerpt) {
      console.log(`      ${doc.excerpt.substring(0, 100)}...`);
    }
    if (isTechPage) {
      console.log(`      ⚠️  THIS IS THE TECHNOLOGY PAGE WE WANT!`);
    }
  });

  // Check if Technology page is in results at all
  const techPageResult = results.find((r: any) => r.value.documentId === TECHNOLOGY_DOC_ID);

  if (techPageResult) {
    const rank = results.indexOf(techPageResult) + 1;
    console.log(`\n✅ Technology page IS in results at position #${rank} with ${(techPageResult.score * 100).toFixed(1)}% score`);
  } else {
    console.log(`\n❌ Technology page is NOT in top 20 results`);
  }

  // Show the score gap
  const topScore = results[0].score;
  const techScore = techPageResult?.score || 0;
  console.log(`\nScore comparison:`);
  console.log(`  Top result: ${(topScore * 100).toFixed(1)}%`);
  console.log(`  Technology page: ${(techScore * 100).toFixed(1)}%`);
  console.log(`  Gap: ${((topScore - techScore) * 100).toFixed(1)}%`);
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  try {
    await analyzeDatabricksResults();
  } catch (error) {
    console.error("Error:", error);
  }
}

main();

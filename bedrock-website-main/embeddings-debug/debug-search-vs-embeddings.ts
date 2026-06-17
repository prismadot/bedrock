/**
 * Compare embeddings API raw response vs search API processing
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_PAGE_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function debugSearchVsEmbeddings() {
  const query = "databricks";

  console.log("=" .repeat(80));
  console.log(`DEBUGGING: "${query}"`);
  console.log("=".repeat(80));

  // Step 1: Get embeddings API response
  console.log("\n📍 STEP 1: RAW EMBEDDINGS API RESPONSE");
  console.log("-".repeat(80));

  const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

  const embeddingsResponse = await fetch(embeddingsUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query, maxResults: 20 }), // Get more results
  });

  const embeddingsResults = await embeddingsResponse.json();

  console.log(`Total results: ${embeddingsResults.length}`);

  // Find Technology page
  const techPageResult = embeddingsResults.find((r: any) => r.value.documentId === TECHNOLOGY_PAGE_ID);

  if (techPageResult) {
    const rank = embeddingsResults.indexOf(techPageResult) + 1;
    console.log(`\n✅ Technology page FOUND at position #${rank}`);
    console.log(`   Score: ${(techPageResult.score * 100).toFixed(1)}%`);
    console.log(`   Type: ${techPageResult.value.type}`);
    console.log(`   Document ID: ${techPageResult.value.documentId}`);
  } else {
    console.log(`\n❌ Technology page NOT in top 20 results`);
    console.log("\nTop 20 results:");
    embeddingsResults.forEach((r: any, i: number) => {
      console.log(`   ${i + 1}. ${(r.score * 100).toFixed(1)}% - ${r.value.type} - ${r.value.documentId.substring(0, 12)}...`);
    });
  }

  // Step 2: Fetch document details
  console.log("\n\n📍 STEP 2: FETCH DOCUMENT DETAILS");
  console.log("-".repeat(80));

  const docIds = embeddingsResults.map((r: any) => r.value.documentId);

  const groqQuery = `*[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      _type == "solution" => title,
      _type == "solutionCategory" => title,
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => title
    ),
    "slug": slug.current
  }`;

  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;

  const groqResponse = await fetch(groqUrl, {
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

  const groqData = await groqResponse.json();
  const documentMap = new Map(groqData.result.map((d: any) => [d._id, d]));

  console.log(`Fetched ${groqData.result.length} documents`);

  // Find Technology page in fetched docs
  const techDoc = documentMap.get(TECHNOLOGY_PAGE_ID);
  if (techDoc) {
    console.log(`\n✅ Technology page document fetched:`);
    console.log(`   Title: ${techDoc.title}`);
    console.log(`   Type: ${techDoc._type}`);
    console.log(`   Slug: ${techDoc.slug}`);
  } else if (techPageResult) {
    console.log(`\n❌ Technology page in embeddings but NOT fetched by GROQ!`);
  }

  // Step 3: Apply search route logic
  console.log("\n\n📍 STEP 3: APPLY SEARCH ROUTE LOGIC");
  console.log("-".repeat(80));

  const queryLower = query.toLowerCase();
  const isSingleTerm = query.trim().split(/\\s+/).length === 1;
  const threshold = isSingleTerm ? 0.75 : 0.70;

  console.log(`Query type: ${isSingleTerm ? "single-term" : "multi-term"}`);
  console.log(`Threshold: ${(threshold * 100)}%`);

  if (techPageResult && techDoc) {
    let score = techPageResult.score;
    const titleLower = (techDoc.title || "").toLowerCase();

    console.log(`\nTechnology page processing:`);
    console.log(`  Original score: ${(score * 100).toFixed(1)}%`);
    console.log(`  Title: "${techDoc.title}"`);
    console.log(`  Title matches query: ${titleLower.includes(queryLower)}`);

    // Apply exact/partial boost
    if (titleLower === queryLower) {
      score *= 1.25;
      console.log(`  Applied EXACT_TITLE_BOOST (1.25x): ${(score * 100).toFixed(1)}%`);
    } else if (titleLower.includes(queryLower)) {
      score *= 1.15;
      console.log(`  Applied PARTIAL_TITLE_BOOST (1.15x): ${(score * 100).toFixed(1)}%`);
    }

    // Apply overview page boost
    if (isSingleTerm && ["solutionCategory", "page", "solution"].includes(techDoc._type)) {
      score *= 1.08;
      console.log(`  Applied OVERVIEW_PAGE_BOOST (1.08x): ${(score * 100).toFixed(1)}%`);
    }

    const finalScore = Math.min(1.0, score);
    console.log(`  Final score: ${(finalScore * 100).toFixed(1)}%`);
    console.log(`  Passes threshold: ${finalScore >= threshold ? "YES ✅" : "NO ❌"}`);
  } else {
    console.log(`\nTechnology page not available for processing`);
  }

  console.log("\n" + "=".repeat(80));
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await debugSearchVsEmbeddings();
}

main();

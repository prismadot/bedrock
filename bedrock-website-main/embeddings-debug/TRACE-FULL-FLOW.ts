/**
 * COMPLETE TRACE: Follow "databricks" query through the entire system
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;

async function traceCompleteFlow() {
  const query = "databricks";

  console.log("=".repeat(80));
  console.log("COMPLETE FLOW TRACE FOR:", query);
  console.log("=".repeat(80));

  // ============================================================
  // STEP 1: Embeddings API Call
  // ============================================================
  console.log("\n📍 STEP 1: EMBEDDINGS API");
  console.log("-".repeat(80));

  const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

  const embeddingsResponse = await fetch(embeddingsUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query, maxResults: 10 }),
  });

  const embeddingsData = await embeddingsResponse.json();

  console.log("Status:", embeddingsResponse.status);
  console.log("Results count:", embeddingsData.length);

  if (embeddingsData.length === 0) {
    console.log("❌ PROBLEM: No results from embeddings API!");
    return;
  }

  console.log("✅ Top 5 results:");
  embeddingsData.slice(0, 5).forEach((r: any, i: number) => {
    console.log(`   ${i + 1}. Score: ${(r.score * 100).toFixed(1)}% | Type: ${r.value.type} | ID: ${r.value.documentId}`);
  });

  const documentIds = embeddingsData.map((r: any) => r.value.documentId);
  const scores = embeddingsData.map((r: any) => r.score);

  // ============================================================
  // STEP 2: Fetch Documents via GROQ
  // ============================================================
  console.log("\n📍 STEP 2: FETCH DOCUMENTS VIA GROQ");
  console.log("-".repeat(80));

  const groqQuery = `*[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      _type == "solution" => title,
      _type == "solutionCategory" => title,
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => title
    ),
    "slug": slug.current,
    "excerpt": select(
      _type == "page" => coalesce(metadata.description, subheading),
      _type == "solution" => description,
      _type == "solutionCategory" => "",
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => excerpt
    ),
    "metaTitle": metadata.title,
    "metaDescription": metadata.description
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
      params: { ids: documentIds },
    }),
  });

  const groqData = await groqResponse.json();

  console.log("GROQ Status:", groqResponse.status);
  console.log("Documents fetched:", groqData.result?.length || 0);

  if (!groqData.result || groqData.result.length === 0) {
    console.log("❌ PROBLEM: GROQ returned no documents!");
    console.log("GROQ Response:", JSON.stringify(groqData, null, 2));
    return;
  }

  console.log("✅ Documents fetched successfully:");
  groqData.result.slice(0, 5).forEach((doc: any) => {
    console.log(`   - ${doc._type}: ${doc.title} (${doc._id.substring(0, 8)}...)`);
  });

  // Create document map and preserve order
  const documentMap = new Map();
  groqData.result.forEach((doc: any) => documentMap.set(doc._id, doc));

  const orderedDocuments = documentIds
    .map((id: string) => documentMap.get(id))
    .filter(Boolean);

  console.log("Ordered documents count:", orderedDocuments.length);

  // ============================================================
  // STEP 3: Apply Ranking & Scores
  // ============================================================
  console.log("\n📍 STEP 3: APPLY RANKING & SCORES");
  console.log("-".repeat(80));

  const queryLower = query.toLowerCase();
  const isSingleTerm = query.trim().split(/\s+/).length === 1;
  const threshold = isSingleTerm ? 0.75 : 0.70;

  console.log("Query type:", isSingleTerm ? "single-term" : "multi-term");
  console.log("Threshold:", (threshold * 100) + "%");

  const resultsWithScores = orderedDocuments.map((doc: any, index: number) => {
    let score = scores[index] || 0;
    const titleLower = (doc.title || "").toLowerCase();
    const metaTitleLower = (doc.metaTitle || "").toLowerCase();

    // Apply boosting
    if (titleLower === queryLower || metaTitleLower === queryLower) {
      score *= 1.25; // Exact title boost
    } else if (titleLower.includes(queryLower) || metaTitleLower.includes(queryLower)) {
      score *= 1.15; // Partial title boost
    }

    return {
      ...doc,
      _score: Math.min(1.0, score),
    };
  });

  console.log("✅ Scores applied:");
  resultsWithScores.slice(0, 5).forEach((doc: any, i: number) => {
    console.log(`   ${i + 1}. Score: ${(doc._score * 100).toFixed(1)}% | ${doc._type}: ${doc.title}`);
  });

  // ============================================================
  // STEP 4: Filter by Threshold
  // ============================================================
  console.log("\n📍 STEP 4: FILTER BY THRESHOLD");
  console.log("-".repeat(80));

  const filteredResults = resultsWithScores.filter((doc: any) => doc._score >= threshold);

  console.log(`Filtering: ${resultsWithScores.length} results with threshold ${(threshold * 100)}%`);
  console.log(`After filter: ${filteredResults.length} results`);

  if (filteredResults.length === 0) {
    console.log("❌ PROBLEM: All results filtered out!");
    console.log("\nTop scores before filtering:");
    resultsWithScores.slice(0, 5).forEach((doc: any) => {
      console.log(`   ${(doc._score * 100).toFixed(1)}% - ${doc.title} (${doc._score >= threshold ? "PASS" : "FAIL"})`);
    });
    return;
  }

  console.log("✅ Filtered results:");
  filteredResults.slice(0, 5).forEach((doc: any, i: number) => {
    console.log(`   ${i + 1}. ${(doc._score * 100).toFixed(1)}% - ${doc._type}: ${doc.title}`);
  });

  // ============================================================
  // FINAL SUMMARY
  // ============================================================
  console.log("\n" + "=".repeat(80));
  console.log("FINAL SUMMARY");
  console.log("=".repeat(80));
  console.log(`Embeddings returned: ${embeddingsData.length} results`);
  console.log(`Documents fetched: ${orderedDocuments.length} documents`);
  console.log(`After filtering: ${filteredResults.length} results`);
  console.log(`Best score: ${filteredResults.length > 0 ? (filteredResults[0]._score * 100).toFixed(1) + "%" : "0%"}`);

  if (filteredResults.length === 0) {
    console.log("\n⚠️  ISSUE IDENTIFIED: Results are being filtered out by threshold!");
  } else {
    console.log("\n✅ Flow completed successfully!");
  }
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await traceCompleteFlow();
}

main();

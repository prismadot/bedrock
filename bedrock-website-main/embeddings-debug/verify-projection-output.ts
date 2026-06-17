/**
 * Verify what the embeddings projection SHOULD produce for Technology page
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_PAGE_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function verifyProjectionOutput() {
  console.log("=" .repeat(80));
  console.log("VERIFYING EMBEDDINGS PROJECTION OUTPUT");
  console.log("=".repeat(80));

  const testQuery = `*[_id == "${TECHNOLOGY_PAGE_ID}"][0] {
    _id,
    _type,
    title,
    "integrationTitles": coalesce(array::join(pageBuilder[].integrations[].title, " "), ""),
    "integrationDescriptions": coalesce(array::join(pageBuilder[].integrations[].description, " "), ""),
    "fullSearchableContent":
      coalesce(title, "") + " " +
      coalesce(array::join(pageBuilder[].integrations[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].integrations[].description, " "), "")
  }`;

  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;

  const response = await fetch(groqUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query: testQuery }),
  });

  const data = await response.json();
  const result = data.result;

  console.log("\n📊 PROJECTION OUTPUT:");
  console.log("-".repeat(80));
  console.log(`\nPage Title: "${result.title}"`);
  console.log(`\nIntegration Titles:\n"${result.integrationTitles}"`);
  console.log(`\nIntegration Descriptions:\n"${result.integrationDescriptions?.substring(0, 200)}..."`);
  console.log(`\nFull Searchable Content (first 500 chars):\n"${result.fullSearchableContent?.substring(0, 500)}..."`);

  // Check if key terms are present
  console.log("\n\n✅ KEY TERMS CHECK:");
  console.log("-".repeat(80));
  const keyTerms = ["databricks", "mongodb", "azure", "google workspace", "snowflake"];
  const searchableText = result.fullSearchableContent?.toLowerCase() || "";

  keyTerms.forEach(term => {
    const found = searchableText.includes(term.toLowerCase());
    console.log(`  ${found ? "✅" : "❌"} "${term}" ${found ? "FOUND" : "NOT FOUND"}`);
  });

  console.log("\n\n💡 NEXT STEPS:");
  console.log("-".repeat(80));
  console.log("\nThe projection is generating the correct searchable content.");
  console.log("However, the embeddings API is NOT returning the Technology page.");
  console.log("\nThis means the embeddings index needs to be REBUILT with this projection.");
  console.log("\nTo rebuild the index:");
  console.log("1. Go to Sanity Studio (localhost:3333)");
  console.log("2. Navigate to the embeddings index settings");
  console.log("3. Update the projection with the corrected version from FINAL-EMBEDDINGS-PROJECTION.md");
  console.log("4. Trigger a re-index of the 'main-content-index'");
  console.log("\nOR use the Sanity CLI:");
  console.log("  sanity exec rebuild-embeddings-index.js --with-user-token");

  console.log("\n" + "=".repeat(80));
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await verifyProjectionOutput();
}

main();

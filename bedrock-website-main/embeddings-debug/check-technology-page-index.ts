/**
 * Check what's actually indexed for the Technology solutionCategory page
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_PAGE_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function checkTechnologyPageIndex() {
  console.log("=" .repeat(80));
  console.log("CHECKING TECHNOLOGY PAGE IN EMBEDDINGS INDEX");
  console.log("=".repeat(80));

  // First, get the actual document from Sanity to see what should be indexed
  console.log("\n📄 STEP 1: Fetching Technology page from Sanity");
  console.log("-".repeat(80));

  const groqQuery = `*[_id == "${TECHNOLOGY_PAGE_ID}"][0] {
    _id,
    _type,
    title,
    slug,
    "integrations": pageBuilder[_type == "integrationShowcase"][0].integrations[] {
      title,
      description,
      logo
    }
  }`;

  const groqUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}`;

  const docResponse = await fetch(groqUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({ query: groqQuery }),
  });

  const docData = await docResponse.json();
  const techPage = docData.result;

  console.log("Technology page data:");
  console.log(`  Title: ${techPage?.title}`);
  console.log(`  Slug: ${techPage?.slug?.current}`);
  console.log(`  Integrations count: ${techPage?.integrations?.length || 0}`);

  if (techPage?.integrations && techPage.integrations.length > 0) {
    console.log("\n  Integration titles:");
    techPage.integrations.forEach((int: any, i: number) => {
      console.log(`    ${i + 1}. ${int.title}`);
    });
  }

  // Now check what the embeddings API returns for different queries
  console.log("\n\n🔍 STEP 2: Testing embeddings API with integration names");
  console.log("-".repeat(80));

  const testQueries = ["databricks", "mongodb", "azure", "google workspace"];

  for (const query of testQueries) {
    console.log(`\n  Query: "${query}"`);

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
      console.log(`    ✅ Technology page FOUND at position #${rank}`);
      console.log(`       Score: ${(techPageResult.score * 100).toFixed(1)}%`);
      console.log(`       Content type: ${techPageResult.value.type}`);
    } else {
      console.log(`    ❌ Technology page NOT in top 10`);
      console.log(`       Top result: ${(results[0]?.score * 100).toFixed(1)}% - ${results[0]?.value.type}`);
    }
  }

  // Check if the page needs re-indexing
  console.log("\n\n💡 STEP 3: Checking if re-indexing is needed");
  console.log("-".repeat(80));

  console.log("\nTo check if the embeddings index has the latest projection:");
  console.log("1. Go to Sanity Studio → Vision");
  console.log("2. Run this query:");
  console.log(`\n   *[_id == "${TECHNOLOGY_PAGE_ID}"][0] {\n     _id,\n     _type,\n     "searchableContent": coalesce(array::join(pageBuilder[].integrations[].title, " "), "")\n   }\n`);
  console.log("3. If searchableContent contains 'Databricks MongoDB Azure', the projection is correct");
  console.log("4. If the embeddings API still doesn't return good results, the index needs rebuilding");

  console.log("\n" + "=".repeat(80));
  console.log("DIAGNOSIS COMPLETE");
  console.log("=".repeat(80));
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await checkTechnologyPageIndex();
}

main();

/**
 * Direct test of Sanity Embeddings API
 * This script tests if the embeddings index is working correctly
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;

async function testEmbeddings() {
  const query = "Databricks";
  const indexName = "main-content-index";

  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/${indexName}`;

  console.log("Testing embeddings API...");
  console.log("URL:", url);
  console.log("Query:", query);
  console.log("");

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
    body: JSON.stringify({
      query,
      maxResults: 5,
    }),
  });

  console.log("Status:", response.status);
  console.log("Status Text:", response.statusText);

  const data = await response.json();

  console.log("\nResults:");
  console.log(JSON.stringify(data, null, 2));

  if (Array.isArray(data) && data.length > 0) {
    console.log("\n✅ Embeddings API is working!");
    console.log(`Found ${data.length} results`);
    data.forEach((item: any, i: number) => {
      console.log(`  ${i + 1}. Score: ${(item.score * 100).toFixed(1)}% - ID: ${item.value?.documentId}`);
    });
  } else {
    console.log("\n❌ No results found!");
    console.log("This means the embeddings index is empty or not working properly.");
  }
}

// Test if we can fetch the actual document data
async function testDocumentFetch() {
  console.log("\n\n=== Testing Document Fetch ===");

  const groqQuery = `*[_type == "solutionCategory" && slug.current == "technology"][0] {
    _id,
    _type,
    title,
    "searchableContent":
      coalesce(title, "") + " " +
      array::join(pageBuilder[].integrations[].title, " ") + " " +
      array::join(pageBuilder[].integrations[].description, " ")
  }`;

  const url = `https://${SANITY_PROJECT_ID}.api.sanity.io/v2024-01-01/data/query/${SANITY_DATASET}?query=${encodeURIComponent(groqQuery)}`;

  const response = await fetch(url, {
    headers: {
      "Authorization": `Bearer ${SANITY_TOKEN}`,
    },
  });

  const data = await response.json();

  console.log("Document data:");
  console.log(JSON.stringify(data.result, null, 2));

  if (data.result?.searchableContent) {
    const content = data.result.searchableContent;
    console.log("\n✅ Document has searchableContent!");
    console.log(`Length: ${content.length} characters`);
    console.log(`Contains "Databricks": ${content.includes("Databricks") ? "YES ✅" : "NO ❌"}`);
    console.log(`First 200 chars: ${content.substring(0, 200)}...`);
  } else {
    console.log("\n❌ Document has NO searchableContent!");
  }
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN environment variable not set!");
    process.exit(1);
  }

  try {
    await testEmbeddings();
    await testDocumentFetch();
  } catch (error) {
    console.error("Error:", error);
  }
}

main();

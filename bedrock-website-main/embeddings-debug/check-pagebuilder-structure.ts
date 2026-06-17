/**
 * Check the actual structure of the Technology page's pageBuilder field
 */

const SANITY_PROJECT_ID = "dlhsngeu";
const SANITY_DATASET = "staging";
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN;
const TECHNOLOGY_PAGE_ID = "2ea9e754-0792-4ce8-85a6-39488f5ca6f6";

async function checkPageBuilderStructure() {
  console.log("=" .repeat(80));
  console.log("CHECKING PAGEBUILDER STRUCTURE");
  console.log("=".repeat(80));

  // Query to check the actual structure
  const testQuery = `*[_id == "${TECHNOLOGY_PAGE_ID}"][0] {
    _id,
    _type,
    title,
    "hasPageBuilder": defined(pageBuilder),
    "pageBuilderLength": count(pageBuilder),
    "pageBuilderTypes": pageBuilder[]._type,
    "integrationShowcaseCount": count(pageBuilder[_type == "integrationShowcase"]),
    "integrationShowcaseData": pageBuilder[_type == "integrationShowcase"][0] {
      _type,
      "hasIntegrations": defined(integrations),
      "integrationsCount": count(integrations),
      "integrationTitles": integrations[].title
    },
    "testProjection": coalesce(array::join(pageBuilder[].integrations[].title, " "), "EMPTY")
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

  console.log("\n📊 STRUCTURE ANALYSIS:");
  console.log("-".repeat(80));
  console.log(JSON.stringify(result, null, 2));

  console.log("\n\n💡 DIAGNOSIS:");
  console.log("-".repeat(80));

  if (!result.hasPageBuilder) {
    console.log("❌ PROBLEM: Technology page has NO pageBuilder field!");
  } else if (result.pageBuilderLength === 0) {
    console.log("❌ PROBLEM: Technology page pageBuilder is EMPTY!");
  } else if (result.integrationShowcaseCount === 0) {
    console.log("❌ PROBLEM: No integrationShowcase component in pageBuilder!");
    console.log(`   PageBuilder has ${result.pageBuilderLength} items of types: ${result.pageBuilderTypes.join(", ")}`);
  } else if (!result.integrationShowcaseData.hasIntegrations) {
    console.log("❌ PROBLEM: integrationShowcase has NO integrations field!");
  } else if (result.integrationShowcaseData.integrationsCount === 0) {
    console.log("❌ PROBLEM: integrationShowcase integrations array is EMPTY!");
  } else if (result.testProjection === "EMPTY") {
    console.log("❌ PROBLEM: Projection returns 'EMPTY' - the array::join is failing!");
    console.log("   This suggests the path pageBuilder[].integrations[].title doesn't work");
  } else {
    console.log("✅ Structure looks correct!");
    console.log(`   PageBuilder has ${result.pageBuilderLength} components`);
    console.log(`   Integration showcase found with ${result.integrationShowcaseData.integrationsCount} integrations`);
    console.log(`   Test projection output: "${result.testProjection}"`);
    console.log("\n   If the projection works but embeddings API doesn't return results,");
    console.log("   then the embeddings index MUST be rebuilt!");
  }

  console.log("\n" + "=".repeat(80));
}

async function main() {
  if (!SANITY_TOKEN) {
    console.error("❌ SANITY_API_EMBEDDINGS_TOKEN not set!");
    process.exit(1);
  }

  await checkPageBuilderStructure();
}

main();

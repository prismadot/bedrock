# Embeddings Debug Tools

This folder contains diagnostic scripts and documentation for debugging and testing the Sanity embeddings search functionality.

## 📄 Documentation

### FINAL-EMBEDDINGS-PROJECTION.md
The **corrected embeddings projection** with proper `coalesce()` wrappers to prevent null concatenation failures. This is the projection that should be used in Sanity Studio for the `main-content-index`.

**Key fixes:**
- All `array::join()` calls wrapped with `coalesce(..., "")`
- Extracts integration titles/descriptions from pageBuilder components
- Handles all 27+ page builder component types
- Prevents null concatenation that was causing empty searchableContent

## 🔧 Diagnostic Scripts

### Quick Tests

#### check-pagebuilder-structure.ts
**Purpose:** Verify the Technology page structure and test if the projection works in GROQ
**Use when:** You want to confirm the projection generates correct output before rebuilding the index
```bash
npx tsx embeddings-debug/check-pagebuilder-structure.ts
```

#### test-index-has-integration-data.ts
**Purpose:** Test if the embeddings index contains integration data by searching with various queries
**Use when:** After rebuilding the index, to verify integration names are searchable
```bash
npx tsx embeddings-debug/test-index-has-integration-data.ts
```

#### debug-search-vs-embeddings.ts
**Purpose:** Compare raw embeddings API response vs search API processing
**Use when:** Debugging why results appear in embeddings but not in search results
```bash
npx tsx embeddings-debug/debug-search-vs-embeddings.ts
```

### Comprehensive Analysis

#### TRACE-FULL-FLOW.ts
**Purpose:** Complete trace of a query through the entire search pipeline
**Use when:** You need to understand the full flow from embeddings → GROQ → scoring → filtering
**Traces:**
1. Embeddings API call
2. Document fetching via GROQ
3. Score boosting logic
4. Threshold filtering
```bash
npx tsx embeddings-debug/TRACE-FULL-FLOW.ts
```

#### test-search-api-vs-embeddings.ts
**Purpose:** Side-by-side comparison of embeddings API vs search API for the same query
**Use when:** Debugging discrepancies between what embeddings returns and what search displays
```bash
npx tsx embeddings-debug/test-search-api-vs-embeddings.ts
```

### Targeted Tests

#### check-technology-page-index.ts
**Purpose:** Check if the Technology solutionCategory page appears in embeddings results
**Use when:** Specifically testing if integration name searches return the Technology page
**Tests:** databricks, mongodb, azure, google workspace
```bash
npx tsx embeddings-debug/check-technology-page-index.ts
```

#### analyze-databricks-results.ts
**Purpose:** Detailed analysis of what documents are returned for "Databricks" query
**Use when:** Understanding why specific content ranks higher/lower
```bash
npx tsx embeddings-debug/analyze-databricks-results.ts
```

#### test-current-search-behavior.ts
**Purpose:** Test search behavior for different query types (single-word vs multi-word)
**Use when:** Comparing how single-term queries perform vs multi-term queries
```bash
npx tsx embeddings-debug/test-current-search-behavior.ts
```

## 🚀 Typical Workflow

### After Updating the Embeddings Projection:

1. **Verify projection works:**
   ```bash
   npx tsx embeddings-debug/check-pagebuilder-structure.ts
   ```
   Expected: Should show integration titles extracted correctly

2. **Rebuild the embeddings index in Sanity Studio**
   - Update the projection with content from `FINAL-EMBEDDINGS-PROJECTION.md`
   - Trigger full rebuild of `main-content-index`
   - Wait for 100% completion (may take several minutes to hours)

3. **Verify index has integration data:**
   ```bash
   npx tsx embeddings-debug/test-index-has-integration-data.ts
   ```
   Expected: Technology page should appear for integration name searches

4. **Test search API integration:**
   ```bash
   npx tsx embeddings-debug/debug-search-vs-embeddings.ts
   ```
   Expected: Technology page should pass threshold and appear in search results

### When Debugging Issues:

1. **Start with the full trace:**
   ```bash
   npx tsx embeddings-debug/TRACE-FULL-FLOW.ts
   ```
   This shows where in the pipeline things are breaking

2. **Check embeddings vs search API:**
   ```bash
   npx tsx embeddings-debug/test-search-api-vs-embeddings.ts
   ```
   Identifies if the issue is in embeddings or search route processing

3. **Analyze specific content:**
   ```bash
   npx tsx embeddings-debug/analyze-databricks-results.ts
   ```
   Understand why certain documents rank higher

## ✅ Expected Behavior (After Index Rebuild)

When searching for "databricks", "mongodb", "azure", etc.:

1. **Embeddings API** should return Technology page with ~75-85% score
2. **Search route** should apply 8% overview page boost
3. **Final score** should be ~80-90% (well above 75% threshold)
4. **Result** Technology page appears in search results

## 🔑 Key Environment Variables

All scripts require:
```bash
SANITY_API_EMBEDDINGS_TOKEN="your-token-here"
```

This is automatically loaded from your environment when running the scripts.

## 📊 Known Document IDs

- **Technology solutionCategory page:** `2ea9e754-0792-4ce8-85a6-39488f5ca6f6`
- **Snowflake page:** `b198162d-2c21-40d9-96c3-02b58625db03`

## 🐛 Common Issues

### Issue: Embeddings index doesn't have integration data
**Symptom:** `test-index-has-integration-data.ts` shows Technology page NOT found
**Solution:** Rebuild the index with the corrected projection from `FINAL-EMBEDDINGS-PROJECTION.md`

### Issue: Results filtered out by threshold
**Symptom:** Embeddings returns results but search API returns 0 results
**Solution:** Check search route threshold logic and boost calculations in `route.ts`

### Issue: Null concatenation in projection
**Symptom:** searchableContent is `null` or empty
**Solution:** Ensure all `array::join()` calls are wrapped with `coalesce(..., "")`

## 📝 Changes Made to Search Route

### Removed:
- ❌ SINGLE_TERM_PENALTY (was applying 70% reduction to single-term queries)

### Added:
- ✅ OVERVIEW_PAGE_BOOST (8% boost for solutionCategory/page/solution types)

### Modified:
- 📊 Single-term threshold: 85% → 75%
- 📊 Fixed solutionCategory excerpt field (was trying to fetch non-existent `description`)

### Kept:
- ✅ EXACT_TITLE_BOOST (25%)
- ✅ PARTIAL_TITLE_BOOST (15%)
- ✅ Multi-term threshold (70%)

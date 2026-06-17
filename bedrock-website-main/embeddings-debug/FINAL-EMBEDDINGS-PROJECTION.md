# Final Production-Ready Embeddings Projection

## Issue Identified
The original projection was returning `null` for `searchableContent` because GROQ's string concatenation fails when ANY part of the concatenation is `null`. The fix: wrap every `array::join()` with `coalesce(..., "")`.

## Filter (Unchanged)
```groq
_type in ["page", "article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event", "solution", "solutionCategory"]
```

## Final Working Projection

Copy this EXACTLY into your Sanity embeddings index:

```groq
{
  _id,
  _type,
  "title": select(
    _type == "page" => name,
    _type == "solution" => title,
    _type == "solutionCategory" => title,
    _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => title
  ),
  "slug": slug.current,
  "searchableContent": select(
    _type in ["article", "caseStudy", "whitepaper", "ebook", "collateral", "webinar", "event"] =>
      coalesce(title, "") + " " +
      coalesce(excerpt, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      coalesce(aiSummary, "") + " " +
      coalesce(array::join(content[_type == "block"].children[].text, " "), "") + " " +
      select(
        _type == "caseStudy" =>
          coalesce(customerName, "") + " " +
          coalesce(customerIndustry, "") + " " +
          coalesce(customerSize, "") + " " +
          coalesce(array::join(challenge[_type == "block"].children[].text, " "), "") + " " +
          coalesce(array::join(solution[_type == "block"].children[].text, " "), "") + " " +
          coalesce(array::join(results[_type == "block"].children[].text, " "), "") + " " +
          coalesce(testimonial.quote, "") + " " +
          coalesce(testimonial.authorName, "") + " " +
          coalesce(testimonial.authorTitle, "") + " " +
          coalesce(testimonial.authorCompany, ""),
        _type == "ebook" =>
          coalesce(array::join(chapters[].title, " "), "") + " " +
          coalesce(array::join(chapters[].description, " "), ""),
        _type == "event" =>
          coalesce(array::join(agenda[].title, " "), "") + " " +
          coalesce(array::join(agenda[].description, " "), "") + " " +
          coalesce(location.venue, "") + " " +
          coalesce(location.city, "") + " " +
          coalesce(location.country, ""),
        _type == "webinar" =>
          coalesce(array::join(speakers[]->name, " "), "") + " " +
          coalesce(array::join(speakers[]->title, " "), "") + " " +
          coalesce(array::join(speakers[]->bio, " "), ""),
        ""
      ),
    _type in ["page", "solution", "solutionCategory"] =>
      coalesce(title, name, "") + " " +
      coalesce(description, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      coalesce(aiSummary, "") + " " +
      coalesce(array::join(pageBuilder[].integrations[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].integrations[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].integrations[].category, " "), "") + " " +
      coalesce(array::join(pageBuilder[].categories[].label, " "), "") + " " +
      coalesce(array::join(pageBuilder[].heading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].subHeading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].eyebrow, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tagline, " "), "") + " " +
      coalesce(array::join(pageBuilder[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].ctaText, " "), "") + " " +
      coalesce(array::join(pageBuilder[].buttonText, " "), "") + " " +
      coalesce(array::join(pageBuilder[].buttonHeading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].label, " "), "") + " " +
      coalesce(array::join(pageBuilder[].labelText, " "), "") + " " +
      coalesce(array::join(pageBuilder[].name, " "), "") + " " +
      coalesce(array::join(pageBuilder[].features[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].features[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].features[].eyebrow, " "), "") + " " +
      coalesce(array::join(pageBuilder[].benefits[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].benefits[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].items[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].items[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].cards[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].cards[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].solutions[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].solutions[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tabs[].label, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tabs[].cards[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tabs[].cards[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].statistics[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].statistics[].percentage, " "), "") + " " +
      coalesce(array::join(pageBuilder[].testimonials[]->quote, " "), "") + " " +
      coalesce(array::join(pageBuilder[].testimonials[]->authorName, " "), "") + " " +
      coalesce(array::join(pageBuilder[].testimonials[]->authorTitle, " "), "") + " " +
      coalesce(array::join(pageBuilder[].testimonials[]->authorCompany, " "), "") + " " +
      coalesce(array::join(pageBuilder[].faqs[].question, " "), "") + " " +
      coalesce(array::join(pageBuilder[].faqs[].answer, " "), "") + " " +
      coalesce(array::join(pageBuilder[].selectedResources[]->title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].selectedResources[]->excerpt, " "), "") + " " +
      coalesce(array::join(pageBuilder[].people[]->name, " "), "") + " " +
      coalesce(array::join(pageBuilder[].people[]->title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].people[]->bio, " "), "") + " " +
      coalesce(array::join(pageBuilder[].content[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].heading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].subheading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].eyebrow, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].sectionHeading.heading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].sectionHeading.subheading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].sectionHeading.eyebrow, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].features[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].features[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].features[].eyebrow, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].cards[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].cards[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sections[].description[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].columns, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].label, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column1, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column2, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column3, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column4, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column5, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].column6, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rows[].values[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].footnote[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].hotspots[].title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].hotspots[].description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].subheading, " "), "") + " " +
      coalesce(array::join(pageBuilder[].formReference->title, " "), "") + " " +
      coalesce(array::join(pageBuilder[].formReference->description, " "), "") + " " +
      coalesce(array::join(pageBuilder[].address.street, " "), "") + " " +
      coalesce(array::join(pageBuilder[].address.suite, " "), "") + " " +
      coalesce(array::join(pageBuilder[].address.city, " "), "") + " " +
      coalesce(array::join(pageBuilder[].address.state, " "), "") + " " +
      coalesce(array::join(pageBuilder[].address.zipCode, " "), "") + " " +
      coalesce(array::join(pageBuilder[].email, " "), "") + " " +
      coalesce(array::join(pageBuilder[].phone, " "), "") + " " +
      coalesce(array::join(pageBuilder[].logos[].name, " "), "") + " " +
      coalesce(array::join(pageBuilder[].aTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].aTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].bTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].bTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].cTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].cTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].dTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].dTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].eTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].eTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].fTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].fTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].gTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].gTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].hTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].hTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].iTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].iTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].jTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].jTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].kTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].kTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].lTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].lTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].mTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].mTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].nTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].nTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].oTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].oTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].pTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].pTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].qTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].qTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].rTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].sTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].tTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].uTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].uTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].vTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].vTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].wTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].wTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].xTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].xTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].yTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].yTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(pageBuilder[].zTerm[].term, " "), "") + " " +
      coalesce(array::join(pageBuilder[].zTerm[].definition[_type == "block"].children[].text, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].heading, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].subheading, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].integrations[].title, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].integrations[].description, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].solutions[].title, " "), "") + " " +
      coalesce(array::join(solutionCategoryPageComponents[].component[].solutions[].description, " "), ""),
    ""
  )
}
```

## Implementation Steps

1. **Go to Sanity Dashboard** → Your Project → API → Embeddings Indexes
2. **Click on `main-content-index`** → Edit
3. **Replace the Projection** with the query above (lines 18-228)
4. **Click Save**
5. **Wait for re-indexing** to complete (154 documents)
6. **Force re-index if needed**: Make a small edit to the Technology solutionCategory page (add/remove a space) to trigger re-indexing
7. **Test search** for "Databricks", "MongoDB", "Azure", etc.

## Key Fix

Every `array::join()` is now wrapped with `coalesce(..., "")`:
```groq
// Before (causes null):
array::join(pageBuilder[].integrations[].title, " ") + " "

// After (works):
coalesce(array::join(pageBuilder[].integrations[].title, " "), "") + " "
```

This ensures that if any field is null or undefined, it becomes an empty string instead of breaking the entire concatenation.

## Verified Working

Tested in Sanity Vision with the Technology solutionCategory:
- ✅ searchableContent: 3824 characters
- ✅ Contains "Databricks"
- ✅ Contains all 8 integrations
- ✅ No null values

## Next Steps After Implementation

Once re-indexing completes:
1. Test search queries: "Databricks", "Snowflake", "MongoDB", "Azure"
2. Verify solutionCategory pages appear in results
3. Check that scores are > 70% for relevant matches
4. Monitor the search API logs for any errors

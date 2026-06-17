# Optimized Sanity Embeddings Index Projection

## Overview
This projection is optimized for semantic search by flattening all content into a single `searchableContent` field. This ensures the embeddings API can properly index all text content from pages with complex page builder structures.

## Filter (Unchanged)
```groq
_type in ["page", "article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event", "solution", "solutionCategory"]
```

## Projection (Optimized)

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

    // RESOURCE TYPES: Articles, Case Studies, Whitepapers, etc.
    _type in ["article", "caseStudy", "whitepaper", "ebook", "collateral", "webinar", "event"] =>
      coalesce(title, "") + " " +
      coalesce(excerpt, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      coalesce(aiSummary, "") + " " +
      array::join(content[_type == "block"].children[].text, " ") + " " +
      select(
        _type == "caseStudy" =>
          coalesce(customerName, "") + " " +
          coalesce(customerIndustry, "") + " " +
          coalesce(customerSize, "") + " " +
          array::join(challenge[_type == "block"].children[].text, " ") + " " +
          array::join(solution[_type == "block"].children[].text, " ") + " " +
          array::join(results[_type == "block"].children[].text, " ") + " " +
          coalesce(testimonial.quote, "") + " " +
          coalesce(testimonial.authorName, "") + " " +
          coalesce(testimonial.authorTitle, "") + " " +
          coalesce(testimonial.authorCompany, ""),
        _type == "ebook" =>
          array::join(chapters[].title, " ") + " " +
          array::join(chapters[].description, " "),
        _type == "event" =>
          array::join(agenda[].title, " ") + " " +
          array::join(agenda[].description, " ") + " " +
          coalesce(location.venue, "") + " " +
          coalesce(location.city, "") + " " +
          coalesce(location.country, ""),
        _type == "webinar" =>
          array::join(speakers[]->name, " ") + " " +
          array::join(speakers[]->title, " ") + " " +
          array::join(speakers[]->bio, " "),
        ""
      ),

    // PAGE TYPES: Pages, Solutions, Solution Categories with Page Builder
    _type in ["page", "solution", "solutionCategory"] =>
      coalesce(title, name, "") + " " +
      coalesce(description, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      coalesce(aiSummary, "") + " " +

      // HERO COMPONENTS
      array::join(pageBuilder[].heading, " ") + " " +
      array::join(pageBuilder[].subHeading, " ") + " " +
      array::join(pageBuilder[].description, " ") + " " +
      array::join(pageBuilder[].eyebrow, " ") + " " +
      array::join(pageBuilder[].tagline, " ") + " " +

      // CTA & BUTTON TEXT
      array::join(pageBuilder[].ctaText, " ") + " " +
      array::join(pageBuilder[].buttonText, " ") + " " +
      array::join(pageBuilder[].buttonHeading, " ") + " " +
      array::join(pageBuilder[].text, " ") + " " +

      // LABELS & GENERAL TEXT
      array::join(pageBuilder[].label, " ") + " " +
      array::join(pageBuilder[].labelText, " ") + " " +
      array::join(pageBuilder[].name, " ") + " " +

      // INTEGRATIONS (KEY FOR YOUR DATABRICKS ISSUE!)
      array::join(pageBuilder[].integrations[].title, " ") + " " +
      array::join(pageBuilder[].integrations[].description, " ") + " " +
      array::join(pageBuilder[].integrations[].category, " ") + " " +
      array::join(pageBuilder[].categories[].label, " ") + " " +

      // FEATURES & BENEFITS
      array::join(pageBuilder[].features[].title, " ") + " " +
      array::join(pageBuilder[].features[].description, " ") + " " +
      array::join(pageBuilder[].features[].eyebrow, " ") + " " +
      array::join(pageBuilder[].benefits[].title, " ") + " " +
      array::join(pageBuilder[].benefits[].description, " ") + " " +

      // ITEMS & CARDS (Icon Grid, Benefits, etc.)
      array::join(pageBuilder[].items[].title, " ") + " " +
      array::join(pageBuilder[].items[].description, " ") + " " +
      array::join(pageBuilder[].cards[].title, " ") + " " +
      array::join(pageBuilder[].cards[].description, " ") + " " +

      // SOLUTIONS GRID
      array::join(pageBuilder[].solutions[].title, " ") + " " +
      array::join(pageBuilder[].solutions[].description, " ") + " " +

      // DATA JOURNEY & TABS
      array::join(pageBuilder[].tabs[].label, " ") + " " +
      array::join(pageBuilder[].tabs[].cards[].title, " ") + " " +
      array::join(pageBuilder[].tabs[].cards[].description, " ") + " " +

      // STATISTICS & PERCENTAGES
      array::join(pageBuilder[].statistics[].description, " ") + " " +
      array::join(pageBuilder[].statistics[].percentage, " ") + " " +

      // TESTIMONIALS
      array::join(pageBuilder[].testimonials[]->quote, " ") + " " +
      array::join(pageBuilder[].testimonials[]->authorName, " ") + " " +
      array::join(pageBuilder[].testimonials[]->authorTitle, " ") + " " +
      array::join(pageBuilder[].testimonials[]->authorCompany, " ") + " " +

      // FAQ
      array::join(pageBuilder[].faqs[].question, " ") + " " +
      array::join(pageBuilder[].faqs[].answer, " ") + " " +

      // RESOURCES
      array::join(pageBuilder[].selectedResources[]->title, " ") + " " +
      array::join(pageBuilder[].selectedResources[]->excerpt, " ") + " " +

      // PEOPLE/TEAM
      array::join(pageBuilder[].people[]->name, " ") + " " +
      array::join(pageBuilder[].people[]->title, " ") + " " +
      array::join(pageBuilder[].people[]->bio, " ") + " " +

      // BLOCK CONTENT (Rich Text)
      array::join(pageBuilder[].content[_type == "block"].children[].text, " ") + " " +

      // NESTED SECTIONS (Platform Features, Contextualization, etc.)
      array::join(pageBuilder[].sections[].heading, " ") + " " +
      array::join(pageBuilder[].sections[].subheading, " ") + " " +
      array::join(pageBuilder[].sections[].eyebrow, " ") + " " +
      array::join(pageBuilder[].sections[].sectionHeading.heading, " ") + " " +
      array::join(pageBuilder[].sections[].sectionHeading.subheading, " ") + " " +
      array::join(pageBuilder[].sections[].sectionHeading.eyebrow, " ") + " " +
      array::join(pageBuilder[].sections[].features[].title, " ") + " " +
      array::join(pageBuilder[].sections[].features[].description, " ") + " " +
      array::join(pageBuilder[].sections[].features[].eyebrow, " ") + " " +
      array::join(pageBuilder[].sections[].cards[].title, " ") + " " +
      array::join(pageBuilder[].sections[].cards[].description, " ") + " " +
      array::join(pageBuilder[].sections[].description[_type == "block"].children[].text, " ") + " " +

      // COMPARISON TABLE
      array::join(pageBuilder[].columns, " ") + " " +
      array::join(pageBuilder[].rows[].label, " ") + " " +
      array::join(pageBuilder[].rows[].column1, " ") + " " +
      array::join(pageBuilder[].rows[].column2, " ") + " " +
      array::join(pageBuilder[].rows[].column3, " ") + " " +
      array::join(pageBuilder[].rows[].column4, " ") + " " +
      array::join(pageBuilder[].rows[].column5, " ") + " " +
      array::join(pageBuilder[].rows[].column6, " ") + " " +
      array::join(pageBuilder[].rows[].values[].text, " ") + " " +
      array::join(pageBuilder[].footnote[_type == "block"].children[].text, " ") + " " +

      // TABLE CTA
      array::join(pageBuilder[].rows[].label, " ") + " " +

      // GRAPHIC SECTION (Hotspots)
      array::join(pageBuilder[].hotspots[].title, " ") + " " +
      array::join(pageBuilder[].hotspots[].description, " ") + " " +

      // SECTION HEADING COMPONENT
      array::join(pageBuilder[].subheading, " ") + " " +

      // FORM COMPONENT
      array::join(pageBuilder[].formReference->title, " ") + " " +
      array::join(pageBuilder[].formReference->description, " ") + " " +

      // CONTACT INFO
      array::join(pageBuilder[].address.street, " ") + " " +
      array::join(pageBuilder[].address.suite, " ") + " " +
      array::join(pageBuilder[].address.city, " ") + " " +
      array::join(pageBuilder[].address.state, " ") + " " +
      array::join(pageBuilder[].address.zipCode, " ") + " " +
      array::join(pageBuilder[].email, " ") + " " +
      array::join(pageBuilder[].phone, " ") + " " +

      // LOGO CAROUSEL
      array::join(pageBuilder[].logos[].name, " ") + " " +

      // GLOSSARY (All terms A-Z)
      array::join(pageBuilder[].aTerm[].term, " ") + " " +
      array::join(pageBuilder[].aTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].bTerm[].term, " ") + " " +
      array::join(pageBuilder[].bTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].cTerm[].term, " ") + " " +
      array::join(pageBuilder[].cTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].dTerm[].term, " ") + " " +
      array::join(pageBuilder[].dTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].eTerm[].term, " ") + " " +
      array::join(pageBuilder[].eTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].fTerm[].term, " ") + " " +
      array::join(pageBuilder[].fTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].gTerm[].term, " ") + " " +
      array::join(pageBuilder[].gTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].hTerm[].term, " ") + " " +
      array::join(pageBuilder[].hTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].iTerm[].term, " ") + " " +
      array::join(pageBuilder[].iTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].jTerm[].term, " ") + " " +
      array::join(pageBuilder[].jTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].kTerm[].term, " ") + " " +
      array::join(pageBuilder[].kTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].lTerm[].term, " ") + " " +
      array::join(pageBuilder[].lTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].mTerm[].term, " ") + " " +
      array::join(pageBuilder[].mTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].nTerm[].term, " ") + " " +
      array::join(pageBuilder[].nTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].oTerm[].term, " ") + " " +
      array::join(pageBuilder[].oTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].pTerm[].term, " ") + " " +
      array::join(pageBuilder[].pTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].qTerm[].term, " ") + " " +
      array::join(pageBuilder[].qTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].rTerm[].term, " ") + " " +
      array::join(pageBuilder[].rTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].sTerm[].term, " ") + " " +
      array::join(pageBuilder[].sTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].tTerm[].term, " ") + " " +
      array::join(pageBuilder[].tTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].uTerm[].term, " ") + " " +
      array::join(pageBuilder[].uTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].vTerm[].term, " ") + " " +
      array::join(pageBuilder[].vTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].wTerm[].term, " ") + " " +
      array::join(pageBuilder[].wTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].xTerm[].term, " ") + " " +
      array::join(pageBuilder[].xTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].yTerm[].term, " ") + " " +
      array::join(pageBuilder[].yTerm[].definition[_type == "block"].children[].text, " ") + " " +
      array::join(pageBuilder[].zTerm[].term, " ") + " " +
      array::join(pageBuilder[].zTerm[].definition[_type == "block"].children[].text, " ") + " " +

      // SOLUTION CATEGORY SPECIFIC: solutionCategoryPageComponents
      array::join(solutionCategoryPageComponents[].component[].heading, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].subheading, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].integrations[].title, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].integrations[].description, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].solutions[].title, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].solutions[].description, " "),

    ""
  )
}
```

## Key Improvements

1. **Single Flat Field**: All content is concatenated into `searchableContent` string
2. **Integration Content**: Specifically extracts `integrations[].title` and `integrations[].description` (fixes your Databricks issue)
3. **All Page Builder Components**: Covers all 27+ components including:
   - Hero variants (heroBanner, heroSplit, heroMedia)
   - Platform Features
   - Data Journey
   - Integration Showcase ✅
   - Testimonials
   - FAQ
   - Comparison Tables
   - Glossary
   - And more...
4. **Resource Types**: Comprehensive coverage of articles, case studies, whitepapers, etc.
5. **Nested Structures**: Handles sections, tabs, cards, etc.

## Implementation Steps

1. **Go to Sanity Dashboard** → Your Project → API → Embeddings Indexes
2. **Click on `main-content-index`** → Edit
3. **Replace the Projection** with the query above
4. **Click Save**
5. **Wait for re-indexing** (monitor progress in the dashboard)
6. **Test search** for "Databricks" - should now return the Technology solution category page

## Testing

After re-indexing completes, test these queries:
- "Databricks" - Should return the Technology category page
- "Snowflake" - Should return the Technology category page
- "Google Workspace" - Should return the Technology category page
- Any integration name from your showcase

## Maintenance

When adding new page builder components:
1. Add the relevant field extractions to the `searchableContent` field
2. Use `array::join()` for arrays
3. Use `coalesce()` for optional fields
4. Trigger a re-index in Sanity dashboard

## Notes

- The `searchableContent` field combines all text with spaces
- Empty arrays/null values are handled gracefully with `coalesce()`
- The projection maintains separate handling for resources vs pages for optimal content extraction
- All text is flattened - no nested objects in the output

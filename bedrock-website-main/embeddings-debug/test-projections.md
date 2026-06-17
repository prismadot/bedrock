# Sanity Embeddings Projection Tests

## Test 1: Simple Spread Operator `{...}`

### Filter
```groq
_type in ["page", "article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event", "solution", "solutionCategory"]
```

### Projection
```groq
{...}
```

**Pros:**
- Simplest approach
- Automatically includes all fields
- No maintenance needed when schema changes

**Cons:**
- May include non-searchable data (image objects, references, etc.)
- Less control over what gets embedded
- Potentially more tokens used

---

## Test 2: Optimized Flattened Text Projection

### Filter (same as above)
```groq
_type in ["page", "article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event", "solution", "solutionCategory"]
```

### Projection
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
  "searchableText": select(
    // For resources with standard content field
    _type in ["article", "caseStudy", "whitepaper", "ebook", "collateral", "webinar", "event"] =>
      title + " " +
      coalesce(excerpt, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      array::join(content[_type == "block"].children[].text, " ") + " " +
      select(
        _type == "caseStudy" =>
          coalesce(customerName, "") + " " +
          array::join(challenge[_type == "block"].children[].text, " ") + " " +
          array::join(solution[_type == "block"].children[].text, " ") + " " +
          array::join(results[_type == "block"].children[].text, " ") + " " +
          coalesce(testimonial.quote, ""),
        _type == "ebook" =>
          array::join(chapters[].title, " ") + " " +
          array::join(chapters[].description, " "),
        _type == "event" =>
          array::join(agenda[].title, " ") + " " +
          array::join(agenda[].description, " ") + " " +
          coalesce(location.venue, "") + " " +
          coalesce(location.city, "") + " " +
          coalesce(location.country, ""),
        ""
      ),

    // For pages, solutions, and solutionCategories with pageBuilder
    _type in ["page", "solution", "solutionCategory"] =>
      coalesce(title, name, "") + " " +
      coalesce(description, "") + " " +
      coalesce(metadata.title, "") + " " +
      coalesce(metadata.description, "") + " " +
      coalesce(aiSummary, "") + " " +
      // Extract text from ALL pageBuilder/solutionCategoryPageComponents
      array::join(pageBuilder[].heading, " ") + " " +
      array::join(pageBuilder[].subHeading, " ") + " " +
      array::join(pageBuilder[].description, " ") + " " +
      array::join(pageBuilder[].eyebrow, " ") + " " +
      array::join(pageBuilder[].text, " ") + " " +
      array::join(pageBuilder[].tagline, " ") + " " +
      array::join(pageBuilder[].label, " ") + " " +
      array::join(pageBuilder[].labelText, " ") + " " +
      array::join(pageBuilder[].buttonHeading, " ") + " " +
      array::join(pageBuilder[].buttonText, " ") + " " +
      array::join(pageBuilder[].ctaText, " ") + " " +
      array::join(pageBuilder[].name, " ") + " " +
      // Features, benefits, items, cards
      array::join(pageBuilder[].features[].title, " ") + " " +
      array::join(pageBuilder[].features[].description, " ") + " " +
      array::join(pageBuilder[].features[].eyebrow, " ") + " " +
      array::join(pageBuilder[].benefits[].title, " ") + " " +
      array::join(pageBuilder[].benefits[].description, " ") + " " +
      array::join(pageBuilder[].items[].title, " ") + " " +
      array::join(pageBuilder[].items[].description, " ") + " " +
      array::join(pageBuilder[].cards[].title, " ") + " " +
      array::join(pageBuilder[].cards[].description, " ") + " " +
      // Integrations (THIS IS KEY FOR YOUR DATABRICKS ISSUE)
      array::join(pageBuilder[].integrations[].title, " ") + " " +
      array::join(pageBuilder[].integrations[].description, " ") + " " +
      array::join(pageBuilder[].categories[].label, " ") + " " +
      // Solutions, tabs, statistics
      array::join(pageBuilder[].solutions[].title, " ") + " " +
      array::join(pageBuilder[].solutions[].description, " ") + " " +
      array::join(pageBuilder[].tabs[].label, " ") + " " +
      array::join(pageBuilder[].statistics[].description, " ") + " " +
      // Testimonials
      array::join(pageBuilder[].testimonials[]->quote, " ") + " " +
      array::join(pageBuilder[].testimonials[]->authorName, " ") + " " +
      array::join(pageBuilder[].testimonials[]->authorCompany, " ") + " " +
      // FAQ
      array::join(pageBuilder[].faqs[].question, " ") + " " +
      array::join(pageBuilder[].faqs[].answer, " ") + " " +
      // Resources
      array::join(pageBuilder[].selectedResources[]->title, " ") + " " +
      array::join(pageBuilder[].selectedResources[]->excerpt, " ") + " " +
      // People
      array::join(pageBuilder[].people[]->name, " ") + " " +
      array::join(pageBuilder[].people[]->bio, " ") + " " +
      // Block content arrays
      array::join(pageBuilder[].content[_type == "block"].children[].text, " ") + " " +
      // Sections (for nested structures)
      array::join(pageBuilder[].sections[].heading, " ") + " " +
      array::join(pageBuilder[].sections[].features[].title, " ") + " " +
      array::join(pageBuilder[].sections[].features[].description, " ") + " " +
      array::join(pageBuilder[].sections[].cards[].title, " ") + " " +
      array::join(pageBuilder[].sections[].cards[].description, " ") + " " +
      // SolutionCategory specific: solutionCategoryPageComponents
      array::join(solutionCategoryPageComponents[].component[].heading, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].integrations[].title, " ") + " " +
      array::join(solutionCategoryPageComponents[].component[].integrations[].description, " "),

    ""
  )
}
```

**Pros:**
- Flat structure optimized for embeddings
- Includes all searchable text in one field
- Specifically extracts integrations titles and descriptions
- Filters out non-text fields (images, complex objects)

**Cons:**
- More complex to maintain
- Need to update when adding new text fields to schema
- Longer query

---

## Testing in Sanity Vision

### Test Query for solutionCategory "Technology"
```groq
*[_type == "solutionCategory" && slug.current == "technology"][0] {
  _id,
  _type,
  title,
  "integrations": pageBuilder[_type == "integrationShowcase"][0].integrations[].title,
  "integrationDescriptions": pageBuilder[_type == "integrationShowcase"][0].integrations[].description,
  "searchableText":
    title + " " +
    array::join(pageBuilder[].integrations[].title, " ") + " " +
    array::join(pageBuilder[].integrations[].description, " ")
}
```

This will show you:
1. All integration titles (should include "Databricks")
2. All integration descriptions
3. The flattened searchable text

---

## Recommendation

**Start with Test 1** (`{...}`) since:
- It's the simplest
- Sanity's embeddings API might handle the flattening
- Easy to implement and test

**If Test 1 doesn't work well, use Test 2** which:
- Gives you precise control
- Guarantees flat text structure
- Optimized specifically for semantic search

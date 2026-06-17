# AI Assistant Migration Scripts

This directory contains migration scripts for updating the AI Assistant system to use dynamic response types.

## Migration Order

Run these migrations in the following order:

### 1. Create Response Types
```bash
sanity exec migrations/populate-response-types.js --with-user-token
```
Creates the default response types that replace hard-coded summary types:
- general
- technical
- product
- comparison
- security
- dataGovernance
- troubleshooting

### 2. Update Summary Triggers
```bash
sanity exec migrations/update-triggers-response-types.js --with-user-token
```
Updates existing summary triggers to reference the new response types.

### 3. Update Summary Templates
```bash
sanity exec migrations/update-templates-response-types.js --with-user-token
```
Updates existing summary templates to:
- Reference response types
- Add conditional sections
- Support enhanced placeholders

## What These Migrations Do

### populate-response-types.js
- Creates 7 default response types
- Each type includes:
  - Multiple weighted patterns
  - Negative patterns (for exclusions)
  - Default templates
  - Analytics configuration
  - Confidence thresholds

### update-triggers-response-types.js
- Finds all existing summary triggers
- Maps legacy `summaryType` to new `responseType`
- Uses pattern matching for unmapped types
- Preserves existing functionality

### update-templates-response-types.js
- Updates all summary templates
- Maps to appropriate response types
- Adds example conditional sections
- Enhances templates with new features

## Post-Migration Steps

1. **Verify in Sanity Studio**
   - Check AI Response Types section
   - Review updated triggers
   - Test template conditional sections

2. **Test the System**
   ```bash
   # In frontend directory
   npm run dev
   ```
   Test queries like:
   - "What is data governance?"
   - "How to implement security?"
   - "Compare option A vs B"

3. **Customize Response Types**
   - Adjust patterns and weights
   - Add domain-specific types
   - Fine-tune confidence thresholds

4. **Enhance Templates**
   - Use new placeholders: {{intent}}, {{timestamp}}, {{resultTypes}}
   - Add more conditional sections
   - Create localized versions

## Rollback

The migrations preserve legacy fields:
- `summaryType` in triggers and templates (hidden)
- API checks both new and legacy fields
- Can revert code while keeping schema changes

## Advanced Features

After migration, you can:

### Add Custom Response Types
```javascript
{
  key: "faq",
  label: "Frequently Asked Questions",
  patterns: [
    { pattern: "faq|frequently asked", weight: 0.95 }
  ],
  priority: 80
}
```

### Complex Pattern Matching
```javascript
additionalPatterns: [
  { pattern: "enterprise", operator: "AND", weight: 0.8 },
  { pattern: "personal", operator: "NOT", weight: 0.9 }
]
```

### Template Inheritance
Create base templates and variations that inherit and override specific fields.

### Context-Aware Triggers
Configure triggers to consider:
- User intent
- Previous queries
- Required intents

## Troubleshooting

### "Response type not found" errors
- Ensure populate-response-types.js ran successfully
- Check response types are published in Sanity

### Templates not updating
- Verify template has a summaryType field
- Check for API token permissions

### Pattern matching issues
- Test patterns in Sanity Studio
- Adjust weights for better accuracy
- Add negative patterns to exclude false matches

## Related Documentation
- [AI Assistant Architecture](../../docs/AI_ASSISTANT_ARCHITECTURE.md)
- [Dynamic Types Guide](../../docs/AI_ASSISTANT_DYNAMIC_TYPES.md)
- [Migration Guide](../../docs/AI_ASSISTANT_MIGRATION_GUIDE.md)
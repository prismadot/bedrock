# CTA System Migration Guide

## Overview

This document outlines the comprehensive migration from component-specific CTA implementations to a unified, reusable CTA system across the entire Bedrock platform. The goal is to eliminate duplication, leverage existing infrastructure, and create a consistent CTA experience.

## Architecture Philosophy

### Before Migration

- Each component had its own CTA implementation
- Inline schema definitions with duplicated fields
- Inconsistent link resolution patterns
- String-based CTA properties (e.g., `demoLink`, `ctaText`, `ctaLink`)

### After Migration

- Unified reusable CTA object schema (`studio/src/schemaTypes/objects/cta.ts`)
- Consistent use of existing `linkResolver` utility
- Proper GROQ query patterns with `${linkReference}` fragment
- Type-safe CTA utilities (`frontend/app/lib/cta-utils.ts`)

## Core Components of the System

### 1. Reusable CTA Schema Object

**File:** `studio/src/schemaTypes/objects/cta.ts`

```typescript
export const cta = defineType({
  name: "cta",
  title: "Call to Action",
  type: "object",
  fields: [
    { name: "enabled", type: "boolean", initialValue: true },
    { name: "text", type: "string", validation: (Rule) => Rule.required() },
    { name: "link", type: "link", validation: (Rule) => Rule.required() },
    {
      name: "color",
      type: "string",
      options: { list: ["primary", "accent", "light"] },
      initialValue: "primary",
    },
    {
      name: "variant",
      type: "string",
      options: { list: ["solid", "outline"] },
      initialValue: "solid",
    },
  ],
});
```

**Key Design Decisions:**

- Uses existing `link` type to leverage established `linkResolver` patterns
- No size control (removed per user feedback - clients shouldn't control this)
- Consistent color and variant options across all components
- Required validation on essential fields

### 2. CTA Utility Functions

**File:** `frontend/app/lib/cta-utils.ts`

**Key Functions:**

- `shouldRenderCTA()`: Type guard using existing `linkResolver` for validation
- `mapColorToButtonColor()`: Maps Sanity color values to Button component enums
- `mapVariantToButtonVariant()`: Maps Sanity variant values to Button component enums
- `getLinkProps()`: Returns proper Next.js Link props with external link handling

**Critical Implementation Notes:**

- **NEVER** create custom link resolution - always use existing `linkResolver`
- **AVOID** backward compatibility - consolidate functionality instead
- **LEVERAGE** existing infrastructure patterns

### 3. GROQ Query Pattern

All pageBuilder queries must include specific handlers for components using CTAs:

```groq
_type == "componentName" => {
  ...,
  cta {
    ...,
    link {
      ...,
      ${linkReference}
    }
  }
}
```

The `${linkReference}` fragment resolves Sanity references to actual slugs, preventing the `Dynamic href '/[object Object]'` error.

## Migration Process (Step-by-Step)

### Phase 1: Schema Migration

1. **Identify** component schema file in `studio/src/schemaTypes/`
2. **Replace** string-based CTA fields with CTA object reference:

   ```typescript
   // Before
   { name: 'ctaText', type: 'string' },
   { name: 'ctaLink', type: 'url' },

   // After
   { name: 'cta', type: 'cta' }
   ```

3. **Update** any existing content to use new schema structure

### Phase 2: Query Migration

1. **Find** all GROQ queries that fetch the component in `frontend/sanity/lib/queries.ts`
2. **Add** component-specific handler to pageBuilder sections:
   ```groq
   _type == "componentName" => {
     ...,
     cta {
       ...,
       link {
         ...,
         ${linkReference}
       }
     }
   }
   ```
3. **Apply** to all relevant queries: `getPageQuery`, `getSolutionCategoryQuery`, `getSolutionQuery`

### Phase 3: Frontend Component Migration

1. **Import** CTA utilities:
   ```typescript
   import {
     shouldRenderCTA,
     mapColorToButtonColor,
     mapVariantToButtonVariant,
     getLinkProps,
     CTAData,
   } from "@/app/lib/cta-utils";
   ```
2. **Update** component props/types to use `CTAData` interface
3. **Replace** manual CTA rendering with utility-based approach:
   ```typescript
   {shouldRenderCTA(cta) && (
     <Button
       color={mapColorToButtonColor(cta.color)}
       variant={mapVariantToButtonVariant(cta.variant)}
       {...getLinkProps(cta.link)}
     >
       {cta.text}
     </Button>
   )}
   ```

### Phase 4: Testing & Validation

1. **Start** development server
2. **Test** CTA button rendering and link resolution
3. **Verify** external links open correctly with proper attributes
4. **Remove** any debug console logs

## Completed Migrations

### ✅ heroBanner Component

**Files Updated:**

- `studio/src/schemaTypes/objects/heroBanner.ts` - Schema migration
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/marketing/hero-banner.tsx` - Component implementation

**Key Changes:**

- Replaced `demoLink: url` with `cta: cta` object
- Added heroBanner handlers to all pageBuilder queries with `${linkReference}` fragment
- Updated component to use CTA utilities instead of manual link handling

**Testing Status:** ✅ Verified working - CTA buttons render correctly with resolved links

### ✅ platformFeatures Component

**Files Updated:**

- `studio/src/schemaTypes/objects/platformFeatures.ts` - Schema migration for both feature-level and platform-level CTAs
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/marketing/platform-features/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/marketing/platform-features/platform-features.tsx` - Component implementation

**Key Changes:**

- **Feature-level CTAs**: Replaced `ctaText`/`ctaLink` with `cta` object in FeatureItem
- **Platform-level CTA**: Replaced `platformFeatureCtaText`/`platformFeatureCtaLink` with `platformFeatureCta` object
- **Removed boolean controls**: Eliminated `showFeatureCta` and `showPlatformFeatureCta` (now controlled via CTA enabled field)
- Added platformFeatures handlers to all pageBuilder queries with nested CTA resolution
- Updated component to use CTA utilities for both types of CTAs

**Complex Migration Notes:**

- This component had nested CTA structures requiring careful GROQ query design
- Handled both individual feature CTAs and section-level platform CTAs
- Maintained existing styling classes while using new CTA color/variant system

**Testing Status:** ✅ Migration completed - ready for testing

### ✅ calloutSection Component

**Files Updated:**

- `studio/src/schemaTypes/objects/calloutSection.ts` - Schema migration from separate button fields to unified CTA
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/marketing/callout-section/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/marketing/callout-section.tsx` - Component implementation

**Key Changes:**

- **Simplified Schema**: Replaced `buttonText` + `buttonLink` with single `cta` object
- **Enhanced Preview**: Updated Sanity preview to use `cta.text` instead of `buttonText`
- **Query Integration**: Added calloutSection handlers to all pageBuilder queries with `${linkReference}` fragment
- **Component Refactoring**: Updated component to use CTA utilities instead of manual `linkResolver` calls
- **Type Safety**: Migrated from mixed Link types to unified `CTAData` interface

**Migration Notes:**

- This was a straightforward single-CTA migration (simpler than platformFeatures)
- Maintained existing styling and layout while adopting new CTA system
- Preserved button size (LG) while allowing color/variant control through CTA object

**Testing Status:** ✅ Migration completed - ready for testing

### ✅ tableCta Component

**Files Updated:**

- `studio/src/schemaTypes/objects/tableCta.ts` - Schema migration from separate button fields to unified CTA
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/marketing/table-cta/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/marketing/table-cta/table-cta.tsx` - Component implementation

**Key Changes:**

- **Schema Simplification**: Replaced `buttonText` + `buttonLink` with single `cta` object
- **Query Integration**: Added tableCta handlers to all pageBuilder queries with `${linkReference}` fragment
- **Component Refactoring**: Updated component to use CTA utilities instead of direct href prop
- **Error Resolution**: Fixed "href expects string but got undefined" error by ensuring proper link resolution

**Migration Notes:**

- This migration was triggered by a runtime error where `buttonLink` was undefined
- The error occurred because GROQ queries weren't resolving Sanity reference objects to actual URLs
- Adding the `${linkReference}` fragment resolved the issue by converting references to slugs
- Maintained existing button styling (LG size) while allowing color/variant control

**Testing Status:** ✅ Migration completed - fixes undefined href error

### ✅ percentageCta Component

**Files Updated:**

- `studio/src/schemaTypes/objects/percentageCta.ts` - Schema migration from separate button fields to unified CTA
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/marketing/percentage-cta/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/marketing/percentage-cta/percentage-cta.tsx` - Component implementation

**Key Changes:**

- **Schema Simplification**: Replaced `buttonText` + `buttonLink` with single `cta` object
- **Enhanced Preview**: Updated Sanity preview to prioritize heading, then CTA text
- **Query Integration**: Added percentageCta handlers to all pageBuilder queries with `${linkReference}` fragment
- **Component Refactoring**: Updated component to use CTA utilities instead of manual `linkResolver` calls
- **Type Safety**: Migrated from mixed Link types to unified `CTAData` interface

**Migration Notes:**

- This component displays statistics in a grid with a CTA below
- Maintained existing layout and styling while adopting new CTA system
- Preserved button size (LG) while allowing color/variant control through CTA object
- Removed dependency on deprecated `linkResolver` manual imports

**Testing Status:** ✅ Migration completed - ready for testing

### ✅ resourceCards Component

**Files Updated:**

- `studio/src/schemaTypes/objects/resourceCards.ts` - Schema migration from separate button fields to unified CTA
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery
- `frontend/app/components/resources/resource-cards/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/resources/resource-cards/resource-cards.tsx` - Component implementation

**Key Changes:**

- **Schema Simplification**: Replaced `buttonText` + `buttonLink` with single `cta` object
- **Enhanced Preview**: Updated Sanity preview to show resource count and CTA text
- **Query Integration**: Added resourceCards handlers to all pageBuilder queries with `${linkReference}` fragment
- **Component Refactoring**: Updated component to use CTA utilities with proper type safety
- **Resource Grid**: Maintained existing resource card grid layout with unified CTA below

**Migration Notes:**

- This component displays a grid of resource cards with a CTA button below
- Preserved existing variant system (standard, horizontal, fullWidth)
- Maintained column control for desktop layout
- Removed manual button styling in favor of unified CTA system
- Now uses `shouldRenderCTA()` for consistent conditional rendering

**Testing Status:** ✅ Migration completed - ready for testing

### ✅ solutionsGrid Component

**Files Updated:**

- `studio/src/schemaTypes/objects/solutionsGrid.ts` - Schema migration from URL to unified CTA for individual solutions
- `frontend/sanity/lib/queries.ts` - Query handlers in getPageQuery, getSolutionCategoryQuery, getSolutionQuery with nested CTA resolution
- `frontend/app/components/marketing/solutions-grid/types.ts` - Updated TypeScript interfaces
- `frontend/app/components/marketing/solutions-grid/solutions-grid.tsx` - Component implementation and icon field fix

**Key Changes:**

- **Icon Field Fix**: Fixed reference from `solution.icon.alt` to `solution.cardIcon.alt` to match schema
- **Individual Solution CTAs**: Replaced `link` URL field with `cta` object for each solution in the grid
- **Query Integration**: Added solutionsGrid handlers with nested `solutions[]` CTA resolution
- **Component Refactoring**: Updated SolutionCard to use CTA utilities instead of hardcoded "Learn more" text
- **Dynamic CTA Text**: Now uses customizable CTA text instead of fixed "Learn more" string

**Migration Notes:**

- This component displays individual solution cards with their own CTAs
- Fixed schema mismatch that was causing "Unknown field found" error in Sanity
- Each solution in the grid can now have customized CTA text and styling
- Maintained existing layout with icons, titles, descriptions, and arrow styling
- Complex nested query structure required careful handling of `solutions[]` with CTA resolution

**Testing Status:** ✅ Migration completed - fixes schema errors and enables customizable CTAs

## In Progress Migrations

_No migrations currently in progress_

## Pending Component Migrations

### Components Needing Analysis

Need to identify and analyze other components using string-based CTA patterns:

- Search for patterns: `ctaText`, `ctaLink`, `demoLink`, `buttonText`, `buttonLink`
- Check `studio/src/schemaTypes/` for inline CTA definitions
- Review `frontend/app/components/` for manual CTA rendering

## Common Pitfalls & Solutions

### ❌ Dynamic href '[object Object]' Error

**Cause:** GROQ queries missing `${linkReference}` fragment for CTA link resolution
**Solution:** Add component-specific handler to pageBuilder queries

### ❌ Custom Link Resolution

**Cause:** Creating new link handling instead of using existing patterns
**Solution:** Always use `linkResolver` from `@frontend/sanity/lib/utils.ts`

### ❌ Backward Compatibility Attempts

**Cause:** Trying to support both old and new CTA systems
**Solution:** Complete migration - user specifically requested NO backward compatibility

### ❌ Missing Type Safety

**Cause:** Not using provided TypeScript interfaces
**Solution:** Use `CTAData` interface and utility functions for type safety

## Best Practices

1. **Always** use existing `linkResolver` - never create custom link handling
2. **Never** add backward compatibility - fully migrate each component
3. **Leverage** existing infrastructure patterns from header/footer implementations
4. **Test** thoroughly after each component migration
5. **Document** any component-specific considerations
6. **Remove** debug logs before completion

## Future Considerations

- Consider adding CTA analytics tracking to utility functions
- Potential for CTA A/B testing infrastructure
- Extensibility for additional CTA variants or colors
- Integration with conversion tracking systems

---

_This document should be updated as new components are migrated and patterns are refined._

# Legal Consent Forms Implementation Guide

## Overview

This document provides a comprehensive guide to the implementation of legal consent checkboxes for forms in the Bedrock platform. The system allows content managers to add GDPR-compliant consent checkboxes to any form through Sanity CMS, with proper integration to HubSpot's legal consent system.

## Implementation Summary

### What Was Implemented

1. **Sanity CMS Schema Extensions**
   - Added consent field object type for flexible consent text with links
   - Updated form document schema to include optional consent field
   - Enhanced all GROQ queries to fetch consent field data

2. **Frontend Components**
   - Created checkbox component following existing design patterns
   - Updated form component to render consent checkbox with portable text
   - Enhanced form validation to handle required consent

3. **Backend Integration**
   - Updated HubSpot API route to handle consent field data
   - Added page context capture (IP address, page URL, page title)
   - Implemented legal consent options metadata for HubSpot

4. **Form Submission Flow**
   - Modified form hook to capture HubSpot tracking cookies
   - Added consent field name mapping to HubSpot field format
   - Implemented legal consent configuration metadata

### Current Status

✅ **Working Features:**
- Consent checkbox renders correctly in forms
- Form validation works for required consent
- Consent data is captured and submitted to HubSpot
- IP address and page context are properly tracked
- Form submissions return 200 OK status

❌ **Outstanding Issue:**
- Legal consent is not being properly processed by HubSpot despite correct payload structure
- HubSpot contact records don't show consent as granted

## Architecture Overview

```mermaid
graph TD
    A[Sanity CMS] --> B[Form Schema with Consent Field]
    B --> C[Frontend Form Component]
    C --> D[Checkbox Component]
    C --> E[Form Submission Hook]
    E --> F[HubSpot API Route]
    F --> G[HubSpot Integration API]
    
    H[User Interaction] --> I[Form Fill & Submit]
    I --> J[Consent Validation]
    J --> K[Data Transformation]
    K --> L[Context Enrichment]
    L --> M[HubSpot Submission]
    
    N[Page Context] --> L
    O[HubSpot Cookies] --> L
    P[IP Address] --> L
```

## Detailed File Structure

### Sanity Schema Files

#### 1. Consent Field Object Schema
**Path:** `studio/src/schemaTypes/objects/consent-field.ts`

**Purpose:** Defines the consent field structure with portable text content, required flag, and HubSpot field mapping.

**Key Fields:**
- `content`: Portable text array with link support for rich consent text
- `required`: Boolean flag for validation
- `hubspotFieldName`: String mapping to HubSpot's legal consent field (e.g., `LEGAL_CONSENT.subscription_type_245886773`)

#### 2. Form Document Schema
**Path:** `studio/src/schemaTypes/documents/form.ts`

**Changes Made:**
- Added optional `consentField` of type `consentField`
- Positioned between `footer` and `hubspotFormId` fields

#### 3. Schema Index
**Path:** `studio/src/schemaTypes/index.ts`

**Changes Made:**
- Added import for `consentField`
- Added `consentField` to schema types export array

### Frontend Components

#### 1. Checkbox Component
**Path:** `frontend/app/partials/checkbox/`

**Files:**
- `checkbox.tsx`: Main component with forwardRef pattern, consistent with text-input styling
- `types.tsx`: TypeScript interfaces and enums for sizes and variants
- `index.ts`: Clean exports following project patterns

**Features:**
- Supports same size/variant system as other input components
- Accepts React.ReactNode for label to support portable text rendering
- Includes error handling and accessibility features
- Consistent styling with existing form components

#### 2. Form Component Updates
**Path:** `frontend/app/components/ui/form/form.tsx`

**Key Changes:**
- Added consent checkbox rendering after regular fields
- Implemented portable text rendering for consent label
- Added form validation for required consent
- Enhanced both regular and minimal layouts
- Added debug logging for consent field detection

#### 3. Form Types
**Path:** `frontend/app/components/ui/form/types.ts`

**Added Interfaces:**
```typescript
export interface ConsentFieldConfig {
  content: any[]; // Portable text array
  required?: boolean | null;
  hubspotFieldName: string;
}
```

Updated `FormDocument` to include optional `consentField`.

### Backend Integration

#### 1. HubSpot API Route
**Path:** `frontend/app/api/hubspot/submit/route.ts`

**Key Enhancements:**
- Updated field name validation regex to allow dots (for HubSpot legal consent fields)
- Added IP address capture from request headers
- Enhanced context building with page information
- Added detailed error logging with request body for debugging

#### 2. Form Submission Hook
**Path:** `frontend/app/hooks/use-hubspot-form.ts`

**Major Changes:**
- Added HubSpot cookie detection (multiple cookie names)
- Implemented page context capture (URL, title, IP)
- Added legal consent options metadata generation
- Enhanced data transformation to include consent as regular form field
- Added comprehensive logging for debugging

### GROQ Query Updates

#### Files Updated:
- `frontend/sanity/lib/queries.ts`

**Query Patterns Updated:**
1. Newsletter form query (settings)
2. All `gatedForm` references
3. All `formReference` queries  
4. Footer form query

**Added to all form queries:**
```groq
consentField{
  content,
  required,
  hubspotFieldName
}
```

## Data Flow Diagram

```mermaid
sequenceDiagram
    participant U as User
    participant FC as Form Component
    participant FH as Form Hook
    participant API as HubSpot API Route
    participant HS as HubSpot
    
    U->>FC: Fill form & check consent
    FC->>FC: Validate required consent
    FC->>FH: Submit with consent data
    FH->>FH: Capture page context
    FH->>FH: Get HubSpot cookies
    FH->>FH: Generate legal consent metadata
    FH->>API: POST form data + context
    API->>API: Add IP address
    API->>API: Build request payload
    API->>HS: Submit to Integration API
    HS-->>API: 200 OK response
    API-->>FH: Success response
    FH-->>FC: Update UI state
    FC-->>U: Show success message
```

## Current Payload Structure

### Successful Submission Payload:
```json
{
  "formId": "739cd104-f975-4b43-88b8-012c6657f279",
  "fields": [
    {
      "name": "email",
      "value": "john.leskas@madestudios.com"
    },
    {
      "name": "LEGAL_CONSENT.subscription_type_245886773",
      "value": "true"
    }
  ],
  "context": {
    "pageUri": "http://localhost:3000/",
    "pageName": "Homepage",
    "ipAddress": "127.0.0.1",
    "legalConsentOptions": "{\"communicationConsentCheckboxes\":[{\"communicationTypeId\":245886773,\"label\":\"I agree to receive communications from Bedrock in accordance with our privacy policy.\",\"required\":false}],\"legitimateInterestLegalBasis\":\"LEGITIMATE_INTEREST_PQL\",\"processingConsentType\":\"IMPLICIT\",\"processingConsentCheckboxLabel\":\"I agree to allow processing of my personal data.\",\"isLegitimateInterest\":false}"
  }
}
```

## Outstanding Issues - Updated Analysis

### Issue #1: Legal Consent Not Processed (CRITICAL - Launch Blocker)

**Problem:** Legal consent is not being properly processed by HubSpot despite 200 OK responses.

**Root Cause Confirmed:** HubSpot Integration API requires `legalConsentOptions` as a top-level field in the request body, not as a regular form field or context metadata.

**Evidence from HubSpot Team (Slack 8/1/2025):**
- Liane Carrascoso (HubSpot expert): "You would need to add legalConsentOptions in the request"
- Linked to official HubSpot Forms API documentation
- Confirmed as "requirement for launch" and GDPR compliance necessity
- Screenshot evidence shows current error state

**Current vs Required Structure:**
```json
// Current (INCORRECT)
{
  "fields": [{"name": "LEGAL_CONSENT.subscription_type_245886773", "value": "true"}],
  "context": {"legalConsentOptions": "{stringified}"}
}

// Required (CORRECT)  
{
  "fields": [...],
  "legalConsentOptions": {
    "consent": {
      "consentToProcess": true,
      "text": "I agree to processing...",
      "communications": [...]
    }
  }
}
```

### Issue #2: Analytics Attribution (Secondary - Non-blocking)

**Problem:** "The cookie needed to link form submissions to existing contacts isn't being sent"

**Impact:** Contact attribution for analytics, not legal compliance

**Likely Causes:**
- Staging domain not configured in HubSpot account settings
- Cookie scope/origin mismatch between HubSpot script and API submissions
- Integration API vs Native Form API context differences

**Status:** May resolve automatically on production with proper domain configuration. HubSpot tracking script is properly embedded in layout.tsx.

## Implementation Fix (August 2025)

### Solution: Implement Proper legalConsentOptions Structure

**Approach:**
1. **Extract consent fields** from fields array in API route
2. **Transform to proper HubSpot structure** with `legalConsentOptions` at root level  
3. **Remove consent fields** from regular fields array
4. **Follow existing code patterns** for consistency

**Files to Modify:**
- `frontend/app/api/hubspot/submit/route.ts` - Main transformation logic
- `frontend/app/hooks/use-hubspot-form.ts` - Pass consent text for compliance
- `frontend/app/components/ui/form/form.tsx` - Extract consent text from portable text

### Legacy Actions (No Longer Needed)

1. ~~**Research HubSpot Integration API Documentation**~~ - **RESOLVED**: HubSpot team confirmed solution
2. ~~**Contact HubSpot Support**~~ - **RESOLVED**: Direct team confirmation via Slack  
3. ~~**Test Alternative Approaches**~~ - **RESOLVED**: Clear implementation path identified

### Technical Alternatives to Consider

1. **Switch to Native Form API Endpoint**
   - Evaluate using `forms.hsforms.com` instead of `api.hsforms.com`
   - Research authentication and security implications
   - Assess impact on existing functionality

2. **Post-Submission Consent Update**
   - Submit form normally, then update consent via Contacts API
   - Use HubSpot's dedicated consent management endpoints
   - Implement two-step submission process

3. **Custom Legal Consent Field**
   - Create custom HubSpot property for consent tracking
   - Map consent to regular custom field instead of legal consent system
   - Handle consent reporting manually

## Questions for Stakeholders

### Business Requirements
1. **Compliance Priority:** How critical is proper legal consent processing for GDPR compliance?
2. **Timeline Constraints:** What's the deadline for this functionality?
3. **Acceptable Workarounds:** Would a temporary manual consent tracking solution be acceptable?

### Technical Decisions
1. **API Endpoint:** Are you open to switching HubSpot API endpoints if needed?
2. **Two-Step Process:** Would a post-submission consent update process be acceptable?
3. **HubSpot Support:** Should we engage HubSpot support for official guidance?

### Testing & Validation
1. **Test Environment:** Do you have a HubSpot test/sandbox environment for experimentation?
2. **Contact Records:** Can you verify what appears in HubSpot contact records after submission?
3. **Compliance Team:** Should legal/compliance team review the implementation approach?

## Configuration Guide

### Setting Up Consent Field in Sanity

1. **Navigate to Form Document**
   - Go to Sanity Studio
   - Edit the desired form document
   - Scroll to "Consent Checkbox" field

2. **Configure Consent Field**
   - Add consent text with links using rich text editor
   - Set required flag if consent is mandatory
   - Enter exact HubSpot field name (found in HubSpot form embed code)

3. **HubSpot Field Name Format**
   - Format: `LEGAL_CONSENT.subscription_type_[ID]`
   - Example: `LEGAL_CONSENT.subscription_type_245886773`
   - Find in HubSpot form DOM or embed URL

### Debugging Guide

#### Check Form Component Logs
Look for these console messages:
- `🔍 FormComponent Debug:` - Shows form data and consent field detection
- `🚀 Form Submit Debug:` - Shows form data and consent field processing

#### Check Form Hook Logs  
Look for these console messages:
- `📤 Submitting to HubSpot:` - Shows final payload structure
- `Found HubSpot cookie:` - Shows cookie detection results
- `No HubSpot cookies found:` - Lists available cookies

#### Network Tab Analysis
Verify the request payload includes:
- Consent field in `fields` array
- Legal consent options in `context`
- Page context (pageUri, pageName, ipAddress)

## Maintenance Notes

### Schema Changes
When updating the consent field schema:
1. Run `npm run typegen` from frontend directory
2. Verify TypeScript types are generated correctly
3. Test form rendering in development environment

### Query Updates
When adding new form references:
1. Include consent field in GROQ query: `consentField{ content, required, hubspotFieldName }`
2. Test query in Sanity Vision
3. Verify frontend receives consent field data

### Component Updates
When modifying form components:
1. Maintain SSR compatibility (`typeof window !== 'undefined'`)
2. Follow existing design patterns for consistency
3. Test both regular and minimal form layouts

---

*Last Updated: August 2025*
*Status: Legal Consent Fix In Progress - Root Cause Identified and Solution Confirmed by HubSpot Team*
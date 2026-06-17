# Visual Error Handling Flow

## Before vs After

### BEFORE ❌

```
┌─────────────────────────────────────────────────┐
│  Event Registration Form                       │
├─────────────────────────────────────────────────┤
│  Name:     [John Leskas              ]         │
│  Email:    [john.leskas@gmail.com    ]         │
│  Company:  [Made                     ]         │
│                                                 │
│  [Submit] ←── User clicks                      │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│  ⚠️ Error!                                      │
│  {"error":"Failed to submit form to HubSpot",  │
│  "details":"{\"status\":\"error\",\"message\":  │
│  \"The request is not valid\",\"correlationId  │
│  \":\"9fc97030-48b4-4326-a2ac-524e0794c79d\",  │
│  \"errors\":[{\"message\":\"Error in 'fields.  │
│  email'. Submission from this email address    │
│  are not allowed\",\"errorType\":\"BLOCKED_    │
│  EMAIL\"}]}","status":400}                     │
└─────────────────────────────────────────────────┘
                    ↓
            🤷 User confused
            Abandons form


### AFTER ✅

```
┌─────────────────────────────────────────────────┐
│  Event Registration Form                       │
├─────────────────────────────────────────────────┤
│  Name:     [John Leskas              ]         │
│  Email:    [john.leskas@gmail.com    ]         │
│  Company:  [Made                     ]         │
│                                                 │
│  [Submit] ←── User clicks                      │
└─────────────────────────────────────────────────┘
                    ↓
┌─────────────────────────────────────────────────┐
│  ⚠️ Please use your work email address.        │
│     Personal email domains (like gmail.com,    │
│     yahoo.com, hotmail.com) are not accepted   │
│     for this form.                          [×]│
└─────────────────────────────────────────────────┘
                    ↓
         ✅ User understands
         Changes to work email
         Submits successfully


## Technical Flow

### Request → Response → Display

```
┌──────────────┐
│   FRONTEND   │
│  Form Submit │
└──────┬───────┘
       │ POST /api/hubspot/submit
       │ {
       │   formId: "abc-123",
       │   fields: [
       │     { name: "email", value: "john@gmail.com" }
       │   ]
       │ }
       ↓
┌──────────────┐
│  API ROUTE   │
│  Validates   │
│  Submits to  │
│  HubSpot     │
└──────┬───────┘
       │ POST to HubSpot API
       ↓
┌──────────────────────────────────────┐
│         HUBSPOT API                  │
│  Returns:                            │
│  {                                   │
│    "status": "error",                │
│    "errors": [{                      │
│      "errorType": "BLOCKED_EMAIL",   │
│      "message": "Submission from..." │
│    }]                                │
│  }                                   │
└──────┬───────────────────────────────┘
       ↓
┌──────────────────────────────────────┐
│  API ROUTE (Error Handler)           │
│  1. Parse HubSpot error              │
│  2. Map to user message              │
│  3. Format for display               │
│                                      │
│  parseHubSpotError() →               │
│  "Please use your work email..."     │
└──────┬───────────────────────────────┘
       │ JSON Response
       │ {
       │   error: "Please use your work email address...",
       │   status: 400
       │ }
       ↓
┌──────────────┐
│  FRONTEND    │
│  Hook parses │
│  error.error │
│  Throws new  │
│  Error()     │
└──────┬───────┘
       ↓
┌──────────────┐
│ FORM DISPLAY │
│ Shows:       │
│ error.message│
│ with         │
│ animation    │
└──────────────┘
```

## Error Type Mapping

```
HubSpot Error          →    User-Friendly Message
─────────────────────────────────────────────────────────
BLOCKED_EMAIL          →    "Please use your work email address.
                            Personal email domains (gmail.com...)
                            are not accepted."

INVALID_EMAIL          →    "Please enter a valid email address.
                            Make sure format is: name@company.com"

REQUIRED_FIELD         →    "Please fill in all required fields.
                            Check for fields marked with *"

INVALID_NUMBER         →    "Please enter a valid number.
                            This field only accepts numbers."

INVALID_OPTION         →    "Please select a valid option.
                            Choose from the available options."

NUMBER_OUT_OF_RANGE    →    "Value is out of range.
                            Enter a value within limits."

STRING_TOO_LONG        →    "Your input is too long.
                            Shorten to fit character limit."

INVALID_METADATA       →    "There was a session issue.
                            Please refresh and try again."

UNKNOWN / Generic      →    "Unable to submit form right now.
                            Try again in a few moments."
```

## Code Architecture

```
┌─────────────────────────────────────────────────┐
│  hubspot-error-mapper.ts (NEW)                 │
│  ─────────────────────────────────             │
│  • ERROR_MESSAGES mapping                      │
│  • parseHubSpotError()                         │
│  • formatErrorMessage()                        │
│  • isBlockedEmailError()                       │
│  • isRequiredFieldError()                      │
└─────────────────────────────────────────────────┘
                    ↑ imported by
                    │
┌─────────────────────────────────────────────────┐
│  api/hubspot/submit/route.ts (UPDATED)         │
│  ─────────────────────────────────             │
│  if (!response.ok) {                           │
│    const error = parseHubSpotError(data)       │
│    const message = formatErrorMessage(error)   │
│    return { error: message }                   │
│  }                                              │
└─────────────────────────────────────────────────┘
                    ↓ returns to
                    │
┌─────────────────────────────────────────────────┐
│  use-hubspot-form.ts (UPDATED)                 │
│  ─────────────────────────────────             │
│  const errorData = await response.json()       │
│  throw new Error(errorData?.error)             │
└─────────────────────────────────────────────────┘
                    ↓ caught by
                    │
┌─────────────────────────────────────────────────┐
│  form.tsx (NO CHANGES)                         │
│  ─────────────────────────────────             │
│  {error?.message}  ← Already displays properly │
└─────────────────────────────────────────────────┘
```

## Benefits Visualization

```
┌──────────────────────┬──────────────────────┐
│   BEFORE (Bad UX)    │   AFTER (Good UX)    │
├──────────────────────┼──────────────────────┤
│ ❌ Technical JSON    │ ✅ Plain English     │
│ ❌ Confusing         │ ✅ Clear guidance    │
│ ❌ No actionability  │ ✅ Actionable steps  │
│ ❌ Looks broken      │ ✅ Professional      │
│ ❌ Higher abandonment│ ✅ Better conversion │
│ ❌ Support tickets   │ ✅ Self-service      │
│ ❌ Poor SEO signal   │ ✅ Good UX signal    │
└──────────────────────┴──────────────────────┘
```

## Real-World Example

### User Journey

```
1. User visits AWS re:Invent event page
   └─ Sees registration form

2. Fills out form with Gmail address
   └─ john.leskas@gmail.com

3. Clicks "Submit"
   └─ Form validates client-side ✓
   └─ Sends to HubSpot API

4. HubSpot rejects email
   └─ "BLOCKED_EMAIL" error returned

5. BEFORE: Shows raw JSON blob
   AFTER:  Shows "Please use your work email address..."

6. User updates email
   └─ john.leskas@bedrockdata.ai

7. Resubmits successfully ✅
   └─ "Thank you. A specialist will contact you shortly."
```

## Environment Differences

```
┌─────────────────────────────────────────────────┐
│  PRODUCTION                                     │
│  ─────────────────────────────────             │
│  Error:                                         │
│  "Please use your work email address.          │
│   Personal email domains are not accepted."    │
│                                                 │
│  (Clean, user-friendly only)                   │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  DEVELOPMENT                                    │
│  ─────────────────────────────────────         │
│  Error:                                         │
│  "Please use your work email address.          │
│   Personal email domains are not accepted."    │
│                                                 │
│  Technical Details:                             │
│  "Error in 'fields.email'. Submission from     │
│   this email address are not allowed"          │
│                                                 │
│  (Includes debugging info)                     │
└─────────────────────────────────────────────────┘
```

## File Structure

```
bedrock/
├── frontend/
│   ├── app/
│   │   ├── api/
│   │   │   └── hubspot/
│   │   │       └── submit/
│   │   │           └── route.ts ············ UPDATED ✏️
│   │   ├── components/
│   │   │   └── ui/
│   │   │       └── form/
│   │   │           └── form.tsx ··········· No changes
│   │   ├── hooks/
│   │   │   └── use-hubspot-form.ts ········ UPDATED ✏️
│   │   └── lib/
│   │       └── hubspot-error-mapper.ts ···· NEW ⭐
│   └── ...
├── FORM_ERROR_HANDLING.md ················· NEW 📄
├── QUICK_FIX_SUMMARY.md ··················· NEW 📄
└── VISUAL_ERROR_FLOW.md ··················· NEW 📄 (this file)
```

---

**Legend:**
- ⭐ NEW - Newly created file
- ✏️ UPDATED - Modified existing file
- 📄 DOCS - Documentation file
- ✅ SUCCESS - Positive outcome
- ❌ FAILURE - Negative outcome
- ⚠️ WARNING - Error/Alert state

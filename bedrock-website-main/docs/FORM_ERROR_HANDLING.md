# Form Error Handling - User-Friendly HubSpot Error Messages

## Overview

This implementation converts technical HubSpot API errors into user-friendly messages that help users understand and resolve submission issues.

## Problem Solved

**Before:**
```
Error! {"error":"Failed to submit form to HubSpot","details":"{\"status\":\"error\",\"message\":\"The request is not valid\",\"correlationId\":\"9fc97030-48b4-4326-a2ac-524e0794c79d\",\"errors\":[{\"message\":\"Error in 'fields.email'. Submission from this email address are not allowed\",\"errorType\":\"BLOCKED_EMAIL\"}]}","status":400}
```

**After:**
```
Please use your work email address. Personal email domains (like gmail.com, yahoo.com, hotmail.com) are not accepted for this form.
```

## Architecture

### 1. Error Mapper (`frontend/app/lib/hubspot-error-mapper.ts`)

Central utility that:
- Parses HubSpot error responses
- Maps error types to user-friendly messages
- Provides actionable suggestions
- Formats messages for display

**Supported Error Types:**

| HubSpot Error Type | User Message | Suggestion |
|-------------------|--------------|------------|
| `BLOCKED_EMAIL` | "Please use your work email address." | "Personal email domains (like gmail.com, yahoo.com, hotmail.com) are not accepted for this form." |
| `INVALID_EMAIL` | "Please enter a valid email address." | "Make sure your email is in the format: name@company.com" |
| `REQUIRED_FIELD` | "Please fill in all required fields." | "Check for any fields marked with an asterisk (*)" |
| `INVALID_NUMBER` | "Please enter a valid number." | "This field only accepts numeric values." |
| `INVALID_OPTION` | "Please select a valid option." | "Choose one of the available options from the list." |
| `NUMBER_OUT_OF_RANGE` | "The value you entered is out of range." | "Please enter a value within the allowed limits." |
| `STRING_TOO_LONG` | "Your input is too long." | "Please shorten your response to fit within the character limit." |
| `INVALID_METADATA` | "There was an issue with your session." | "Please refresh the page and try submitting again." |
| **Generic/Unknown** | "We're unable to submit your form right now." | "Please try again in a few moments. If the problem persists, contact support." |

### 2. API Route (`frontend/app/api/hubspot/submit/route.ts`)

**Changes:**
- Imports `parseHubSpotError` and `formatErrorMessage`
- Parses HubSpot error responses
- Returns user-friendly messages to frontend
- Includes technical details only in development mode

**Before:**
```typescript
return NextResponse.json({
  error: "Failed to submit form to HubSpot",
  details: errorText,
  status: response.status
});
```

**After:**
```typescript
const userFriendlyError = parseHubSpotError(hubspotErrorData);
const errorMessage = formatErrorMessage(userFriendlyError, false);

return NextResponse.json({
  error: errorMessage,
  technicalDetails: process.env.NODE_ENV === 'development' ? errorText : undefined,
  status: response.status
});
```

### 3. Frontend Hook (`frontend/app/hooks/use-hubspot-form.ts`)

**Changes:**
- Parses JSON error response instead of text
- Extracts user-friendly message from API
- Throws error with clean message

**Before:**
```typescript
const errorText = await response.text();
throw new Error(errorText || "Form submission failed");
```

**After:**
```typescript
const errorData = await response.json();
const errorMessage = errorData?.error || "Form submission failed. Please try again.";
throw new Error(errorMessage);
```

### 4. Form Component (`frontend/app/components/ui/form/form.tsx`)

**No changes needed!** Already displays `error?.message` properly with animation:
- Shake animation on error appearance
- Red background with close button
- Auto-dismissible
- Accessible (role="alert")

## Example Flow

### Scenario: User submits form with Gmail address

**Step 1: HubSpot Response**
```json
{
  "status": "error",
  "message": "The request is not valid",
  "correlationId": "abc-123",
  "errors": [{
    "message": "Error in 'fields.email'. Submission from this email address are not allowed",
    "errorType": "BLOCKED_EMAIL"
  }]
}
```

**Step 2: API Route Processing**
```typescript
const userFriendlyError = parseHubSpotError(hubspotResponse);
// Returns:
// {
//   message: "Please use your work email address.",
//   suggestion: "Personal email domains (like gmail.com...) are not accepted",
//   technicalDetails: "Error in 'fields.email'..."
// }

const errorMessage = formatErrorMessage(userFriendlyError);
// Returns: "Please use your work email address. Personal email domains..."
```

**Step 3: Frontend Display**
```
┌──────────────────────────────────────────────────────┐
│ ⚠️  Please use your work email address. Personal     │
│    email domains (like gmail.com, yahoo.com,        │
│    hotmail.com) are not accepted for this form.    │
│                                                  [×] │
└──────────────────────────────────────────────────────┘
```

## Testing

### Manual Testing

1. **Blocked Email Test:**
   ```
   Email: john@gmail.com
   Expected: "Please use your work email address..."
   ```

2. **Invalid Email Test:**
   ```
   Email: invalid-email
   Expected: "Please enter a valid email address..."
   ```

3. **Required Field Test:**
   ```
   Submit with empty required field
   Expected: Client-side validation (react-hook-form)
   ```

### Automated Tests

Location: `frontend/app/lib/__tests__/hubspot-error-mapper.test.ts`

Run tests:
```bash
npm test hubspot-error-mapper.test.ts
```

## Configuration

### Adding New Error Types

Edit `frontend/app/lib/hubspot-error-mapper.ts`:

```typescript
const ERROR_MESSAGES: Record<string, UserFriendlyError> = {
  // ... existing errors
  NEW_ERROR_TYPE: {
    message: "User-friendly message",
    suggestion: "Helpful suggestion for resolution",
  },
};
```

### Environment-Specific Behavior

- **Production:** Only shows user-friendly messages
- **Development:** Includes `technicalDetails` in API response for debugging

## Benefits

### For Users
✅ Clear, actionable error messages
✅ No technical jargon or JSON
✅ Specific guidance on how to fix issues
✅ Professional, branded experience

### For Developers
✅ Centralized error handling logic
✅ Easy to add new error types
✅ Technical details available in dev mode
✅ Comprehensive logging for debugging

### For Business
✅ Reduced support tickets ("What does this error mean?")
✅ Higher form conversion rates
✅ Better brand perception
✅ Compliance with accessibility standards

## Known HubSpot Behaviors

### Blocked Email Domains
HubSpot blocks common personal email domains by default:
- gmail.com
- yahoo.com
- hotmail.com
- outlook.com
- icloud.com
- aol.com
- And more...

This is configurable in HubSpot Settings → Marketing → Forms → Form Blocking.

### Email Suppression List
HubSpot may also block:
- Previously unsubscribed emails
- Bounced email addresses
- Manually suppressed contacts

These appear as `BLOCKED_EMAIL` errors as well.

## Future Enhancements

### Potential Additions:
1. **Field-Specific Error Highlighting**
   - Parse `fieldName` from error
   - Highlight the problematic field in red
   - Scroll to field automatically

2. **Error Analytics**
   - Track error types in analytics
   - Identify common submission issues
   - A/B test error message variations

3. **Multi-Language Support**
   - Translate error messages
   - Localize suggestions

4. **Smart Suggestions**
   - For blocked emails: suggest company domain
   - For invalid formats: show correct example

## Troubleshooting

### Error still shows JSON
**Check:**
- API route is using updated code
- Frontend hook is parsing JSON (not text)
- Browser cache cleared

### Custom error not appearing
**Check:**
- Error type matches HubSpot's exact casing
- Error mapper imported in API route
- Error type added to `ERROR_MESSAGES` map

### Technical details leaking in production
**Check:**
- `NODE_ENV` environment variable set correctly
- API route conditional logic for `technicalDetails`

## Related Files

- `/frontend/app/lib/hubspot-error-mapper.ts` - Error mapping utility
- `/frontend/app/api/hubspot/submit/route.ts` - API route handler
- `/frontend/app/hooks/use-hubspot-form.ts` - Form submission hook
- `/frontend/app/components/ui/form/form.tsx` - Form component
- `/frontend/app/lib/__tests__/hubspot-error-mapper.test.ts` - Unit tests

## References

- [HubSpot Forms API Documentation](https://developers.hubspot.com/docs/api/marketing/forms)
- [HubSpot Error Codes](https://developers.hubspot.com/docs/api/error-handling)
- [Form Accessibility Guidelines (WCAG)](https://www.w3.org/WAI/WCAG21/Understanding/error-identification.html)

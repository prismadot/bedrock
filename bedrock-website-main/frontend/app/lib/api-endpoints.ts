/**
 * API endpoint constants for the application
 *
 * This file centralizes all API endpoint URLs to prevent typos and ensure consistency
 * across the application. Update these constants when API routes change.
 */

export const API_ENDPOINTS = {
  // Search & Intent Classification
  SEARCH: "/api/search",
  CLASSIFY_INTENT: "/api/classify-intent",
  SUMMARY: "/api/summary",

  // Personalization
  CALLOUTS: "/api/callouts",
  POPUPS: "/api/popups",
  INTENT_RESOURCES: "/api/intent-resources",

  // Content Management
  RELATED_RESOURCES: "/api/related-resources",

  // Forms & Submissions
  HUBSPOT_SUBMIT: "/api/hubspot/submit",

  // Admin & CMS
  DRAFT_MODE_ENABLE: "/api/draft-mode/enable",
} as const;

// Type for API endpoint values
export type ApiEndpoint = (typeof API_ENDPOINTS)[keyof typeof API_ENDPOINTS];

// Helper function to build endpoint URLs with query parameters
export function buildApiUrl(
  endpoint: ApiEndpoint,
  params?: Record<string, string | number | boolean>
): string {
  if (!params) return endpoint;

  const url = new URL(endpoint, window.location.origin);
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });

  return url.pathname + url.search;
}

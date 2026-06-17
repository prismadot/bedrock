import { groq } from "next-sanity";

// Get callouts for a specific intent
export const calloutsByIntentQuery = groq`
  *[_type == "callout" && isActive == true && targetIntent->intentId == $intentId] | order(priority desc) {
    _id,
    title,
    description,
    ctaText,
    ctaUrl,
    secondaryCta,
    design,
    priority,
    "targetIntentId": targetIntent->intentId,
    "targetIntentName": targetIntent->name,
    analytics
  }
`;

// Get fallback callouts (for users with no intent)
export const fallbackCalloutsQuery = groq`
  *[_type == "callout" && isActive == true && fallbackCallout == true] | order(priority desc) {
    _id,
    title,
    description,
    ctaText,
    ctaUrl,
    secondaryCta,
    design,
    priority,
    analytics
  }
`;

// Get all active callouts (for admin/debugging)
export const allActiveCalloutsQuery = groq`
  *[_type == "callout" && isActive == true] | order(priority desc) {
    _id,
    title,
    description,
    ctaText,
    ctaUrl,
    secondaryCta,
    design,
    priority,
    isActive,
    fallbackCallout,
    "targetIntentId": targetIntent->intentId,
    "targetIntentName": targetIntent->name,
    analytics
  }
`;

// Get callout by ID
export const calloutByIdQuery = groq`
  *[_type == "callout" && _id == $id][0] {
    _id,
    title,
    description,
    ctaText,
    ctaUrl,
    secondaryCta,
    design,
    priority,
    "targetIntentId": targetIntent->intentId,
    "targetIntentName": targetIntent->name,
    analytics
  }
`;

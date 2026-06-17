/**
 * Centralized constants for schema types and configurations
 * This file contains all the reusable constants used across different schema files
 * to eliminate code duplication and ensure consistency.
 */

// Resource types that can be referenced in links and other places
export const RESOURCE_TYPES = [
  { type: 'article' },
  { type: 'collateral' },
  { type: 'caseStudy' },
  { type: 'whitepaper' },
  { type: 'ebook' },
  { type: 'webinar' },
  { type: 'event' },
];

// Resource type names as array for sanity.config.ts
export const RESOURCE_TYPE_NAMES = RESOURCE_TYPES.map(rt => rt.type);

// Link type options for dropdowns
export const LINK_TYPE_OPTIONS = [
  { title: 'URL', value: 'href' },
  { title: 'Page', value: 'page' },
  { title: 'Resource', value: 'resource' },
  { title: 'Resources Listing', value: 'resourceCategory' },
  { title: 'Solution', value: 'solution' },
  { title: 'Solution Category', value: 'solutionCategory' },
  { title: 'Blog Listing', value: 'blog' },
  { title: 'News Listing', value: 'news' },
  { title: 'Webinars Listing', value: 'webinar' },
  { title: 'Events Listing', value: 'event' },
  { title: 'Case Studies Listing', value: 'caseStudy' },
  { title: 'Email', value: 'email' },
];

// Type guards and utilities
export type ResourceTypeName = typeof RESOURCE_TYPE_NAMES[number];
export type LinkTypeValue = typeof LINK_TYPE_OPTIONS[number]['value'];
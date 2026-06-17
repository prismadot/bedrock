/**
 * URL builder utilities for consistent path construction
 */

import { LinkType, LINK_TYPE_PREFIXES } from '@/app/types/navigation';

/**
 * Builds a URL with optional parameters (hash fragments)
 * @param basePath - The base path
 * @param parameters - Optional parameters (e.g., '#section')
 * @returns The complete URL
 */
export function buildUrlWithParameters(basePath: string, parameters?: string): string {
  if (!parameters) return basePath;
  return `${basePath}${parameters}`;
}

/**
 * Builds a page URL
 * @param slug - The page slug
 * @param parameters - Optional parameters
 * @returns The complete page URL
 */
export function buildPageUrl(slug: string, parameters?: string): string {
  const normalizedSlug = slug === '/' ? '' : slug;
  const basePath = `${LINK_TYPE_PREFIXES[LinkType.PAGE]}${normalizedSlug}`;
  return buildUrlWithParameters(basePath, parameters);
}

/**
 * Builds a resource URL
 * @param slug - The resource slug
 * @returns The complete resource URL
 */
export function buildResourceUrl(slug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.RESOURCE]}${slug}`;
}

/**
 * Builds a solution URL
 * @param categorySlug - The solution category slug
 * @param solutionSlug - The solution slug
 * @returns The complete solution URL
 */
export function buildSolutionUrl(categorySlug: string, solutionSlug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.SOLUTION]}${categorySlug}/${solutionSlug}`;
}

/**
 * Builds a solution category URL
 * @param categorySlug - The solution category slug
 * @returns The complete solution category URL
 */
export function buildSolutionCategoryUrl(categorySlug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.SOLUTION_CATEGORY]}${categorySlug}`;
}

/**
 * Builds a blog URL
 * @param slug - The blog post slug
 * @returns The complete blog URL
 */
export function buildBlogUrl(slug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.BLOG]}${slug}`;
}

/**
 * Builds a news URL
 * @param slug - The news article slug
 * @returns The complete news URL
 */
export function buildNewsUrl(slug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.NEWS]}${slug}`;
}

/**
 * Builds a webinar URL
 * @param slug - The webinar slug
 * @returns The complete webinar URL
 */
export function buildWebinarUrl(slug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.WEBINAR]}${slug}`;
}

/**
 * Builds an event URL
 * @param slug - The event slug
 * @param subSlug - Optional sub-event slug
 * @returns The complete event URL
 */
export function buildEventUrl(slug: string, subSlug?: string): string {
  const basePath = `${LINK_TYPE_PREFIXES[LinkType.EVENT]}${slug}`;
  return subSlug ? `${basePath}/${subSlug}` : basePath;
}

/**
 * Builds a case study URL
 * @param slug - The case study slug
 * @returns The complete case study URL
 */
export function buildCaseStudyUrl(slug: string): string {
  return `${LINK_TYPE_PREFIXES[LinkType.CASE_STUDY]}${slug}`;
}

/**
 * Builds an email URL
 * @param email - The email address
 * @returns The mailto URL
 */
export function buildEmailUrl(email: string): string {
  return `mailto:${email}`;
}

/**
 * Validates if a URL is external
 * @param url - The URL to check
 * @returns True if the URL is external
 */
export function isExternalUrl(url: string): boolean {
  try {
    const parsedUrl = new URL(url);
    return parsedUrl.protocol === 'http:' || parsedUrl.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * Gets link attributes for external links
 * @param url - The URL to check
 * @param openInNewTab - Whether to open in new tab
 * @returns Object with target and rel attributes if external
 */
export function getExternalLinkAttributes(url: string, openInNewTab?: boolean) {
  if (isExternalUrl(url) && openInNewTab) {
    return {
      target: '_blank',
      rel: 'noopener noreferrer'
    };
  }
  return {};
}
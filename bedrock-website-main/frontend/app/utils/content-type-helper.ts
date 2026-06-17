/**
 * Content type helper utilities for URL generation and type determination
 */

import {
  buildBlogUrl,
  buildNewsUrl,
  buildWebinarUrl,
  buildEventUrl,
  buildCaseStudyUrl,
  buildResourceUrl
} from './url-builder';

export type ContentType = 'article' | 'webinar' | 'event' | 'caseStudy' | 'collateral' | 'whitepaper' | 'ebook';
export type ArticleType = 'blog' | 'news';

/**
 * Determines the appropriate URL for a content item based on its type
 * @param contentType - The Sanity document type
 * @param slug - The content slug
 * @param articleType - For articles, whether it's blog or news
 * @param subSlug - For events, optional sub-event slug
 * @returns The appropriate URL for the content
 */
export function getContentUrl(
  contentType: ContentType,
  slug: string,
  articleType?: ArticleType | null,
  subSlug?: string
): string {
  switch (contentType) {
    case 'article':
      if (articleType === 'blog') {
        return buildBlogUrl(slug);
      } else if (articleType === 'news') {
        return buildNewsUrl(slug);
      }
      // Fallback to resources for unspecified article types
      return buildResourceUrl(slug);
    
    case 'webinar':
      return buildWebinarUrl(slug);
    
    case 'event':
      return buildEventUrl(slug, subSlug);
    
    case 'caseStudy':
      return buildCaseStudyUrl(slug);
    
    // Other content types stay under resources
    case 'collateral':
    case 'whitepaper':
    case 'ebook':
    default:
      return buildResourceUrl(slug);
  }
}

/**
 * Gets the display label for a content type
 * @param contentType - The Sanity document type
 * @param articleType - For articles, whether it's blog or news
 * @param webinarType - For webinars, whether it's upcoming or on-demand
 * @returns Human-readable label for the content type
 */
export function getContentTypeLabel(
  contentType: ContentType,
  articleType?: ArticleType | null,
  webinarType?: string | null
): string {
  switch (contentType) {
    case 'article':
      return articleType === 'news' ? 'News' : 'Blog Post';
    case 'collateral':
      return 'Collateral';
    case 'caseStudy':
      return 'Case Study';
    case 'whitepaper':
      return 'Whitepaper';
    case 'ebook':
      return 'Ebook';
    case 'webinar':
      return webinarType === 'upcoming' ? 'Upcoming Webinar' : 'On-Demand Webinar';
    case 'event':
      return 'Event';
    default:
      return 'Resource';
  }
}

/**
 * Determines if a content type should use the generic resources URL
 * @param contentType - The Sanity document type
 * @param articleType - For articles, whether it's blog or news
 * @returns True if the content should use /resources/ URL
 */
export function usesResourceUrl(
  contentType: ContentType,
  articleType?: ArticleType | null
): boolean {
  if (contentType === 'article' && !articleType) {
    return true;
  }
  
  return ['collateral', 'whitepaper', 'ebook'].includes(contentType);
}
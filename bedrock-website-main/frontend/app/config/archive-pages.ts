import type { Metadata } from 'next';

/**
 * Archive/Template Pages Configuration
 *
 * These are Next.js route-based pages (not CMS pages) that list content.
 * This config serves two purposes:
 * 1. Centralized metadata for Next.js pages (imported by page.tsx files)
 * 2. Virtual search results (injected by search hook for discoverability)
 *
 * Note: These are template pages and rarely change. Updates require code deployment.
 */

export interface ArchivePageConfig {
  // Virtual page identifier
  _id: string;
  _type: 'page';

  // Display data
  title: string;
  slug: string;
  excerpt: string;

  // Next.js metadata
  metadata: Metadata;

  // Search keywords for matching
  searchKeywords: readonly string[];
}

export const ARCHIVE_PAGES = {
  blog: {
    _id: 'virtual-blog',
    _type: 'page' as const,
    title: 'Blog',
    slug: 'blog',
    excerpt: 'Read our latest blog posts on cybersecurity trends, best practices, and industry insights.',
    metadata: {
      title: 'Blog | Insights and Analysis',
      description: 'Read our latest blog posts on cybersecurity trends, best practices, and industry insights.',
    },
    searchKeywords: ['blog', 'blogs', 'articles', 'posts', 'insights', 'analysis'],
  },

  news: {
    _id: 'virtual-news',
    _type: 'page' as const,
    title: 'News',
    slug: 'news',
    excerpt: 'Stay updated with the latest news and announcements in cybersecurity.',
    metadata: {
      title: 'News | Latest Updates',
      description: 'Stay updated with the latest news and announcements in cybersecurity.',
    },
    searchKeywords: ['news', 'updates', 'announcements', 'latest'],
  },

  caseStudies: {
    _id: 'virtual-case-studies',
    _type: 'page' as const,
    title: 'Case Studies',
    slug: 'case-studies',
    excerpt: 'Explore how organizations have transformed their cybersecurity posture with our solutions.',
    metadata: {
      title: 'Case Studies | Customer Success Stories',
      description: 'Explore how organizations have transformed their cybersecurity posture with our solutions.',
    },
    searchKeywords: ['case studies', 'case study', 'customer stories', 'success stories', 'customers'],
  },

  events: {
    _id: 'virtual-events',
    _type: 'page' as const,
    title: 'Events',
    slug: 'events',
    excerpt: 'Join us at upcoming cybersecurity events, conferences, and workshops around the world.',
    metadata: {
      title: 'Events | Conferences & Workshops',
      description: 'Join us at upcoming cybersecurity events, conferences, and workshops around the world.',
    },
    searchKeywords: ['events', 'event', 'conferences', 'workshops', 'meetups'],
  },

  webinars: {
    _id: 'virtual-webinars',
    _type: 'page' as const,
    title: 'Webinars',
    slug: 'webinars',
    excerpt: 'Join our webinars to learn about cybersecurity best practices, industry trends, and technology solutions.',
    metadata: {
      title: 'Webinars | Educational Sessions',
      description: 'Join our webinars to learn about cybersecurity best practices, industry trends, and technology solutions.',
    },
    searchKeywords: ['webinars', 'webinar', 'online sessions', 'virtual events', 'online events'],
  },

  resources: {
    _id: 'virtual-resources',
    _type: 'page' as const,
    title: 'Resources',
    slug: 'resources',
    excerpt: 'Browse our collection of articles, whitepapers, case studies, and other resources to help you succeed.',
    metadata: {
      title: 'Resources',
      description: 'Browse our collection of articles, whitepapers, case studies, and other resources to help you succeed.',
    },
    searchKeywords: ['resources', 'resource', 'library', 'content', 'materials'],
  },

  dataSecurity101: {
    _id: 'virtual-data-security-101',
    _type: 'page' as const,
    title: 'Data Security 101',
    slug: 'data-security-101',
    excerpt: 'Comprehensive glossary of data security terms and definitions. Learn key concepts in data protection, compliance, and security.',
    metadata: {
      title: 'Data Security Glossary - Essential Terms & Definitions',
      description: 'Comprehensive glossary of data security terms and definitions. Learn key concepts in data protection, compliance, and security.',
      openGraph: {
        title: 'Data Security Glossary',
        description: 'Explore essential data security terms and definitions in our comprehensive glossary.',
      },
    },
    searchKeywords: ['glossary', 'data security 101', 'security terms', 'definitions', 'learn', 'education'],
  },
} as const;

// Type-safe access to archive pages
export type ArchivePageKey = keyof typeof ARCHIVE_PAGES;

// Helper to get all archive pages as array (for search injection)
export function getAllArchivePages(): ArchivePageConfig[] {
  return Object.values(ARCHIVE_PAGES);
}

// Helper to find matching archive pages by query
export function findMatchingArchivePages(query: string): ArchivePageConfig[] {
  const normalizedQuery = query.toLowerCase().trim();

  return getAllArchivePages().filter((page) => {
    // Check if query matches any keyword
    return page.searchKeywords.some((keyword) =>
      keyword.includes(normalizedQuery) || normalizedQuery.includes(keyword)
    );
  });
}

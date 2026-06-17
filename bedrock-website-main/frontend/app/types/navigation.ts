/**
 * Navigation and link type definitions
 */

export enum LinkType {
  HREF = 'href',
  PAGE = 'page',
  RESOURCE = 'resource',
  RESOURCE_CATEGORY = 'resourceCategory',
  BLOG = 'blog',
  NEWS = 'news',
  WEBINAR = 'webinar',
  EVENT = 'event',
  CASE_STUDY = 'caseStudy',
  SOLUTION = 'solution',
  SOLUTION_CATEGORY = 'solutionCategory',
  EMAIL = 'email'
}

export const LINK_TYPE_PREFIXES = {
  [LinkType.PAGE]: '/',
  [LinkType.RESOURCE]: '/resources/',
  [LinkType.RESOURCE_CATEGORY]: '/resources/',
  [LinkType.BLOG]: '/blog/',
  [LinkType.NEWS]: '/news/',
  [LinkType.WEBINAR]: '/webinars/',
  [LinkType.EVENT]: '/events/',
  [LinkType.CASE_STUDY]: '/case-studies/',
  [LinkType.SOLUTION]: '/solutions/',
  [LinkType.SOLUTION_CATEGORY]: '/solutions/',
} as const;

export type LinkTypePrefix = typeof LINK_TYPE_PREFIXES[keyof typeof LINK_TYPE_PREFIXES];
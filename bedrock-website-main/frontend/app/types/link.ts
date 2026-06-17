/**
 * Extended Link type that includes solution link type
 * This extends the auto-generated Link type to include the solution field
 */

import { Link as BaseLink } from '../../sanity.types';
import { LinkType } from './navigation';

export interface ExtendedLink extends Omit<BaseLink, 'linkType' | 'solution' | 'solutionCategory'> {
  linkType?: LinkType | `${LinkType}`;
  solution?: {
    _ref: string;
    _type: "reference";
    _weak?: boolean;
    [key: string]: unknown;
  } | string;
  solutionCategory?: string;
  parameters?: string;
}

// Type guard to check if a link is an ExtendedLink
export function isExtendedLink(link: BaseLink | ExtendedLink): link is ExtendedLink {
  return 'linkType' in link && link.linkType === LinkType.SOLUTION;
}

// Type guard to check if a link has a valid LinkType
export function hasValidLinkType(link: any): link is ExtendedLink {
  return link && 'linkType' in link && Object.values(LinkType).includes(link.linkType);
}
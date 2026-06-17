import createImageUrlBuilder from '@sanity/image-url';
import { Link } from '@/sanity.types';
import { ExtendedLink } from '@/app/types/link';
import { QueryLink } from '@/app/components/marketing/callout-section/types';
import { LinkType, LINK_TYPE_PREFIXES } from '@/app/types/navigation';
import {
  buildPageUrl,
  buildResourceUrl,
  buildSolutionUrl,
  buildSolutionCategoryUrl,
  buildEmailUrl,
  buildUrlWithParameters,
} from '@/app/utils/url-builder';
import { dataset, projectId, studioUrl } from '@/sanity/lib/api';
import { createDataAttribute, CreateDataAttributeProps } from 'next-sanity';
import { getImageDimensions } from '@sanity/asset-utils';

const imageBuilder = createImageUrlBuilder({
  projectId: projectId || '',
  dataset: dataset || '',
});

export const urlForImage = (source: any) => {
  // Ensure that source image contains a valid reference
  if (!source?.asset?._ref) {
    return undefined;
  }

  const imageRef = source?.asset?._ref;
  const crop = source.crop;

  // get the image's og dimensions
  const { width, height } = getImageDimensions(imageRef);

  if (Boolean(crop)) {
    // compute the cropped image's area
    const croppedWidth = Math.floor(width * (1 - (crop.right + crop.left)));

    const croppedHeight = Math.floor(height * (1 - (crop.top + crop.bottom)));

    // compute the cropped image's position
    const left = Math.floor(width * crop.left);
    const top = Math.floor(height * crop.top);

    // gather into a url
    return imageBuilder
      ?.image(source)
      .rect(left, top, croppedWidth, croppedHeight)
      .auto('format');
  }

  return imageBuilder?.image(source).auto('format');
};

export function resolveOpenGraphImage(image: any, width = 1200, height = 627) {
  if (!image) return;
  const url = urlForImage(image)?.width(1200).height(627).fit('crop').url();
  if (!url) return;
  return { url, alt: image?.alt as string, width, height };
}

/**
 * Resolves a link object to a URL string based on its type
 * @param link - The link object containing type and reference information
 * @returns The resolved URL string or null if the link cannot be resolved
 *
 * @example
 * // Page link with parameters
 * linkResolver({ linkType: 'page', page: 'about', parameters: '#team' }) // '/about#team'
 *
 * // Solution link
 * linkResolver({ linkType: 'solution', solution: 'data-security' }) // '/solutions/data-security'
 */
export function linkResolver(
  link: Link | ExtendedLink | QueryLink | undefined
): string | null {
  if (!link) return null;

  // Handle undefined/null linkType gracefully to prevent build failures
  if (!link.linkType) {
    // Auto-detect href links for better UX when pasting links in portable text
    if (link.href) {
      link.linkType = 'href';
    } else {
      // Silently return null instead of breaking build
      return null;
    }
  }

  switch (link.linkType) {
    case 'url': // Handle 'url' as an alias for 'href'
    case LinkType.HREF:
      const urlValue = link.href || (link as any).url;
      if (!urlValue) {
        console.warn(`Link with type '${link.linkType}' has no URL value`, link);
        return null;
      }
      return urlValue;

    case LinkType.PAGE:
      if (link?.page && typeof link.page === 'string') {
        const parameters = (link as ExtendedLink).parameters;
        return buildPageUrl(link.page, parameters);
      }
      break;

    case LinkType.RESOURCE:
      if (link?.resource && typeof link.resource === 'string') {
        return buildResourceUrl(link.resource);
      }
      break;

    case LinkType.RESOURCE_CATEGORY:
      const resourcesBasePath = LINK_TYPE_PREFIXES[LinkType.RESOURCE_CATEGORY].slice(0, -1); // Remove trailing slash to get '/resources'
      const resourceParameters = (link as ExtendedLink).parameters;
      return buildUrlWithParameters(resourcesBasePath, resourceParameters);

    case LinkType.SOLUTION:
      const extendedLink = link as ExtendedLink;
      if (extendedLink?.solution && typeof extendedLink.solution === 'string' &&
          extendedLink?.solutionCategory && typeof extendedLink.solutionCategory === 'string') {
        return buildSolutionUrl(extendedLink.solutionCategory, extendedLink.solution);
      }
      break;

    case LinkType.SOLUTION_CATEGORY:
      if (link?.solutionCategory && typeof link.solutionCategory === 'string') {
        const solutionCategoryParameters = (link as ExtendedLink).parameters;
        const baseUrl = buildSolutionCategoryUrl(link.solutionCategory);
        return buildUrlWithParameters(baseUrl, solutionCategoryParameters);
      }
      break;

    case LinkType.EMAIL:
      if (link?.email && typeof link.email === 'string') {
        return buildEmailUrl(link.email);
      }
      break;

    case LinkType.BLOG:
      return LINK_TYPE_PREFIXES[LinkType.BLOG].slice(0, -1); // Remove trailing slash to get '/blog'

    case LinkType.NEWS:
      return LINK_TYPE_PREFIXES[LinkType.NEWS].slice(0, -1); // Remove trailing slash to get '/news'

    case LinkType.WEBINAR:
      return LINK_TYPE_PREFIXES[LinkType.WEBINAR].slice(0, -1); // Remove trailing slash to get '/webinars'

    case LinkType.EVENT:
      return LINK_TYPE_PREFIXES[LinkType.EVENT].slice(0, -1); // Remove trailing slash to get '/events'

    case LinkType.CASE_STUDY:
      return LINK_TYPE_PREFIXES[LinkType.CASE_STUDY].slice(0, -1); // Remove trailing slash to get '/case-studies'

    default:
      console.warn(`Unknown link type: ${link.linkType}`, link);
      return null;
  }

  return null;
}

type DataAttributeConfig = CreateDataAttributeProps &
  Required<Pick<CreateDataAttributeProps, 'id' | 'type' | 'path'>>;

export function dataAttr(config: DataAttributeConfig) {
  return createDataAttribute({
    projectId,
    dataset,
    baseUrl: studioUrl,
  }).combine(config);
}

export function getSanityImageUrl(image: any): string | null {
  if (!image?.asset?._ref) return null;

  // Extract the image ID from the Sanity reference
  const ref = image.asset._ref;
  const [, id, dimensions, format] =
    ref.match(/^image-([a-f\d]+)-(\d+x\d+)-(\w+)$/) || [];

  if (!id || !dimensions || !format) {
    console.warn('Invalid Sanity image reference:', ref);
    return null;
  }

  // Construct the Sanity CDN URL
  const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
  const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET || 'production';

  if (!projectId) {
    console.warn('NEXT_PUBLIC_SANITY_PROJECT_ID not found');
    return null;
  }

  return `https://cdn.sanity.io/images/${projectId}/${dataset}/${id}-${dimensions}.${format}`;
}

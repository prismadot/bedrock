"use client";

import { usePathname } from "next/navigation";
import { BreadcrumbItem } from "@/app/partials/breadcrumb/types";

/**
 * Smart breadcrumb generation using existing URL patterns and link resolver logic
 * Leverages existing architecture instead of external data fetching
 *
 * @param currentPageTitle - Optional custom title for the current page (e.g., from breadcrumbTitle field)
 */
export const useBreadcrumbs = (currentPageTitle?: string | null): BreadcrumbItem[] => {
  const pathname = usePathname();
  return generateBreadcrumbsFromPath(pathname, currentPageTitle);
};

/**
 * Generates breadcrumbs from pathname - only for detail/single pages
 * @param pathname - The current URL pathname
 * @param currentPageTitle - Optional custom title for the current page (overrides slug formatting)
 */
function generateBreadcrumbsFromPath(pathname: string, currentPageTitle?: string | null): BreadcrumbItem[] {
  const segments = pathname.split("/").filter(Boolean);

  // Only show breadcrumbs on detail pages
  if (!isDetailPage(segments)) {
    return [];
  }

  const breadcrumbs: BreadcrumbItem[] = [];

  // Handle different detail page patterns
  if (isResourceDetailPage(segments)) {
    // Resource detail: /blog/article-slug -> [Blog, Article Title]
    const categorySlug = segments[0];
    const resourceSlug = segments[1];

    breadcrumbs.push({
      slug: categorySlug,
      title: getResourceCategoryTitle(categorySlug),
      url: `/${categorySlug}`,
      isCurrentPage: false,
    });

    breadcrumbs.push({
      slug: resourceSlug,
      title: currentPageTitle || formatSlugToTitle(resourceSlug),
      url: undefined,
      isCurrentPage: true,
    });
  } else if (isSolutionDetailPage(segments)) {
    // Solution detail: /solutions/technology/aws -> [By Technology, AWS]
    const categorySlug = segments[1];
    const solutionSlug = segments[2];

    breadcrumbs.push({
      slug: categorySlug,
      title: getSolutionCategoryTitle(categorySlug),
      url: `/solutions/${categorySlug}`,
      isCurrentPage: false,
    });

    breadcrumbs.push({
      slug: solutionSlug,
      title: currentPageTitle || formatSlugToTitle(solutionSlug),
      url: undefined,
      isCurrentPage: true,
    });
  }

  return breadcrumbs;
}

/**
 * Check if the current path represents a detail/single page
 */
function isDetailPage(segments: string[]): boolean {
  return isResourceDetailPage(segments) || isSolutionDetailPage(segments);
}

/**
 * Check if this is a resource detail page (2 segments: category/slug)
 */
function isResourceDetailPage(segments: string[]): boolean {
  if (segments.length !== 2) return false;

  const resourceCategories = [
    "blog",
    "news",
    "case-studies",
    "webinars",
    "events",
    "resources",
  ];
  return resourceCategories.includes(segments[0]);
}

/**
 * Check if this is a solution detail page (3 segments: solutions/category/slug)
 */
function isSolutionDetailPage(segments: string[]): boolean {
  return segments.length === 3 && segments[0] === "solutions";
}

/**
 * Get title for resource categories
 */
function getResourceCategoryTitle(categorySlug: string): string {
  const titleMap: Record<string, string> = {
    blog: "Blog",
    news: "News",
    "case-studies": "Case Studies",
    webinars: "Webinars",
    events: "Events",
    resources: "Resources",
  };

  return titleMap[categorySlug] || formatSlugToTitle(categorySlug);
}

/**
 * Get title for solution categories
 */
function getSolutionCategoryTitle(categorySlug: string): string {
  const titleMap: Record<string, string> = {
    technology: "By Technology",
    "use-case": "By Use Case",
    industry: "By Industry",
    initiative: "By Initiative",
  };

  return titleMap[categorySlug] || formatSlugToTitle(categorySlug);
}

/**
 * Convert slug to readable title using smart formatting
 */
function formatSlugToTitle(slug: string): string {
  return slug
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

import type { Metadata } from "next";

import { sanityFetch } from "@/sanity/lib/live";
import { settingsQuery, getPageQuery } from "@/sanity/lib/queries";
import { PageBuilder } from "@/app/components/content/page-builder";
import { GetPageQueryResult } from "@/sanity.types";
import { NotFoundSection } from "@/app/components/marketing/not-found-section";

/**
 * Generate metadata for the home page.
 */
export async function generateMetadata(): Promise<Metadata> {
  const { data: page } = await sanityFetch({
    query: getPageQuery,
    params: { slug: "/" },
    // Metadata should never contain stega
    stega: false,
  });

  const metadata = page?.metadata;

  return {
    title: metadata?.title || page?.name || "Home",
    description: metadata?.description || undefined,
    openGraph: {
      title: metadata?.ogTitle || metadata?.title || page?.name || "Home",
      description: metadata?.ogDescription || metadata?.description || undefined,
      images: metadata?.ogImage?.asset?.url ? [
        {
          url: metadata.ogImage.asset.url,
          alt: metadata.ogImage.alt || metadata?.title || page?.name || "Home",
        }
      ] : undefined,
    },
    robots: {
      index: !metadata?.noIndex,
      follow: !metadata?.noIndex,
    },
  } satisfies Metadata;
}

export default async function Page() {
  const [{ data: settings }, { data: page }] = await Promise.all([
    sanityFetch({
      query: settingsQuery,
    }),
    sanityFetch({
      query: getPageQuery,
      params: { slug: "/" }
    }),
  ]);

  if (!page?._id) {
    return (
      <NotFoundSection 
        variant="general"
        title="Home Page Not Found"
        description="The home page content is not available. Please check back later or contact support."
        settings={settings}
      />
    );
  }

  // If page found, render using PageBuilder
  return (
    <PageBuilder page={page as GetPageQueryResult} />
  );
}
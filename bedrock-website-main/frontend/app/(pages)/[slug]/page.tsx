import type { Metadata } from "next";

import { PageBuilder } from "@/app/components/content/page-builder";
import { sanityFetch } from "@/sanity/lib/live";
import { getPageQuery, pagesSlugs, settingsQuery } from "@/sanity/lib/queries";
import { GetPageQueryResult } from "@/sanity.types";
import { NotFoundSection } from "@/app/components/marketing/not-found-section";

type Props = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate the static params for the page.
 * Learn more: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
 */
export async function generateStaticParams() {
  const { data } = await sanityFetch({
    query: pagesSlugs,
    // // Use the published perspective in generateStaticParams
    perspective: "published",
    stega: false,
  });
  return data;
}

/**
 * Generate metadata for the page.
 * Learn more: https://nextjs.org/docs/app/api-reference/functions/generate-metadata#generatemetadata-function
 */
export async function generateMetadata(props: Props): Promise<Metadata> {
  const params = await props.params;
  const { data: page } = await sanityFetch({
    query: getPageQuery,
    params,
    // Metadata should never contain stega
    stega: false,
  });

  const metadata = page?.metadata;

  return {
    title: metadata?.title || page?.name,
    description: metadata?.description || undefined,
    openGraph: {
      title: metadata?.ogTitle || metadata?.title || page?.name,
      description: metadata?.ogDescription || metadata?.description || undefined,
      images: metadata?.ogImage?.asset?.url ? [
        {
          url: metadata.ogImage.asset.url,
          alt: metadata.ogImage.alt || metadata?.title || page?.name,
        }
      ] : undefined,
    },
    robots: {
      index: !metadata?.noIndex,
      follow: !metadata?.noIndex,
    },
  } satisfies Metadata;
}

export default async function Page(props: Props) {
  const params = await props.params;
  const [{ data: page }, { data: settings }] = await Promise.all([
    sanityFetch({ query: getPageQuery, params }),
    sanityFetch({ query: settingsQuery }),
  ]);

  if (!page?._id) {
    return (
      <NotFoundSection
        variant="page"
        settings={settings}
      />
    );
  }

  return (
    <PageBuilder page={page as GetPageQueryResult} />
  );
}

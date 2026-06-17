import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { type PortableTextBlock } from "next-sanity";
import { LockClosedIcon } from '@heroicons/react/20/solid';
import { PortableText } from "@/app/components/content/portable-text";
import { GatedContent } from "@/app/components/content/gated-content";
import { DownloadButton } from "./components/download-button";
import { StructuredData } from "@/app/components/seo";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { HeadingSizeTypes, HeadingTagTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";
import { PersonalizedCallout } from "@/app/components/personalization/personalized-callout";
import { CoverImage } from "@/app/partials/cover-image";
import { sanityFetch } from "@/sanity/lib/live";
import { resourcePagesSlugs, resourceQuery, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";
import { Label, LabelColorTypes } from "@/app/partials/label";

type Props = {
  params: Promise<{ slug: string }>;
};

// Helper function to get subtype from resource based on its type
function getResourceSubtype(resource: any): string | undefined {
  switch (resource._type) {
    case 'article':
      return resource.articleType;
    case 'collateral':
      return resource.collateralType;
    default:
      return undefined;
  }
}

// Helper function to get content type display name
function getContentTypeLabel(type: string, subType?: string): string {
  const labels: Record<string, string> = {
    collateral: subType ? subType.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase()) : 'Collateral',
    whitepaper: 'Whitepaper',
    ebook: 'Ebook',
  };
  return labels[type] || type;
}

/**
 * Generate the static params for the page.
 */
export async function generateStaticParams() {
  const { data } = await sanityFetch({
    query: resourcePagesSlugs,
    perspective: "published",
    stega: false,
  });
  return data;
}

/**
 * Generate metadata for the page.
 */
export async function generateMetadata(
  props: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const params = await props.params;
  const { data: resource } = await sanityFetch({
    query: resourceQuery,
    params,
    stega: false,
  });
  const previousImages = (await parent).openGraph?.images || [];
  const ogImage = resolveOpenGraphImage(resource?.coverImage);
  const metadata = resource?.metadata;

  // Safely extract metadata with fallbacks
  const metaTitle = metadata?.title || resource?.title || '';
  const metaDescription = metadata?.description || resource?.excerpt || '';
  const ogTitle = (metadata as any)?.ogTitle || metaTitle;
  const ogDescription = (metadata as any)?.ogDescription || metaDescription;

  return {
    authors:
      resource?.author?.firstName && resource?.author?.lastName
        ? [{ name: `${resource.author.firstName} ${resource.author.lastName}` }]
        : [],
    title: metaTitle,
    description: metaDescription || undefined,
    openGraph: {
      title: ogTitle,
      description: ogDescription || undefined,
      images: metadata?.ogImage?.asset?.url ? [
        {
          url: metadata.ogImage.asset.url,
          alt: metadata.ogImage.alt || metaTitle,
        },
        ...previousImages
      ] : ogImage ? [ogImage, ...previousImages] : previousImages,
    },
    robots: {
      index: !metadata?.noIndex,
      follow: !metadata?.noIndex,
    },
  } satisfies Metadata;
}

export default async function ResourcePage(props: Props) {
  const params = await props.params;
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params }),
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource?._id) {
    return notFound();
  }

  // Get the appropriate subtype for display
  const subType = getResourceSubtype(resource);
  const contentTypeLabel = getContentTypeLabel(resource._type, subType);
  const universalCallout = settings?.universalCallout;

  // Component for right column content (form only)
  function RightColumnContent({ resource }: { resource: any }) {
    // If the resource is gated and has a form, show the form; after access, show success message
    if (resource.isGated && resource.gatedForm) {
      return (
        <GatedContent
          form={resource.gatedForm}
          resourceId={resource._id}
        >
          {/* After form submission, show success message in right column */}
          <div className="text-center p-8 text-gray-500">

          </div>
        </GatedContent>
      );
    }

    // If gated but no form, show gated indicator
    if (resource.isGated) {
      return (
        <div className="lg:bg-gray-50 lg:p-8 space-y-6">
          <div className="flex items-center justify-center h-96 text-gray-500">
            <div className="text-center">
              <LockClosedIcon className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <Text size={TextSizeTypes.BODY}>
                This content is gated but no form is configured
              </Text>
            </div>
          </div>
        </div>
      );
    }

    // For non-gated resources, show cover image if available
    if (resource.coverImage) {
      return (
        <div className="lg:bg-gray-50 lg:p-8 space-y-6">
          <CoverImage image={resource.coverImage} />
        </div>
      );
    }

    return null;
  }

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData article={resource} />

      {/* Two Column Layout */}
      <div className="bg-white text-brand-tertiary">
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-start">
            {/* Left Column - Content Info */}

            <div className="space-y-6">
              <Label className="" variant={LabelColorTypes.SECONDARY}>
                {contentTypeLabel}
              </Label>
              <Heading as={HeadingTagTypes.H1} size={HeadingSizeTypes.H2} className="">
                {resource.title}
              </Heading>
              {resource.excerpt && (
                <Text size={TextSizeTypes.LARGE_BODY}>
                  {resource.excerpt}
                </Text>
              )}

              {/* Additional Content */}
              {resource.content?.length && (
                <div className="flex flex-col mt-12">
                  <PortableText value={resource.content as PortableTextBlock[]} />
                </div>
              )}

              {/* Download Button - appears below content after form submission */}
              <DownloadButton resource={resource} />
            </div>

            {/* Right Column - Form or PDF */}
            <div>
              <RightColumnContent resource={resource} />

            </div>
          </div>

        </div>
      </div>

      {/* Personalized Callout Section - falls back to universal callout */}
      <PersonalizedCallout
        fallbackCallout={universalCallout?.enabled ? {
          heading: universalCallout.heading,
          buttonText: universalCallout.buttonText,
          buttonLink: universalCallout.buttonLink,
        } : undefined}
        maxCallouts={1}
      />
    </>
  );
}
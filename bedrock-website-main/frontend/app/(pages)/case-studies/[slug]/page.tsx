import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { type PortableTextBlock } from "next-sanity";
import { Suspense } from "react";

import { IntentAwareResources } from "@/app/components/personalization/intent-aware-resources";
import { GatedContent } from "@/app/components/content/gated-content";
import { PortableText } from "@/app/components/content/portable-text";
import { StructuredData } from "@/app/components/seo";
import { RecommendationErrorBoundary } from "@/app/components/error-boundary";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { HeadingSizeTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";
import { HeroBanner } from "@/app/components/marketing/hero-banner";
import { PersonalizedCallout } from "@/app/components/personalization/personalized-callout";
import { calculateReadingTime } from "@/lib/reading-time";
import { sanityFetch } from "@/sanity/lib/live";
import { resourceQuery, caseStudySlugs, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";


type Props = {
  params: Promise<{ slug: string }>;
};

// Case Study Content Component
function CaseStudyContent({ resource }: { resource: any }) {
  return (
    <div className="space-y-12">
      {resource.customer && (
        <div className="p-8">
          <Heading size={HeadingSizeTypes.H3} className="mb-4">Customer</Heading>
          <Text size={TextSizeTypes.BODY} className="">{resource.customer}</Text>
        </div>
      )}

      {resource.challenge && (
        <div>
          <Heading size={HeadingSizeTypes.H3} className="mb-4">The Challenge</Heading>
          <div className="prose prose-lg max-w-none">
            <PortableText value={resource.challenge as PortableTextBlock[]} />
          </div>
        </div>
      )}

      {resource.solution && (
        <div>
          <Heading size={HeadingSizeTypes.H3} className="mb-4">Our Solution</Heading>
          <div className="prose prose-lg max-w-none">
            <PortableText value={resource.solution as PortableTextBlock[]} />
          </div>
        </div>
      )}

      {resource.results && (
        <div>
          <Heading size={HeadingSizeTypes.H3} className="mb-4">Results</Heading>
          <div className="prose prose-lg max-w-none">
            <PortableText value={resource.results as PortableTextBlock[]} />
          </div>
        </div>
      )}

      {resource.metrics?.length > 0 && (
        <div className="bg-gradient-to-r from-emerald-50 to-emerald-50 p-8 border border-emerald-100">
          <Heading size={HeadingSizeTypes.H3} className="mb-6">Key Metrics</Heading>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {resource.metrics.map((metric: any, index: number) => (
              <div key={index} className="text-center">
                <div className="text-3xl font-bold text-emerald-600 mb-2">{metric.value}</div>
                <div className="">{metric.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {resource.testimonial && (
        <div className="bg-blue-50 p-8 border border-blue-100">
          <Heading size={HeadingSizeTypes.H3} className="mb-4">What Our Client Says</Heading>
          <blockquote className="text-lg italic mb-4">
            &ldquo;{resource.testimonial.quote}&rdquo;
          </blockquote>
          <div className="">
            — {resource.testimonial.author}, {resource.testimonial.role}
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Generate the static params for the page.
 */
export async function generateStaticParams() {
  const { data } = await sanityFetch({
    query: caseStudySlugs,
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

export default async function CaseStudyPage(props: Props) {
  const params = await props.params;
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params }),
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource?._id || resource._type !== 'caseStudy') {
    return notFound();
  }

  // Helper to extract plain text from BlockContent arrays
  function blockContentToText(blocks: any): string {
    if (!Array.isArray(blocks)) return '';
    return blocks
      .map((block: any) => typeof block.children !== 'undefined'
        ? block.children.map((child: any) => child.text).join('')
        : '')
      .join('\n');
  }

  // Calculate reading time
  const readingTime = calculateReadingTime(
    blockContentToText(resource.challenge) +
    blockContentToText(resource.solution) +
    blockContentToText(resource.results)
  );

  const author = resource.author as unknown as { firstName?: string; lastName?: string; } | undefined;

  // Get hero image with fallback priority: heroImage → fallbackImage
  const heroImage = (resource as any).heroImage || settings?.fallbackCoverImage;

  const universalCallout = settings?.universalCallout;

  // Build current page URL for sharing
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://bedrock.security'}/case-studies/${resource.slug}`;

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData article={resource} />

      {/* Hero Section */}
      <HeroBanner
        block={{
          heading: resource.title,
          subHeading: resource.excerpt || '',
          headingSize: HeadingSizeTypes.H1,
          backgroundImage: heroImage,
        }}
        index={0}
      />

      {/* Content Section */}
      <div className="bg-white text-brand-tertiary">
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
          {/* Main Content */}
          <div className="">
            {resource.isGated && resource.gatedForm ? (
              <GatedContent
                form={resource.gatedForm}
                resourceId={resource._id}
              >
                <CaseStudyContent resource={resource} />
              </GatedContent>
            ) : (
              <CaseStudyContent resource={resource} />
            )}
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

        {/* Related Content */}
        <div className="border-t border-gray-200">
          <div className="container mx-auto px-4 py-16 lg:py-24">
            <div className="max-w-7xl mx-auto">
              <RecommendationErrorBoundary
                fallbackContent={
                  <div className="text-center py-8">
                    <Heading size={HeadingSizeTypes.H3} className="mb-2">Related Content</Heading>
                    <Text size={TextSizeTypes.BODY}>Check out our other case studies in the sidebar.</Text>
                  </div>
                }
              >
                <Suspense fallback={<div className="animate-pulse h-64 rounded-lg" />}>
                  <IntentAwareResources skip={resource._id} limit={3} />
                </Suspense>
              </RecommendationErrorBoundary>

            </div>
          </div>
        </div>
      </div>
    </>
  );
}
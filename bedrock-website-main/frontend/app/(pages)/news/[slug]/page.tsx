import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { Avatar } from "@/app/partials/avatar";
import { IntentAwareResources } from "@/app/components/personalization/intent-aware-resources";
import { ArticleContent } from "@/app/components/content/article-content";
import { ArticleSidebar } from "@/app/components/content/article-sidebar";
import { StructuredData } from "@/app/components/seo";
import { RecommendationErrorBoundary } from "@/app/components/error-boundary";
import { SocialSharing } from "@/app/components/ui/social-sharing/social-sharing";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { HeadingSizeTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";
import { HeroBanner } from "@/app/components/marketing/hero-banner";
import { PersonalizedCallout } from "@/app/components/personalization/personalized-callout";
import { calculateReadingTime } from "@/lib/reading-time";
import { sanityFetch } from "@/sanity/lib/live";
import { resourceQuery, newsSlugs, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";
import { formatDate } from "@/lib/utils";
import { getResponsiveHeadingSize } from "@/app/utils/heading-helper";

type Props = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate the static params for the page.
 */
export async function generateStaticParams() {
  const { data } = await sanityFetch({
    query: newsSlugs,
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

export default async function NewsArticlePage(props: Props) {
  const params = await props.params;
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params }) as Promise<{ data: { content?: any; excerpt?: string; _id?: string; _type?: string; articleType?: string; isGated?: boolean; gatedForm?: any; author?: any; publishedAt?: string; title?: string; slug?: string; tags?: string[]; coverImage?: any; metadata?: any; heroImage?: any } }>,
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource?._id || resource._type !== 'article' || resource.articleType !== 'news') {
    return notFound();
  }

  // Calculate reading time from the actual content
  const readingTime = calculateReadingTime(resource.content);

  // Use excerpt for summary/subheading display
  const summary = resource.excerpt || '';

  // Get hero image with fallback priority: heroImage → fallbackImage
  const heroImage = (resource as any).heroImage || settings?.fallbackCoverImage;

  const universalCallout = settings?.universalCallout;

  // Build current page URL for sharing
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://bedrock.security'}/news/${resource.slug}`;

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData article={resource} />

      {/* Hero Section */}
      <HeroBanner
        block={{
          heading: resource.title || '',
          subHeading: summary || '',
          headingSize: getResponsiveHeadingSize(resource.title),
          backgroundImage: heroImage,
        }}
        index={0}
      />

      {/* Content Section */}
      <div className="bg-white text-brand-tertiary">
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <div className="relative">
            <div className="lg:grid lg:grid-cols-3 lg:gap-12">
              {/* Main Content */}
              <div className="lg:col-span-2">
                {/* Article Metadata */}
                <div className="mb-8 pb-6 border-b border-gray-200">
                  <div className="flex flex-wrap items-center gap-4 mb-4">
                    {resource.isGated && (
                      <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm">
                        <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                        Gated Content
                      </span>
                    )}

                    {resource.publishedAt && (
                      <span className="text-sm text-gray-600">
                        {formatDate(resource.publishedAt)}
                      </span>
                    )}

                    {resource.publishedAt && (
                      <span className="text-sm text-gray-600">|</span>
                    )}

                    <span className="text-sm text-gray-600">
                      {readingTime.text}
                    </span>
                  </div>

                  <div className="flex flex-col gap-4">
                    {/* Author and Date */}
                    <div className="flex items-center gap-4">
                      {resource.author?.firstName && resource.author?.lastName && (
                        <Avatar
                          person={resource.author}
                        />
                      )}
                    </div>

                    {/* Social Sharing */}
                    <SocialSharing
                      url={currentUrl}
                      title={resource.title || ''}
                      description={summary}
                    />
                  </div>
                </div>

                {/* Main Content */}
                <div className="">
                  <ArticleContent resource={resource} />
                </div>
              </div>

              {/* Sidebar */}
              <div className="lg:col-span-1 mt-12 lg:mt-0 space-y-8">
                <ArticleSidebar resource={resource} summary={summary} settings={settings} />
              </div>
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

      {/* Related Content */}
      {false && (
        <div className="border-t border-gray-200">
          <div className="container mx-auto px-4 py-16 lg:py-24">
            <div className="max-w-7xl mx-auto">
              <RecommendationErrorBoundary
                fallbackContent={
                  <div className="text-center py-8">
                    <Heading size={HeadingSizeTypes.H3} className="mb-2">Related Content</Heading>
                    <Text size={TextSizeTypes.BODY}>Check out our other news articles in the sidebar.</Text>
                  </div>
                }
              >
                <Suspense fallback={<div className="animate-pulse h-64 rounded-lg" />}>
                  <IntentAwareResources skip={resource._id || ''} limit={3} />
                </Suspense>
              </RecommendationErrorBoundary>

            </div>
          </div>
        </div>
      )}
    </>
  );
}
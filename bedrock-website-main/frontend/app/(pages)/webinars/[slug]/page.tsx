import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { type PortableTextBlock } from "next-sanity";
import Image from "next/image";

import VideoEmbed from "@/app/components/video-embed";
import { GatedContent } from "@/app/components/content/gated-content";
import { PortableText } from "@/app/components/content/portable-text";
import { StructuredData } from "@/app/components/seo";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { Button, ButtonColor, ButtonVariant, ButtonType } from "@/app/partials/button";
import { HeadingSizeTypes } from "@/app/partials/heading";
import { TextColorTypes, TextSizeTypes } from "@/app/partials/text/types";
import { PersonalizedCallout } from "@/app/components/personalization/personalized-callout";
import { sanityFetch } from "@/sanity/lib/live";
import { resourceQuery, webinarSlugs, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";
import { Link } from '@/sanity.types';
import { ExtendedLink } from '@/app/types/link';
import { formatDate } from "@/lib/utils";
import { Label, LabelColorTypes } from "@/app/partials/label";
import { SectionHeading } from "@/app/partials/section-heading";

type Props = {
  params: Promise<{ slug: string }>;
};

// Webinar Details Component (for public information)
function WebinarDetails({ resource }: { resource: any }) {
  const isUpcoming = (resource as any).webinarType === 'upcoming';
  const webinarDate = resource.scheduledAt;

  return (
    <div className="space-y-8">
      {webinarDate && (
        <div className="flex items-center gap-2">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>
            {isUpcoming ? 'Scheduled for: ' : 'Recorded: '}
            <strong>{formatDate(webinarDate, false)}</strong>
          </span>
        </div>
      )}

      {/* Presenter Profiles */}
      {resource.presenters && Array.isArray(resource.presenters) && resource.presenters.length > 0 && (
        <div className="space-y-4">
          <Heading size={HeadingSizeTypes.H4}>Meet the Presenters</Heading>
          <div className="grid gap-6">
            {resource.presenters.map((presenter: any, index: number) => (
              <div key={index} className="">
                <div className="flex items-start space-x-6">
                  {presenter.picture?.asset?.url && (
                    <div className="flex-shrink-0">
                      <Image
                        src={presenter.picture.asset.url}
                        alt={presenter.picture.alt || `${presenter.firstName} ${presenter.lastName}`}
                        width={64}
                        height={64}
                        className="w-14 h-14 rounded-full object-cover ring-4 ring-gray-100"
                      />
                    </div>
                  )}
                  <div className="flex-1 min-w-0 space-y-2">
                    <Heading size={HeadingSizeTypes.H6}>
                      {presenter.firstName} {presenter.lastName}
                    </Heading>
                    {(presenter.title || presenter.company) && (
                      <Text size={TextSizeTypes.BODY}>
                        {[presenter.title, presenter.company].filter(Boolean).join(' at ')}
                      </Text>
                    )}
                    {presenter.bio && (
                      <Text size={TextSizeTypes.BODY}>
                        {presenter.bio}
                      </Text>
                    )}
                  </div>
                </div>
              </div>
            ))}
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
    query: webinarSlugs,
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

export default async function WebinarPage(props: Props) {
  const params = await props.params;
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params }),
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource?._id || resource._type !== 'webinar') {
    return notFound();
  }


  const universalCallout = settings?.universalCallout;

  const webinarType = (resource as any).webinarType;
  const contentTypeLabel = webinarType === 'upcoming' ? 'Upcoming Webinar' : 'On-Demand Webinar';

  // Component for right column content (form or video)
  function RightColumnContent({ resource }: { resource: any }) {
    const videoUrl = resource.videoFile?.asset?.url;
    const videoFilename = resource.videoFile?.asset?.originalFilename;
    const isUpcoming = (resource as any).webinarType === 'upcoming';

    if (resource.isGated && resource.gatedForm) {
      return (
        <div className="lg:bg-gray-50 lg:p-8">
          <GatedContent
            form={resource.gatedForm}
            resourceId={resource._id}
          >
            {/* Show video after authentication */}
            {videoUrl && !isUpcoming && (
              <div className="space-y-4">
                <VideoEmbed
                  videoUrl={videoUrl}
                  title={resource.title}
                  filename={videoFilename}
                />
                <Button
                  href={videoUrl}
                  as={ButtonType.LINK}
                  color={ButtonColor.PRIMARY}
                  variant={ButtonVariant.SOLID}
                  download={videoFilename || 'webinar-recording'}
                  className="w-full"
                >
                  Download Recording
                </Button>
              </div>
            )}
          </GatedContent>
        </div>
      );
    }

    // If not gated and has video, show it directly
    if (videoUrl && !isUpcoming) {
      return (
        <div className="lg:bg-gray-50 lg:p-8 space-y-6">
          <VideoEmbed
            videoUrl={videoUrl}
            title={resource.title}
            filename={videoFilename}
          />
          <Button
            href={videoUrl}
            as={ButtonType.LINK}
            color={ButtonColor.PRIMARY}
            variant={ButtonVariant.SOLID}
            download={videoFilename || 'webinar-recording'}
            className="w-full"
          >
            Download Recording
          </Button>
        </div>
      );
    }

    // For upcoming webinars, show registration
    if (isUpcoming && resource.registrationUrl) {
      return (
        <div className="lg:bg-gray-50 lg:p-8 space-y-4">

          <SectionHeading
            heading="Register for this Webinar"
            subheading={`This webinar is scheduled for {resource.scheduledAt && formatDate(resource.scheduledAt, true)}`}
          />

          <a
            href={resource.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center px-6 py-3 bg-brand-primary text-white rounded-lg hover:bg-blue-700 transition-colors w-full justify-center"
          >
            <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Register Now
          </a>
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
            {/* Left Column - All Webinar Content */}
            <div className="space-y-8">
              {/* Header Info */}
              <div className="space-y-6">
                <Label variant={LabelColorTypes.SECONDARY} className="">
                  {contentTypeLabel}
                </Label>
                <Heading size={HeadingSizeTypes.H1} className="">
                  {resource.title}
                </Heading>

                <Text size={TextSizeTypes.LARGE_BODY}>
                  {resource.excerpt}
                </Text>
              </div>

              {/* Webinar Details */}
              <WebinarDetails resource={resource} />

              {/* Additional Content */}
              {resource.content?.length && (
                <div className="flex flex-col">
                  <Heading size={HeadingSizeTypes.H4}>About This Webinar</Heading>
                  <PortableText value={resource.content as PortableTextBlock[]} />
                </div>
              )}
            </div>

            {/* Right Column - Form or Video */}
            <div>
              <RightColumnContent resource={resource} />
            </div>
          </div>
        </div>
      </div >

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
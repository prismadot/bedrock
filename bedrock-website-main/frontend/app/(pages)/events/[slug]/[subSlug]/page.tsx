import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import { type PortableTextBlock } from "next-sanity";
import Image from "next/image";

import { PortableText } from "@/app/components/content/portable-text";
import { StructuredData } from "@/app/components/seo";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { HeadingSizeTypes, HeadingTagTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";
import { HeroSplit } from "@/app/components/marketing/hero-split/hero-split";
import { CalloutSection } from "@/app/components/marketing/callout-section";
import { sanityFetch } from "@/sanity/lib/live";
import { resourceQuery, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";
import { formatDate } from "@/lib/utils";
import FormComponent from '@/app/components/ui/form/form';
import { Button, ButtonColor, ButtonVariant } from '@/app/partials/button';

type Props = {
  params: Promise<{ slug: string; subSlug: string }>;
};

// Helper function to format location display
function formatLocation(location: any): string {
  if (!location) return 'TBD';

  if (location.type === 'virtual') {
    return location.virtualPlatform || 'Virtual Event';
  }

  if (location.type === 'hybrid') {
    const venue = location.venue || '';
    const virtual = location.virtualPlatform || '';
    return `${venue} + ${virtual}`.replace(/^\s*\+\s*|\s*\+\s*$/g, '') || 'Hybrid Event';
  }

  // In-person
  const parts = [location.venue, location.city, location.country].filter(Boolean);
  return parts.join(', ') || 'In-Person Event';
}

/**
 * Generate metadata for the page.
 */
export async function generateMetadata(
  props: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const params = await props.params;

  // Fetch the parent event
  const { data: resource } = await sanityFetch({
    query: resourceQuery,
    params: { slug: params.slug },
    stega: false,
  });

  if (!resource || resource._type !== 'event') {
    return {
      title: 'Event Not Found',
    };
  }

  // Find the sub-event
  const eventResource = resource as any;

  // If sub-event detail pages are disabled, prevent indexing
  if (eventResource.enableSubEventPages === false) {
    return {
      title: 'Event Not Found',
      robots: { index: false, follow: false },
    };
  }

  const subEvent = eventResource.subEvents?.find((event: any) => event.slug === params.subSlug);

  if (!subEvent) {
    return {
      title: 'Event Session Not Found',
    };
  }

  const previousImages = (await parent).openGraph?.images || [];
  const ogImage = resolveOpenGraphImage(subEvent?.coverImage);
  const metadata = subEvent?.metadata;

  // Safely extract metadata with fallbacks
  const metaTitle = metadata?.title || subEvent?.title || '';
  const metaDescription = metadata?.description || subEvent?.excerpt || '';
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

export default async function SubEventPage(props: Props) {
  const params = await props.params;

  // Fetch the parent event
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params: { slug: params.slug } }),
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource || resource._type !== 'event') {
    return notFound();
  }

  // Cast to any to bypass type conflicts
  const eventResource = resource as any;

  // If sub-event detail pages are disabled, return 404
  if (eventResource.enableSubEventPages === false) {
    return notFound();
  }

  // Runtime check for subEvents array
  if (!eventResource.subEvents || !Array.isArray(eventResource.subEvents)) {
    return notFound();
  }

  // Find the specific sub-event
  const subEvent = eventResource.subEvents.find((event: any) => event.slug === params.subSlug);

  if (!subEvent) {
    return notFound();
  }

  // Get hero image with fallback priority: heroImage → fallbackImage
  const heroImage = subEvent.coverImage || settings?.fallbackCoverImage;

  // Build current page URL for sharing
  const currentUrl = `${process.env.NEXT_PUBLIC_BASE_URL || 'https://bedrock.security'}/events/${params.slug}/${params.subSlug}`;

  const eventType = subEvent.eventType;
  const contentTypeLabel = eventType ? eventType.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Event Session';

  // Variables for content section
  const eventDate = subEvent.eventDate;
  const registrationUrl = subEvent.registrationUrl;
  const isUpcoming = eventDate && new Date(eventDate) > new Date();
  const eventLocation = formatLocation(subEvent.location || eventResource.location);

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData article={subEvent} />

      {/* Hero Section */}
      <HeroSplit
        block={{
          eyebrow: contentTypeLabel,
          heading: subEvent.title,
          subHeading: subEvent.excerpt || '',
          description: undefined,
          image: heroImage,
          backgroundImage: undefined,
          compact: false,
        }}
        index={0}
      />

      {/* Content Section - Split Layout */}
      <div className="bg-neutral-50 text-brand-tertiary">
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 xl:gap-16">
            {/* Left Column - Event Details */}
            <div className="space-y-8">
              {/* Basic Event Information */}
              <div className="space-y-4">
                <Heading size={HeadingSizeTypes.H3} className="mb-4">Event Details</Heading>

                {eventDate && (
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <Text size={TextSizeTypes.BODY}>
                      <strong>Start:</strong> {formatDate(eventDate, true)}
                    </Text>
                  </div>
                )}

                {subEvent.endDate && (
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <Text size={TextSizeTypes.BODY}>
                      <strong>End:</strong> {formatDate(subEvent.endDate, true)}
                    </Text>
                  </div>
                )}

                <div className="flex items-center space-x-3">
                  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <Text size={TextSizeTypes.BODY}>
                    <strong>Location:</strong> {eventLocation}
                  </Text>
                </div>

                {subEvent.eventType && (
                  <div className="flex items-center space-x-3">
                    <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 7h.01M7 3h5c.512.021 1.037.106 1.555.276 1.478.49 2.773 1.479 3.688 2.815a13.528 13.528 0 0 1 1.563 3.707c.16.546.246 1.113.246 1.694v.474c0 .537-.08 1.07-.235 1.588a12.504 12.504 0 0 1-1.4 3.36c-.86 1.283-2.087 2.284-3.493 2.85-.516.208-1.051.312-1.591.312H7c-.54 0-1.075-.104-1.591-.312-1.406-.566-2.633-1.567-3.493-2.85a12.504 12.504 0 0 1-1.4-3.36A6.481 6.481 0 0 1 .281 12v-.474c0-.581.086-1.148.246-1.694a13.528 13.528 0 0 1 1.563-3.707C3.005 4.785 4.3 3.796 5.778 3.306A6.47 6.47 0 0 1 7.333 3H7z" />
                    </svg>
                    <Text size={TextSizeTypes.BODY}>
                      <strong>Type:</strong> {subEvent.eventType.charAt(0).toUpperCase() + subEvent.eventType.slice(1).replace('-', ' ')}
                    </Text>
                  </div>
                )}
              </div>

              {/* Event Description */}
              {subEvent.content?.length > 0 && (
                <div>
                  <Heading size={HeadingSizeTypes.H3} className="mb-4">About This Event</Heading>
                  <div className="prose prose-lg max-w-none">
                    <PortableText value={subEvent.content as PortableTextBlock[]} />
                  </div>
                </div>
              )}

              {/* Speakers */}
              {subEvent.speakers?.length > 0 && (
                <div>
                  <Heading size={HeadingSizeTypes.H3} className="mb-6">Speakers</Heading>
                  <div className="space-y-6">
                    {subEvent.speakers.map((speaker: any, index: number) => (
                      <div key={index} className="flex items-center space-x-4">
                        {speaker.picture?.asset?.url && (
                          <Image
                            src={speaker.picture.asset.url}
                            alt={speaker.picture.alt || `${speaker.firstName} ${speaker.lastName}`}
                            width={64}
                            height={64}
                            className="w-16 h-16 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <Heading size={HeadingSizeTypes.H6} as={HeadingTagTypes.H4}>
                            {speaker.firstName} {speaker.lastName}
                          </Heading>
                          <Text size={TextSizeTypes.BODY} className="text-gray-600">{speaker.title}</Text>
                          <Text size={TextSizeTypes.SMALL_BODY} className="text-gray-500">{speaker.company}</Text>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Agenda */}
              {subEvent.agenda?.length > 0 && (
                <div>
                  <Heading size={HeadingSizeTypes.H3} className="mb-4">Agenda</Heading>
                  <div className="space-y-4">
                    {subEvent.agenda.map((item: any, index: number) => (
                      <div key={index} className="flex space-x-4 p-4 border-t-1 border-neutral-400">
                        {item.time && (
                          <div className="flex-shrink-0">
                            <span className="inline-block px-3 py-1 bg-gray-100 text-gray-700 font-mono text-sm">{item.time}</span>
                          </div>
                        )}
                        <div className="flex-1">
                          <Heading size={HeadingSizeTypes.H5} as={HeadingTagTypes.H4}>{item.title}</Heading>
                          {item.description && (
                            <Text size={TextSizeTypes.BODY} className="mt-1 text-gray-600">{item.description}</Text>
                          )}
                          {item.speaker && (
                            <Text size={TextSizeTypes.SMALL_BODY} className="mt-2 text-gray-500">
                              Speaker: {typeof item.speaker === 'string' ? item.speaker : `${item.speaker.firstName || ''} ${item.speaker.lastName || ''}`.trim()}
                            </Text>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column - Registration Form */}
            <div className="lg:sticky lg:top-8 lg:h-fit">
              <div className="bg-white p-8">
                {/* Registration Form */}
                {subEvent.gatedForm ? (
                  <FormComponent
                    heading="Register for This Event"
                    description="Fill out the form below to register for this event."
                    layout="minimal"
                    formReference={subEvent.gatedForm}
                    showLabels={true}
                  />
                ) : (
                  <div className="space-y-4">
                    <Heading size={HeadingSizeTypes.H3} className="mb-4">
                      Register for This Event
                    </Heading>
                  </div>
                )}

                {/* Alternative registration URL if available */}
                {registrationUrl && (
                  <div className="mt-6 pt-6">
                    <Button
                      href={registrationUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      color={ButtonColor.PRIMARY}
                      variant={ButtonVariant.OUTLINE}
                      className="w-full"
                    >
                      Event Registration
                    </Button>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Universal Callout Section */}
      {(() => {
        const callout = settings?.universalCallout as any;
        if (callout?.enabled) {
          return (
            <CalloutSection
              block={{
                heading: callout.heading || '',
                cta: {
                  enabled: true,
                  text: callout.buttonText || '',
                  link: callout.buttonLink,
                  color: 'light',
                  variant: 'solid',
                } as any,
              }}
              index={0}
            />
          );
        }
        return null;
      })()}
    </>
  );
}

/**
 * Generate the static params for the page.
 * We need to find all events with sub-events
 */
export async function generateStaticParams() {
  // For now, return empty array to use dynamic routing
  // In production, you'd want to query all events and their sub-events
  return [];
}
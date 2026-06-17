import type { Metadata, ResolvingMetadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { type PortableTextBlock } from "next-sanity";
import Image from "next/image";
import { LockClosedIcon } from '@heroicons/react/20/solid';

import { GatedContent } from "@/app/components/content/gated-content";
import { PortableText } from "@/app/components/content/portable-text";
import { StructuredData } from "@/app/components/seo";
import { Heading } from "@/app/partials/heading/heading";
import { Label } from "@/app/partials/label";
import { Text } from "@/app/partials/text/text";
import { Button, ButtonColor, ButtonVariant, ButtonType } from "@/app/partials/button";
import { HeadingSizeTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";
import { HeroBanner } from "@/app/components/marketing/hero-banner";
import { PersonalizedCallout } from "@/app/components/personalization/personalized-callout";
import { sanityFetch } from "@/sanity/lib/live";
import { resourceQuery, eventSlugs, settingsQuery } from "@/sanity/lib/queries";
import { resolveOpenGraphImage } from "@/sanity/lib/utils";
import { formatDate } from "@/lib/utils";

type Props = {
  params: Promise<{ slug: string }>;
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

// Sub-Event Card Component for Multi Events
function SubEventCard({ subEvent, parentSlug, index, enableDetailPages = true }: { subEvent: any; parentSlug: string; index: number; enableDetailPages?: boolean }) {
  const isUpcoming = subEvent.eventDate && new Date(subEvent.eventDate) > new Date();
  const eventLocation = formatLocation(subEvent.location);
  const isEven = index % 2 === 0;

  // Image Component
  const imageSection = subEvent.coverImage?.asset?.url && (
    <div className="w-full md:w-1/2 aspect-[4/3] md:aspect-auto md:h-full overflow-hidden">
      <Image
        src={subEvent.coverImage.asset.url}
        alt={subEvent.coverImage.alt || subEvent.title}
        width={600}
        height={400}
        className="w-full h-full object-cover"
      />
    </div>
  );

  // Content Component
  const contentSection = (
    <div className={`w-full md:w-1/2 flex flex-col justify-start ${isEven ? 'pl-8 pb-8' : 'pr-8 pb-8'}`}>
      <div className="flex items-center gap-2 mb-4">
        <Label className="inline-flex items-center">
          {subEvent.eventType?.charAt(0).toUpperCase() + subEvent.eventType?.slice(1).replace('-', ' ') || 'Event'}
        </Label>

      </div>

      {enableDetailPages ? (
        <Link href={`/events/${parentSlug}/${subEvent.slug}`} className="block hover:text-brand-primary transition-colors mb-3">
          <Heading size={HeadingSizeTypes.H3} className="line-clamp-3">
            {subEvent.title}
          </Heading>
        </Link>
      ) : (
        <Heading size={HeadingSizeTypes.H3} className="line-clamp-3 mb-3">
          {subEvent.title}
        </Heading>
      )}

      {subEvent.excerpt && (
        <Text size={TextSizeTypes.BODY} className="mb-6 line-clamp-3 text-gray-600">
          {subEvent.excerpt}
        </Text>
      )}

      <div className="space-y-3 mb-6">
        {subEvent.eventDate && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span><strong>Start:</strong> {formatDate(subEvent.eventDate, true)}</span>
          </div>
        )}

        {subEvent.endDate && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span><strong>End:</strong> {formatDate(subEvent.endDate, true)}</span>
          </div>
        )}

        <div className="flex items-center gap-3 text-sm text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{eventLocation}</span>
        </div>

        {subEvent.speakers?.length > 0 && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>
              {subEvent.speakers.map((s: any) => `${s.firstName || ''} ${s.lastName || ''}`).filter((name: string) => name.trim()).join(', ')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {subEvent.registrationUrl && isUpcoming && (
          <Button
            href={subEvent.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            as={ButtonType.LINK}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Register
          </Button>
        )}

        {enableDetailPages && (
          subEvent.isGated && subEvent.gatedForm ? (
            <Button
              href={`/events/${parentSlug}/${subEvent.slug}`}
              color={ButtonColor.LIGHT}
              variant={ButtonVariant.OUTLINE}
              as={ButtonType.LINK}
            >
              <LockClosedIcon className="w-4 h-4 mr-2" />
              Access Content
            </Button>
          ) : (
            <Button
              href={`/events/${parentSlug}/${subEvent.slug}`}
              color={ButtonColor.LIGHT}
              variant={ButtonVariant.OUTLINE}
              as={ButtonType.LINK}
            >
              View Details
            </Button>
          )
        )}
      </div>
    </div>
  );

  // Mobile content section (without top padding)
  const mobileContentSection = (
    <div className="w-full lg:p-8 pt-6 flex flex-col justify-center">
      <div className="flex items-center gap-2 mb-4">
        <Label className="inline-flex items-center">
          {subEvent.eventType?.charAt(0).toUpperCase() + subEvent.eventType?.slice(1).replace('-', ' ') || 'Event'}
        </Label>

      </div>

      {enableDetailPages ? (
        <Link href={`/events/${parentSlug}/${subEvent.slug}`} className="block hover:text-brand-primary transition-colors mb-3">
          <Heading size={HeadingSizeTypes.H3} className="line-clamp-2">
            {subEvent.title}
          </Heading>
        </Link>
      ) : (
        <Heading size={HeadingSizeTypes.H3} className="line-clamp-2 mb-3">
          {subEvent.title}
        </Heading>
      )}

      {subEvent.excerpt && (
        <Text size={TextSizeTypes.BODY} className="mb-6 line-clamp-3 text-gray-600">
          {subEvent.excerpt}
        </Text>
      )}

      <div className="space-y-3 mb-6">
        {subEvent.eventDate && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span><strong>Start:</strong> {formatDate(subEvent.eventDate, true)}</span>
          </div>
        )}

        {subEvent.endDate && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span><strong>End:</strong> {formatDate(subEvent.endDate, true)}</span>
          </div>
        )}

        <div className="flex items-center gap-3 text-sm text-gray-600">
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>{eventLocation}</span>
        </div>

        {subEvent.speakers?.length > 0 && (
          <div className="flex items-center gap-3 text-sm text-gray-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
            <span>
              {subEvent.speakers.map((s: any) => `${s.firstName || ''} ${s.lastName || ''}`).filter((name: string) => name.trim()).join(', ')}
            </span>
          </div>
        )}
      </div>

      <div className="flex flex-wrap gap-3">
        {subEvent.registrationUrl && isUpcoming && (
          <Button
            href={subEvent.registrationUrl}
            target="_blank"
            rel="noopener noreferrer"
            as={ButtonType.LINK}
          >
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
            </svg>
            Register
          </Button>
        )}

        {enableDetailPages && (
          subEvent.isGated && subEvent.gatedForm ? (
            <Button
              href={`/events/${parentSlug}/${subEvent.slug}`}
              color={ButtonColor.LIGHT}
              variant={ButtonVariant.OUTLINE}
              as={ButtonType.LINK}
            >
              <LockClosedIcon className="w-4 h-4 mr-2" />
              Access Content
            </Button>
          ) : (
            <Button
              href={`/events/${parentSlug}/${subEvent.slug}`}
              color={ButtonColor.LIGHT}
              variant={ButtonVariant.OUTLINE}
              as={ButtonType.LINK}
            >
              View Details
            </Button>
          )
        )}
      </div>
    </div>
  );

  return (
    <div className="overflow-hidden">
      {/* Mobile: Always image on top */}
      <div className="flex flex-col md:hidden">
        {imageSection}
        {mobileContentSection}
      </div>

      {/* Desktop: Alternating layout */}
      <div className="hidden md:flex md:min-h-96">
        {isEven ? (
          <>
            {imageSection}
            {contentSection}
          </>
        ) : (
          <>
            {contentSection}
            {imageSection}
          </>
        )}
      </div>
    </div>
  );
}

// Unified Event Content Component
function EventContent({ resource }: { resource: any }) {
  const eventDate = resource.eventDate;
  const endDate = resource.endDate;
  const registrationUrl = resource.registrationUrl;
  const isUpcoming = eventDate && new Date(eventDate) > new Date();
  const isMultiEvent = resource.eventStructure === 'multi';

  // Get the appropriate display type/category
  const displayType = isMultiEvent
    ? resource.multiEventCategory?.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Multi Event'
    : resource.eventType?.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) || 'Event';

  return (
    <div className="space-y-8">


      {/* Main Event Information */}
      {false && (
        <div className={`p-8 border ${isUpcoming ? 'bg-gradient-to-r from-indigo-50 to-purple-50 border-indigo-100' : 'bg-gradient-to-r from-gray-50 to-slate-50 border-gray-100'}`}>
          <div className="flex items-center justify-between mb-6">
            <div>
              <Heading size={HeadingSizeTypes.H3} className="mb-2">
                {isUpcoming ? `Upcoming ${displayType}` : `Past ${displayType}`}
                {isMultiEvent && (
                  <span className="ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full bg-purple-100 text-purple-800">
                    {resource.subEvents?.length || 0} Events
                  </span>
                )}
              </Heading>
              {eventDate && (
                <Text size={TextSizeTypes.BODY}>
                  <strong>Start:</strong> {formatDate(eventDate, true)}
                </Text>
              )}
              {endDate && (
                <Text size={TextSizeTypes.BODY}>
                  <strong>End:</strong> {formatDate(endDate, true)}
                </Text>
              )}
              {resource.location && (
                <Text size={TextSizeTypes.BODY}>
                  <strong>Location:</strong> {formatLocation(resource.location)}
                </Text>
              )}
              {!isMultiEvent && resource.capacity && (
                <Text size={TextSizeTypes.BODY}>
                  <strong>Capacity:</strong> {resource.capacity} attendees
                </Text>
              )}
            </div>
            <svg className={`w-12 h-12 ${isUpcoming ? 'text-indigo-600' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>

          {/* Registration for single events */}
          {!isMultiEvent && registrationUrl && isUpcoming && (
            <Button
              href={registrationUrl}
              target="_blank"
              rel="noopener noreferrer"
              as={ButtonType.LINK}
            >
              <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
              </svg>
              Register Now
            </Button>
          )}
        </div>
      )}

      {/* Sub-Events for Multi Events */}
      {
        isMultiEvent && resource.subEvents?.length > 0 && (
          <div className="space-y-8 lg:space-y-12">
            {resource.subEvents.map((subEvent: any, index: number) => (
              <SubEventCard
                key={subEvent.slug || index}
                subEvent={subEvent}
                parentSlug={resource.slug}
                index={index}
                enableDetailPages={resource.enableSubEventPages !== false}
              />
            ))}
          </div>
        )
      }

      {/* Agenda for Single Events */}
      {
        !isMultiEvent && resource.agenda?.length > 0 && (
          <div>
            <Heading size={HeadingSizeTypes.H3} className="mb-4">Agenda</Heading>
            <div className="border border-gray-200 divide-y">
              {resource.agenda.map((item: any, index: number) => (
                <div key={index} className="px-6 py-4 flex justify-between items-start">
                  <div>
                    <Heading size={HeadingSizeTypes.H4}>{item.title}</Heading>
                    {item.description && (
                      <Text size={TextSizeTypes.BODY} className="mt-1">{item.description}</Text>
                    )}
                    {item.speaker && (
                      <Text size={TextSizeTypes.SMALL_BODY} className="mt-1">
                        Speaker: {typeof item.speaker === 'string' ? item.speaker : `${item.speaker.firstName || ''} ${item.speaker.lastName || ''}`.trim()}
                      </Text>
                    )}
                  </div>
                  {item.time && (
                    <span className="font-mono">{item.time}</span>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      }

      {/* Speakers for Single Events */}
      {
        !isMultiEvent && resource.speakers?.length > 0 && (
          <div>
            <Heading size={HeadingSizeTypes.H3} className="mb-4">Speakers</Heading>
            <div className="grid gap-4 md:grid-cols-2">
              {resource.speakers.map((speaker: any, index: number) => (
                <div key={index} className="flex items-center space-x-4 p-4 rounded-lg border border-gray-200">
                  {speaker.picture?.asset?.url && (
                    <Image
                      src={speaker.picture.asset.url}
                      alt={speaker.picture.alt || `${speaker.firstName} ${speaker.lastName}`}
                      width={48}
                      height={48}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <Heading size={HeadingSizeTypes.H4}>
                      {speaker.firstName} {speaker.lastName}
                    </Heading>
                    {speaker.title && (
                      <Text size={TextSizeTypes.SMALL_BODY}>{speaker.title}</Text>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      }

      {/* Sponsors */}
      {
        resource.sponsors?.length > 0 && (
          <div>
            <Heading size={HeadingSizeTypes.H3} className="mb-4">Sponsors</Heading>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              {resource.sponsors.map((sponsor: any, index: number) => (
                <div key={index} className="lg:text-center">
                  {sponsor.logo?.asset?.url && (
                    <Image
                      src={sponsor.logo.asset.url}
                      alt={sponsor.name}
                      width={64}
                      height={64}
                      className="h-16 w-auto mx-auto mb-2"
                    />
                  )}
                  <Text size={TextSizeTypes.SMALL_BODY}>{sponsor.name}</Text>
                  {sponsor.tier && (
                    <Text size={TextSizeTypes.CAPTION} className="capitalize">{sponsor.tier} Sponsor</Text>
                  )}
                </div>
              ))}
            </div>
          </div>
        )
      }

      {/* Additional Content */}
      {
        resource.content?.length > 0 && (
          <div className="prose prose-lg max-w-none">
            <PortableText value={resource.content as PortableTextBlock[]} />
          </div>
        )
      }
    </div >
  );
}

/**
 * Generate the static params for the page.
 */
export async function generateStaticParams() {
  const { data } = await sanityFetch({
    query: eventSlugs,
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

export default async function EventPage(props: Props) {
  const params = await props.params;
  const [{ data: resource }, { data: settings }] = await Promise.all([
    sanityFetch({ query: resourceQuery, params }),
    sanityFetch({ query: settingsQuery })
  ]);

  if (!resource?._id || resource._type !== 'event') {
    return notFound();
  }

  // Get hero image with fallback priority: heroImage → fallbackImage
  const heroImage = (resource as any).heroImage || settings?.fallbackCoverImage;

  const universalCallout = settings?.universalCallout;

  const eventType = (resource as any).eventType;
  const contentTypeLabel = eventType ? eventType.replace('-', ' ').replace(/\b\w/g, (l: string) => l.toUpperCase()) : 'Event';

  return (
    <>
      {/* Structured Data for SEO */}
      <StructuredData article={resource} />

      {/* Hero Section */}
      <HeroBanner
        block={{
          eyebrow: contentTypeLabel,
          heading: resource.title,
          subHeading: resource.excerpt || '',
          headingSize: HeadingSizeTypes.H1,
          backgroundImage: heroImage,
          breadcrumbTitle: resource.breadcrumbTitle,
        }}
        index={0}
      />

      {/* Content Section */}
      <div className="bg-white text-brand-tertiary">
        <div className="container mx-auto py-16 px-4 sm:px-6 lg:px-8">
          <div className="relative">

            {/* Main Content */}
            <div>
              {/* Event Metadata */}
              <div className="mb-8">
                <div className="flex flex-wrap items-center gap-4 mb-4">
                  {resource.isGated && (
                    <span className="inline-flex items-center px-3 py-1 rounded-full bg-blue-100 text-blue-800 text-sm">
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                      </svg>
                      Gated Content
                    </span>
                  )}
                </div>
              </div>

              {/* Main Content */}
              <div className="">
                {resource.isGated && resource.gatedForm ? (
                  <GatedContent
                    form={resource.gatedForm}
                    resourceId={resource._id}
                  >
                    <EventContent resource={resource} />
                  </GatedContent>
                ) : (
                  <EventContent resource={resource} />
                )}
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
    </>
  );
}
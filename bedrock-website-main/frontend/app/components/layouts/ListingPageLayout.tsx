import { Suspense } from 'react';
import { Container } from '@/app/partials/container';
import { ResourceCategoryNavigation } from '@/app/components/resources/resource-type-filter';
import { FilteredResourcesList } from '@/app/components/resources/filtered-resources-list';
import { ButtonColor } from '@/app/partials/tag/types';
import { HeroBanner } from '@/app/components/marketing/hero-banner';
import { CalloutSection } from '@/app/components/marketing/callout-section';
import { HeadingSizeTypes } from '@/app/partials/heading';
import { NotFoundSection } from '@/app/components/marketing/not-found-section';

export interface ListingPageLayoutProps {
  pageType: 'blog' | 'news' | 'webinars' | 'events' | 'case-studies' | 'resources';
  resources: any[];
  settings?: any;
}

// Page configurations
const pageConfig = {
  blog: {
    title: 'Blog',
    description: 'Insights, analysis, and thought leadership from our team',
  },
  news: {
    title: 'News',
    description: 'Latest updates and announcements from the cybersecurity world',
  },
  webinars: {
    title: 'Webinars',
    description: 'Educational sessions on cybersecurity trends and best practices',
  },
  events: {
    title: 'Events',
    description: 'Join us at conferences, workshops, and meetups',
  },
  'case-studies': {
    title: 'Case Studies',
    description: 'Real-world success stories from our customers',
  },
  resources: {
    title: 'Resources',
    description: 'Browse our collection of articles, whitepapers, case studies, and other resources to help you succeed.',
  },
};

export function ListingPageLayout({
  pageType,
  resources,
  settings,
}: ListingPageLayoutProps) {

  // If no resources, show not found section
  if (!resources || resources.length === 0) {
    return (
      <NotFoundSection
        variant="resources"
        settings={settings}
      />
    );
  }

  // Get page configuration
  const config = pageConfig[pageType];

  // Show category navigation on all listing pages
  const showCategoryNavigation = true;

  return (
    <>
      {/* Hero Banner Section */}
      <HeroBanner
        block={{
          heading: config.title,
          subHeading: config.description,
          headingSize: HeadingSizeTypes.H1,
          backgroundImage: settings?.fallbackCoverImage,
          compact: true,
        }}
        index={0}
      />

      <Container className="mt-8">
        {/* Resource Category Navigation - Show on all listing pages */}
        {showCategoryNavigation && (
          <Suspense fallback={<div className='animate-pulse h-12 rounded-lg' />}>
            <ResourceCategoryNavigation
              resources={resources}
              variant={ButtonColor.LIGHT}
              currentPageType={pageType}
            />
          </Suspense>
        )}

        {/* Filtered Resources List */}
        <Suspense fallback={<div className='animate-pulse h-64 rounded-lg' />}>
          <FilteredResourcesList resources={resources} pageType={pageType} />
        </Suspense>
      </Container>

      {/* Universal Callout Section */}
      {settings?.universalCallout?.enabled && (
        <CalloutSection
          block={{
            heading: settings.universalCallout.heading,
            cta: {
              enabled: true,
              text: settings.universalCallout.buttonText,
              link: settings.universalCallout.buttonLink,
              color: 'light',
              variant: 'solid',
            } as any,
          }}
          index={0}
        />
      )}
    </>
  );
}
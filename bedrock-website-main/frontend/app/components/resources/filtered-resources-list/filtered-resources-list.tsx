'use client';

import { useSearchParams } from 'next/navigation';
import { useMemo } from 'react';
import { ResourceCard } from '@/app/components/resources/resource-cards/resource-card';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { Grid } from '@/app/partials/grid';

interface FilteredResourcesListProps {
  resources: any[];
  pageType?: 'blog' | 'news' | 'webinars' | 'events' | 'case-studies' | 'resources';
}

interface ResourceSection {
  title: string;
  resources: any[];
}

export function FilteredResourcesList({
  resources,
  pageType,
}: FilteredResourcesListProps) {
  const searchParams = useSearchParams();
  const selectedType = searchParams.get('type');

  const resourceSections = useMemo(() => {
    // If a specific type is selected, filter and show only that type
    if (selectedType) {
      const filteredResources = resources.filter((resource) => {
        const { _type, articleType, collateralType, webinarType, eventType } =
          resource;

        switch (selectedType) {
          case 'blog':
            return _type === 'article' && articleType !== 'news';
          case 'news':
            return _type === 'article' && articleType === 'news';
          case 'collateral':
            return _type === 'collateral';
          case 'caseStudy':
            return _type === 'caseStudy';
          case 'whitepaper':
            return _type === 'whitepaper';
          case 'ebook':
            return _type === 'ebook';
          case 'webinar':
            return _type === 'webinar';
          case 'event':
            return _type === 'event';
          default:
            // Handle collateral subtypes and event subtypes
            if (_type === 'collateral' && collateralType === selectedType) {
              return true;
            }
            if (_type === 'event' && eventType === selectedType) {
              return true;
            }
            return false;
        }
      });

      return [
        {
          title: getTypeLabel(selectedType),
          resources: filteredResources,
        },
      ];
    }

    // Otherwise, organize resources into sections
    const sections: ResourceSection[] = [];

    // 1. White papers, case studies and ebooks
    const researchResources = resources.filter((resource) => {
      const { _type } = resource;
      return (
        _type === 'whitepaper' ||
        _type === 'caseStudy' ||
        _type === 'ebook'
      );
    });

    if (researchResources.length > 0) {
      sections.push({
        title: 'White Papers, Case Studies & Ebooks',
        resources: researchResources,
      });
    }

    // 2. Collateral
    const collateralResources = resources.filter((resource) => {
      return resource._type === 'collateral';
    });

    if (collateralResources.length > 0) {
      sections.push({
        title: 'Collateral',
        resources: collateralResources,
      });
    }

    // 3. Events
    const eventResources = resources.filter((resource) => {
      return resource._type === 'event';
    });

    if (eventResources.length > 0) {
      sections.push({
        title: 'Events',
        resources: eventResources,
      });
    }

    // 4. Webinars
    const webinarResources = resources.filter((resource) => {
      return resource._type === 'webinar';
    });

    if (webinarResources.length > 0) {
      sections.push({
        title: 'Webinars',
        resources: webinarResources,
      });
    }

    // 5. Blogs
    const blogResources = resources.filter((resource) => {
      const { _type, articleType } = resource;
      return _type === 'article' && articleType !== 'news';
    });

    if (blogResources.length > 0) {
      sections.push({
        title: 'Blog Posts',
        resources: blogResources,
      });
    }

    // 6. News articles
    const newsResources = resources.filter((resource) => {
      const { _type, articleType } = resource;
      return _type === 'article' && articleType === 'news';
    });

    if (newsResources.length > 0) {
      sections.push({
        title: 'News Articles',
        resources: newsResources,
      });
    }

    return sections;
  }, [resources, selectedType]);

  const totalResourceCount = resourceSections.reduce(
    (total, section) => total + section.resources.length,
    0
  );

  if (totalResourceCount === 0) {
    return (
      <div className='text-center py-12'>
        <div className='mx-auto max-w-md'>
          <svg
            className='mx-auto h-12 w-12'
            fill='none'
            stroke='currentColor'
            viewBox='0 0 24 24'
          >
            <path
              strokeLinecap='round'
              strokeLinejoin='round'
              strokeWidth={1}
              d='M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z'
            />
          </svg>
          <Heading as={HeadingTagTypes.H3}
            size={HeadingSizeTypes.H4}
            className='mt-4'
           animationPreset="text.slideUp">
            No resources found
          </Heading>
          <Text className='mt-2' animationPreset="text.fadeIn">
            We couldn&apos;t find any resources matching your selected filter.
            Try selecting a different content type.
          </Text>
        </div>
      </div>
    );
  }

  const renderResourceBlurb = (title: string, sectionIndex: number) => {
    return (
      <div className='flex flex-col gap-6' key={sectionIndex}>
        <Heading size={HeadingSizeTypes.H4} animationPreset="text.slideUp">{title}</Heading>
        {sectionIndex === 0 && pageType !== 'events' && (
          <Text size={TextSizeTypes.LARGE_BODY} animationPreset="text.fadeIn">
            Explore our white papers, data sheets, and case studies to enhance
            your knowledge and decision-making.
          </Text>
        )}
      </div>
    );
  };

  return (
    <div className='space-y-16'>
      {resourceSections.map((section, sectionIndex) => (
        <div key={sectionIndex}>
          <div key={sectionIndex} className='space-y-8 py-16 mb-0'>
            {/* Section Header */}
            {renderResourceBlurb(section.title, sectionIndex)}

            {/* Resources Grid */}
            <Grid>
              {section.resources.map((resource: any) => (
                <ResourceCard key={resource._id} resource={resource} />
              ))}
            </Grid>
          </div>
          {!(sectionIndex === resourceSections.length + 1) && (
            <div className='h-px bg-neutral-100/50 my-2'></div>
          )}
        </div>
      ))}
    </div>
  );
}

function getTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    blog: 'Blog Posts',
    news: 'News',
    collateral: 'Collateral',
    caseStudy: 'Case Studies',
    whitepaper: 'Whitepapers',
    ebook: 'Ebooks',
    webinar: 'Webinars',
    event: 'Events',
  };
  return labels[type] || type;
}

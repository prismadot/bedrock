'use client';

import Link from 'next/link';
import { Button } from '@/app/partials/button';
import { Tag } from '@/app/partials/tag';
import { ButtonColor } from '@/app/partials/tag/types';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { useRouter, useSearchParams } from 'next/navigation';
import { useState, useEffect } from 'react';

interface ResourceType {
  id: string;
  label: string;
  count: number;
  route?: string;
}

interface ResourceCategoryNavigationProps {
  resources?: any[];
  heading?: string;
  currentResourceType?: string;
  currentResourceSubtype?: string | null;
  variant?: ButtonColor;
  currentPageType?: 'blog' | 'news' | 'webinars' | 'events' | 'case-studies' | 'resources';
}

export function ResourceCategoryNavigation({
  resources = [],
  heading = 'Filter by:',
  currentResourceType,
  currentResourceSubtype,
  variant = ButtonColor.PRIMARY,
  currentPageType
}: ResourceCategoryNavigationProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedType, setSelectedType] = useState<string | null>(null);

  // Determine if we're in sidebar mode (on a resource detail page)
  const isSidebarMode = currentResourceType !== undefined;

  // Get the current filter from URL or props
  useEffect(() => {
    if (isSidebarMode) {
      // In sidebar mode, determine the current type based on props
      switch (currentResourceType) {
        case 'article':
          setSelectedType(currentResourceSubtype === 'news' ? 'news' : 'blog');
          break;
        case 'webinar':
          setSelectedType('webinar');
          break;
        case 'collateral':
          setSelectedType(currentResourceSubtype || 'collateral');
          break;
        case 'event':
          setSelectedType(currentResourceSubtype || 'event');
          break;
        default:
          setSelectedType(currentResourceType);
      }
    } else {
      // In main resources page, use URL param
      const typeParam = searchParams.get('type');
      setSelectedType(typeParam);
    }
  }, [searchParams, isSidebarMode, currentResourceType, currentResourceSubtype]);

  // Calculate resource type counts and create filter options
  const resourceTypes: ResourceType[] = isSidebarMode ? [] : [
    {
      id: 'all',
      label: 'All Resources',
      count: resources.length,
    },
  ];

  // Count resources by type and subtype
  const typeCounts: Record<string, number> = {};

  if (resources.length > 0) {
    resources.forEach((resource) => {
      const { _type, articleType, eventType } =
        resource;

      switch (_type) {
        case 'article':
          const articleKey = articleType === 'news' ? 'news' : 'blog';
          typeCounts[articleKey] = (typeCounts[articleKey] || 0) + 1;
          break;
        case 'collateral':
          typeCounts['collateral'] = (typeCounts['collateral'] || 0) + 1;
          break;
        case 'webinar':
          typeCounts['webinar'] = (typeCounts['webinar'] || 0) + 1;
          break;
        case 'event':
          const eventKey = eventType || 'event';
          typeCounts[eventKey] = (typeCounts[eventKey] || 0) + 1;
          break;
        default:
          typeCounts[_type] = (typeCounts[_type] || 0) + 1;
      }
    });
  }

  // Define the resource category configurations with their routes
  const categoryConfigs: Record<string, { label: string; route: string }> = {
    blog: {
      label: 'Blog Posts',
      route: '/blog',
    },
    news: {
      label: 'News',
      route: '/news',
    },
    collateral: {
      label: 'Collateral',
      route: '/resources?type=collateral',
    },
    caseStudy: {
      label: 'Case Studies',
      route: '/case-studies',
    },
    whitepaper: {
      label: 'Whitepapers',
      route: '/resources?type=whitepaper',
    },
    ebook: {
      label: 'Ebooks',
      route: '/resources?type=ebook',
    },
    webinar: {
      label: 'Webinars',
      route: '/webinars',
    },
    event: {
      label: 'Events',
      route: '/events',
    },
  };

  // Always show all categories
  if (isSidebarMode) {
    // In sidebar mode, show all categories without counts
    Object.entries(categoryConfigs).forEach(([categoryId, config]) => {
      resourceTypes.push({
        id: categoryId,
        label: config.label,
        count: typeCounts[categoryId] || 0,
        route: config.route,
      });
    });
  } else {
    // In main listing page mode, show all categories with counts
    Object.entries(categoryConfigs).forEach(([categoryId, config]) => {
      resourceTypes.push({
        id: categoryId,
        label: config.label,
        count: typeCounts[categoryId] || 0,
        route: config.route,
      });
    });
  }

  const handleCategoryClick = (categoryId: string, route?: string) => {
    if (categoryId === 'all') {
      router.push('/resources');
    } else if (route) {
      router.push(route);
    } else {
      // This should not happen with the new configuration, but keeping as fallback
      console.warn(`No route configured for category: ${categoryId}`);
      router.push('/resources');
    }
  };

  const clearFilters = () => {
    router.push('/resources');
  };

  if (resourceTypes.length <= 1) {
    return null; // Don't show filter if there's only "All Resources"
  }

  return (
    <div className={isSidebarMode ? 'pb-4' : 'space-y-6 mb-0'}>
      <div className='flex items-center justify-between mb-3'>
        <Text size={TextSizeTypes.MEDIUM_BODY} animationPreset="text.fadeIn">{heading}</Text>
      </div>

      <div className='flex flex-wrap gap-3'>
        {resourceTypes
          .filter((type) => {
            // In sidebar mode, show all categories for navigation
            if (isSidebarMode) {
              return true;
            }
            // In main listing mode, only show "All Resources" and items with count > 0
            return type.id === 'all' || type.count > 0;
          })
          .map((type, index) => {
          if (!isSidebarMode && index === 0) return; // Skip "All Resources" in main page mode
          
          // Determine if this category is the current page
          const isCurrentPage = currentPageType && (
            (currentPageType === 'blog' && type.id === 'blog') ||
            (currentPageType === 'news' && type.id === 'news') ||
            (currentPageType === 'case-studies' && type.id === 'caseStudy') ||
            (currentPageType === 'webinars' && type.id === 'webinar') ||
            (currentPageType === 'events' && type.id === 'event')
          );
          
          const isActive = isSidebarMode
            ? selectedType === type.id
            : isCurrentPage || selectedType === type.id || (selectedType === null && type.id === 'all');

          return (
            <Tag
              key={type.id}
              href={isSidebarMode && !isCurrentPage ? type.route : undefined}
              onClick={!isSidebarMode && !isCurrentPage ? () => handleCategoryClick(type.id, type.route) : undefined}
              color={variant}
              className={`soft-gray-tag
                ${isActive ? 'bg-gradient-to-b from-neutral-50/50 to-neutral-50/10' : ''}
                ${isCurrentPage ? 'cursor-default' : ''}
              `}
              aria-pressed={isActive}
              aria-label={`${isCurrentPage ? 'Current page: ' : 'Navigate to '}${type.label}${type.count > 0 ? ` (${type.count} resources)` : ''}`}
              checkmark={isActive}
            >
              {type.label}
              {!isSidebarMode && type.count > 0 && (
                <span className="ml-1 text-xs opacity-70">({type.count})</span>
              )}
            </Tag>
          );
        })}
        {!isSidebarMode && resourceTypes.length > 0 && selectedType !== null && (
          <Tag onClick={clearFilters} color={variant}>Clear filters ×</Tag>
        )}
      </div>


    </div>
  );
}

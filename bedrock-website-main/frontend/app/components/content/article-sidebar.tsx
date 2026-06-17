'use client';

import { Suspense } from 'react';
import { useGatedAccess } from '@/app/hooks/use-gated-access';
import { GatedContent } from '@/app/components/content/gated-content';
import { RelatedResources } from '@/app/components/resources/related-resources';
import { ResourceCategoryNavigation } from '@/app/components/resources/resource-type-filter';
import FormComponent from '@/app/components/ui/form/form';

interface ArticleSidebarProps {
  resource: any;
  summary: string;
  settings: any;
}

export function ArticleSidebar({ resource, summary, settings }: ArticleSidebarProps) {
  const { hasAccess } = useGatedAccess(resource._id, resource.isGated);

  // If not gated, show sidebar content directly
  if (!resource.isGated) {
    return (
      <>
        {/* Related Content */}
        <RelatedResources
          resourceId={resource._id}
          title={resource.title}
          excerpt={summary}
          tags={resource.tags || undefined}
          limit={4}
        />

        {/* Resource Type Filter */}
        <Suspense fallback={<div className="animate-pulse h-32 rounded-lg bg-gray-100" />}>
          <ResourceCategoryNavigation
            currentResourceType={resource._type}
            currentResourceSubtype={resource.articleType}
            heading="Browse by type"
          />
        </Suspense>

        {/* Newsletter Form */}
        {settings?.newsletterForm && (
          <FormComponent
            heading="Subscribe to our newsletter"
            layout="minimal"
            formReference={settings?.newsletterForm}
            className="blog-newsletter"
          />
        )}
      </>
    );
  }

  // If gated, use the standard pattern
  return resource.isGated ? (
    hasAccess ? (
      <div className="space-y-8">
        {/* Related Content */}
        <RelatedResources
          resourceId={resource._id}
          title={resource.title}
          excerpt={summary}
          tags={resource.tags || undefined}
          limit={4}
        />

        {/* Resource Type Filter */}
        <Suspense fallback={<div className="animate-pulse h-32 rounded-lg bg-gray-100" />}>
          <ResourceCategoryNavigation
            currentResourceType={resource._type}
            currentResourceSubtype={resource.articleType}
            heading="Browse by type"
          />
        </Suspense>

        {/* Newsletter Form */}
        {settings?.newsletterForm && (
          <FormComponent
            heading="Subscribe to our newsletter"
            layout="minimal"
            formReference={settings?.newsletterForm}
            className="blog-newsletter"
          />
        )}
      </div>
    ) : (
      <GatedContent
        form={resource.gatedForm}
        resourceId={resource._id}
      >
        <div className="space-y-8">
          {/* Related Content */}
          <RelatedResources
            resourceId={resource._id}
            title={resource.title}
            excerpt={summary}
            tags={resource.tags || undefined}
            limit={4}
          />

          {/* Resource Type Filter */}
          <Suspense fallback={<div className="animate-pulse h-32 rounded-lg bg-gray-100" />}>
            <ResourceCategoryNavigation
              currentResourceType={resource._type}
              currentResourceSubtype={resource.articleType}
              heading="Browse by type"
            />
          </Suspense>

          {/* Newsletter Form */}
          {settings?.newsletterForm && (
            <FormComponent
              heading="Subscribe to our newsletter"
              layout="minimal"
              formReference={settings?.newsletterForm}
              className="blog-newsletter"
            />
          )}
        </div>
      </GatedContent>
    )
  ) : (
    <>
      {/* Related Content */}
      <RelatedResources
        resourceId={resource._id}
        title={resource.title}
        excerpt={summary}
        tags={resource.tags || undefined}
        limit={4}
      />

      {/* Resource Type Filter */}
      <Suspense fallback={<div className="animate-pulse h-32 rounded-lg bg-gray-100" />}>
        <ResourceCategoryNavigation
          currentResourceType={resource._type}
          currentResourceSubtype={resource.articleType}
          heading="Browse by type"
        />
      </Suspense>

      {/* Newsletter Form */}
      {settings?.newsletterForm && (
        <FormComponent
          heading="Subscribe to our newsletter"
          layout="minimal"
          formReference={settings?.newsletterForm}
          className="blog-newsletter"
        />
      )}
    </>
  );
}
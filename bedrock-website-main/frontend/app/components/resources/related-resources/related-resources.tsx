'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { API_ENDPOINTS } from '@/app/lib/api-endpoints';
import { Heading, HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { Label } from '@/app/partials/label';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { RelatedResourcesSkeleton } from '@/app/partials/skeleton';
import { isDevelopment } from '@/app/lib/env-utils';

interface RelatedResource {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  author?: {
    firstName: string;
    lastName: string;
  };
  isGated?: boolean;
  tags?: string[];
  _score?: number;
}

interface RelatedResourcesResponse {
  resources: RelatedResource[];
  totalReturned: number;
  method: string;
  resourceId: string;
}

interface RelatedResourcesProps {
  resourceId: string;
  title: string;
  excerpt?: string;
  tags?: string[];
  limit?: number;
}

// Helper function to get content type display name
function getContentTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    article: 'Article',
    collateral: 'Collateral',
    caseStudy: 'Case Study',
    whitepaper: 'Whitepaper',
    ebook: 'Ebook',
    webinar: 'Webinar',
    event: 'Event',
    page: 'Page',
  };
  return labels[type] || type;
}

const RelatedResourceCard = ({ resource }: { resource: RelatedResource }) => {
  const { _id, _type, title, slug, excerpt, publishedAt, author, isGated } = resource;

  // Generate the correct link based on content type
  const linkHref = _type === 'page' ? `/${slug}` : `/resources/${slug}`;

  return (
    <article key={_id} className="group">
      <Link
        href={linkHref}
        className="block"
      >
        <div className="flex items-center justify-between mb-2">
          <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="uppercase" animationPreset="text.fadeIn">
            {getContentTypeLabel(_type)}
          </Text>
          {isGated && (
            <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full" animationPreset="text.fadeIn">
              🔒
            </Text>
          )}
        </div>
        <Heading as={HeadingTagTypes.H4} size={HeadingSizeTypes.H6} className="mb-2 line-clamp-2 group-hover:text-brand-primary transition-colors" animationPreset="text.slideUp">
          {title}
        </Heading>
      </Link>
    </article>
  );
};


export function RelatedResources({
  resourceId,
  title,
  excerpt,
  tags,
  limit = 5
}: RelatedResourcesProps) {
  const [resources, setResources] = useState<RelatedResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [method, setMethod] = useState<string>('');

  useEffect(() => {
    async function fetchRelatedResources() {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(API_ENDPOINTS.RELATED_RESOURCES, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            resourceId,
            title,
            excerpt,
            tags,
            limit,
          }),
        });

        if (!response.ok) {
          throw new Error(`Failed to fetch related resources: ${response.statusText}`);
        }

        const data: RelatedResourcesResponse = await response.json();

        setResources(data.resources);
        setMethod(data.method);
      } catch (err) {
        console.error('Error fetching related resources:', err);
        setError(err instanceof Error ? err.message : 'Failed to load related resources');
      } finally {
        setLoading(false);
      }
    }

    fetchRelatedResources();
  }, [resourceId, title, excerpt, tags, limit]);

  // Don't render anything if there's an error or no resources
  if (error || (!loading && resources.length === 0)) {
    return null;
  }

  return (
    <div className="">
      <div className="flex items-center justify-between mb-4">
        <Heading as={HeadingTagTypes.H3} size={HeadingSizeTypes.H6} className="" animationPreset="text.slideUp">
          Related Content
        </Heading>
        {isDevelopment() && method && (
          <Label>
            {method}
          </Label>
        )}
      </div>

      {loading ? (
        <RelatedResourcesSkeleton count={limit} />
      ) : (
        <>
          <div className="space-y-4 mb-6 border-b-brand-tertiary">
            {resources.map((resource) => (
              <RelatedResourceCard key={resource._id} resource={resource} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
'use client';

import { useGatedAccess } from '@/app/hooks/use-gated-access';
import { GatedContent } from '@/app/components/content/gated-content';
import { PortableText } from '@/app/components/content/portable-text';
import { type PortableTextBlock } from 'next-sanity';

interface ArticleContentProps {
  resource: any;
}

export function ArticleContent({ resource }: ArticleContentProps) {
  const { hasAccess } = useGatedAccess(resource._id, resource.isGated);

  // If not gated, show content directly
  if (!resource.isGated) {
    return (
      <div className="prose prose-lg max-w-none">
        {resource.content && Array.isArray(resource.content) && resource.content.length > 0 && (
          <PortableText value={resource.content as PortableTextBlock[]} />
        )}
      </div>
    );
  }

  // If gated, use the standard pattern
  return resource.isGated ? (
    hasAccess ? (
      <div className="prose prose-lg max-w-none">
        {resource.content && Array.isArray(resource.content) && resource.content.length > 0 && (
          <PortableText value={resource.content as PortableTextBlock[]} />
        )}
      </div>
    ) : (
      <GatedContent
        form={resource.gatedForm}
        resourceId={resource._id}
      >
        <div className="prose prose-lg max-w-none">
          {resource.content && Array.isArray(resource.content) && resource.content.length > 0 && (
            <PortableText value={resource.content as PortableTextBlock[]} />
          )}
        </div>
      </GatedContent>
    )
  ) : (
    <div className="prose prose-lg max-w-none">
      {resource.content && Array.isArray(resource.content) && resource.content.length > 0 && (
        <PortableText value={resource.content as PortableTextBlock[]} />
      )}
    </div>
  );
}
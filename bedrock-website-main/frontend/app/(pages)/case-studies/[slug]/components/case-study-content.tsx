'use client';

import { useGatedAccess } from '@/app/hooks/use-gated-access';
import { GatedContent } from '@/app/components/content/gated-content';

interface CaseStudyContentProps {
  resource: any;
  CaseStudyContent: React.ComponentType<{ resource: any }>;
}

export function GatedCaseStudyContent({ resource, CaseStudyContent }: CaseStudyContentProps) {
  const { hasAccess } = useGatedAccess(resource._id, resource.isGated);

  // If not gated, show content directly
  if (!resource.isGated) {
    return <CaseStudyContent resource={resource} />;
  }

  // If gated, use the standard pattern
  return resource.isGated ? (
    hasAccess ? (
      <CaseStudyContent resource={resource} />
    ) : (
      <GatedContent
        form={resource.gatedForm}
        resourceId={resource._id}
      >
        <CaseStudyContent resource={resource} />
      </GatedContent>
    )
  ) : (
    <CaseStudyContent resource={resource} />
  );
}
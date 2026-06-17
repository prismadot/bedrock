import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allCaseStudiesQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.caseStudies.metadata;

export default async function CaseStudiesPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allCaseStudiesQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="case-studies"
      resources={data}
      settings={settings}
    />
  );
}
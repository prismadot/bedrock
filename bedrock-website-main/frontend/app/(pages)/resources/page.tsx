import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allContentQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export async function generateMetadata(): Promise<Metadata> {
  const baseMetadata = ARCHIVE_PAGES.resources.metadata;

  return {
    ...baseMetadata,
    alternates: {
      canonical: '/resources',
    },
  };
}

export default async function ResourcesPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allContentQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="resources"
      resources={data}
      settings={settings}
    />
  );
}

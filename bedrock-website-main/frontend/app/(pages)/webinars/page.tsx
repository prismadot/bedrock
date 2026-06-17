import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allWebinarsQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.webinars.metadata;

export default async function WebinarsPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allWebinarsQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="webinars"
      resources={data}
      settings={settings}
    />
  );
}
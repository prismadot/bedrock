import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allEventsQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.events.metadata;

export default async function EventsPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allEventsQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="events"
      resources={data}
      settings={settings}
    />
  );
}
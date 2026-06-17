import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allNewsQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.news.metadata;

export default async function NewsPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allNewsQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="news"
      resources={data}
      settings={settings}
    />
  );
}
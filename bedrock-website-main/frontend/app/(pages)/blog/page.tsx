import type { Metadata } from 'next';
import { sanityFetch } from '@/sanity/lib/live';
import { allBlogPostsQuery, settingsQuery } from '@/sanity/lib/queries';
import { ListingPageLayout } from '@/app/components/layouts';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.blog.metadata;

export default async function BlogPage() {
  const [{ data }, { data: settings }] = await Promise.all([
    sanityFetch({ query: allBlogPostsQuery }),
    sanityFetch({ query: settingsQuery })
  ]);

  return (
    <ListingPageLayout
      pageType="blog"
      resources={data}
      settings={settings}
    />
  );
}
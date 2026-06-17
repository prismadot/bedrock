import type { Metadata } from 'next';
import { Heading } from '@/app/partials/heading/heading';
import { HeadingSizeTypes } from '@/app/partials/heading';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { sanityFetch } from '@/sanity/lib/live';
import { allGlossaryItemsQuery } from '@/sanity/lib/queries';
import { GlossaryClient } from './glossary-client';
import { ARCHIVE_PAGES } from '@/app/config/archive-pages';

export const metadata: Metadata = ARCHIVE_PAGES.dataSecurity101.metadata;

export default async function GlossaryListingPage() {
  const { data: glossaryItems } = await sanityFetch({
    query: allGlossaryItemsQuery,
  });

  return (
    <Section>
      <Container>
        {/* Page Header */}
        <Heading
          size={HeadingSizeTypes.H1}
          className='mb-8 text-center text-gradient'
        >
          Data Security Glossary
        </Heading>

        {/* Client-side filtered glossary */}
        <GlossaryClient items={glossaryItems || []} />
      </Container>
    </Section>
  );
}

import type { Metadata, ResolvingMetadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowLeftIcon } from '@heroicons/react/20/solid';
import { PortableText } from '@/app/components/content/portable-text';
import { Heading } from '@/app/partials/heading/heading';
import { Text } from '@/app/partials/text/text';
import { HeadingSizeTypes } from '@/app/partials/heading';
import { CalloutSection } from '@/app/components/marketing/callout-section';
import { type SettingsQueryResult } from '@/sanity.types';
import { sanityFetch } from '@/sanity/lib/live';
import { glossaryItemQuery, settingsQuery } from '@/sanity/lib/queries';

import { Container, ContainerSizeTypes } from '@/app/partials/container';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import Link from 'next/link';
import { TextSizeTypes, TextTagTypes } from '@/app/partials/text';

type Props = {
  params: Promise<{ slug: string }>;
};

/**
 * Generate metadata for the glossary item page.
 */
export async function generateMetadata(
  props: Props,
  parent: ResolvingMetadata,
): Promise<Metadata> {
  const params = await props.params;
  const { data: glossaryItem } = await sanityFetch({
    query: glossaryItemQuery,
    params,
    stega: false,
  });

  const previousImages = (await parent).openGraph?.images || [];
  const metadata = (glossaryItem as any)?.metadata;

  // Safely extract metadata with fallbacks
  const metaTitle = metadata?.title?.trim() || `${(glossaryItem as any)?.term} - Data Security Glossary`;
  const metaDescription = metadata?.description?.trim() ||
    ((glossaryItem as any)?.definition?.[0]?.children?.[0]?.text
      ? (glossaryItem as any).definition[0].children[0].text.substring(0, 160)
      : '');
  const ogTitle = (metadata as any)?.ogTitle?.trim() || metaTitle;
  const ogDescription = (metadata as any)?.ogDescription?.trim() || metaDescription;

  return {
    title: metaTitle,
    description: metaDescription || undefined,
    openGraph: {
      title: ogTitle,
      description: ogDescription || undefined,
      images: metadata?.ogImage?.asset?.url ? [
        {
          url: metadata.ogImage.asset.url,
          alt: metadata.ogImage.alt || metaTitle,
        },
        ...previousImages
      ] : previousImages,
    },
    robots: {
      index: !metadata?.noIndex,
      follow: !metadata?.noIndex,
    },
  } satisfies Metadata;
}

export default async function GlossaryItemPage(props: Props) {
  const params = await props.params;
  const [{ data: glossaryItem }, { data: settings }] = await Promise.all([
    sanityFetch({ query: glossaryItemQuery, params }) as Promise<{
      data: {
        _id: string;
        _type: 'glossaryItem';
        term: string;
        slug: { current: string };
        definition: any;
        metadata?: any;
      } | null;
    }>,
    sanityFetch({ query: settingsQuery }) as Promise<{
      data: SettingsQueryResult;
    }>,
  ]);

  if (!glossaryItem?._id || glossaryItem._type !== 'glossaryItem') {
    return notFound();
  }

  const universalCallout = settings?.universalCallout;

  return (
    <>
      {/* Main content section */}
      <Section size={SectionSizeTypes.XLARGE}>
        <Container size={ContainerSizeTypes.XLARGE} className='py-16 lg:py-24'>
          {/* Back to Data Glosary button */}
          <Link
            href='/data-security-101'
            className='mb-6 inline-block hover:underline hover:text-brand-primary transition-colors duration-200'
          >
            <ArrowLeftIcon className='inline-block w-4 h-4 mr-2 -mt-1' />
            <Text as={TextTagTypes.SPAN} size={TextSizeTypes.BODY}>
              Back to Data Security Glossary
            </Text>
          </Link>

          {/* Glossary Term */}
          <Heading size={HeadingSizeTypes.H2} className='mb-6'>
            {glossaryItem.term}
          </Heading>

          <PortableText value={glossaryItem.definition} theme='dark' />
        </Container>
        {/* Universal Callout Section */}
      </Section>
      {universalCallout?.enabled && (
        <CalloutSection
          block={{
            heading: universalCallout.heading || '',
            cta: {
              enabled: true,
              text: universalCallout.buttonText || '',
              link: universalCallout.buttonLink,
              color: 'light',
              variant: 'solid',
            } as any,
          }}
          index={0}
        />
      )}
    </>
  );
}

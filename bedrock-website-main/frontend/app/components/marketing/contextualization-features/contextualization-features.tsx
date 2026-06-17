import React from 'react';
import Image from 'next/image';
import {
  PortableText,
  type PortableTextComponents,
  type PortableTextBlock,
} from 'next-sanity';

import { ContextualizationFeaturesProps } from './types';
import { Grid } from '@/app/partials/grid';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import {
  Text,
  TextColorTypes,
  TextSizeTypes,
  TextTagTypes,
} from '@/app/partials/text';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';
import { ResolvedLink } from '@/app/components/shared/resolved-link';

type ContextualizationFeaturesBlockProps = {
  block: ContextualizationFeaturesProps;
  index: number;
};

const contextualizationPortableTextComponents: PortableTextComponents = {
  block: {
    normal: ({ children }) => (
      <Text size={TextSizeTypes.LARGE_BODY} color={TextColorTypes.GRAY} animationPreset="text.fadeIn">
        {children}
      </Text>
    ),
  },
  marks: {
    link: ({ children, value: link }) => {
      return (
        <ResolvedLink
          link={link}
          className='text-accent-mist hover:text-accent-lime hover:underline'
        >
          {children}
        </ResolvedLink>
      );
    },
    strong: ({ children }) => (
      <strong className='font-semibold'>{children}</strong>
    ),
    em: ({ children }) => <em className='italic'>{children}</em>,
    code: ({ children }) => (
      <code className='bg-gray-100 px-1.5 py-0.5 rounded text-xs font-mono text-gray-800'>
        {children}
      </code>
    ),
  },
};

export function ContextualizationFeatures({
  block,
}: ContextualizationFeaturesBlockProps) {
  return <ContextualizationFeaturesComponent sections={block.sections} />;
}

function FeatureCard({ card }: { card: any }) {
  const featureIcon = getSanityImageUrl(card.icon);

  return (
    <div>
      {featureIcon && (
        <Image
          src={featureIcon}
          alt={card.icon.alt || 'Feature Card Icon'}
          width={750}
          height={750}
          className='object-contain w-10 h-10 mb-10'
        />
      )}
      <Heading size={HeadingSizeTypes.H4}
        as={HeadingTagTypes.H4}
        className='mb-6'
       animationPreset="text.slideUp">
        {card.title}
      </Heading>
      <Text size={TextSizeTypes.LARGE_BODY} animationPreset="text.fadeIn">{card.description}</Text>
    </div>
  );
}

function ContextualizationSection({
  section,
  index,
  sections,
}: {
  section: any;
  index: number;
  sections: any;
}) {
  return (
    <Container
      className={`${sections.length === index + 1 ? 'mb-0' : 'mb-24'}`}
    >
      <div className='flex flex-col mb-12 lg:w-2/3'>
        <Text as={TextTagTypes.SPAN}
          size={TextSizeTypes.XSMALL_BODY}
          color={TextColorTypes.GRAY}
          aria-hidden='true'
          className='border-b-[0.5px] border-gray-300 pb-1 mb-8'
         animationPreset="text.fadeIn">
          0{index + 1}.
        </Text>
        <Heading size={HeadingSizeTypes.H3}
          as={HeadingTagTypes.H3}
          color={HeadingColorTypes.ACCENT}
          className='mb-10'
         animationPreset="text.slideUp">
          {section.heading}
        </Heading>

        <div className='flex items-center'>
          <div className='text-large-body text-gray'>
            {typeof section.description === 'string' ? (
              <Text size={TextSizeTypes.LARGE_BODY} color={TextColorTypes.GRAY} animationPreset="text.fadeIn">
                {section.description}
              </Text>
            ) : (
              <PortableText
                value={section.description}
                components={contextualizationPortableTextComponents}
              />
            )}
          </div>
        </div>
      </div>

      <Grid cols={{ mobile: 1, desktop: 2 }} gap='lg'>
        {section.cards.map((card: any, index: number) => (
          <FeatureCard key={index} card={card} />
        ))}
      </Grid>
    </Container>
  );
}

export default function ContextualizationFeaturesComponent({
  sections,
}: ContextualizationFeaturesProps) {
  return (
    <Section>
      {sections.map((section, index, sections) => (
        <ContextualizationSection
          key={index}
          section={section}
          index={index}
          sections={sections}
        />
      ))}
    </Section>
  );
}

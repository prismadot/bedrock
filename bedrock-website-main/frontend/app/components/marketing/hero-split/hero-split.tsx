'use client';

import React from 'react';
import { usePathname } from 'next/navigation';
import Image from 'next/image';

import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
} from '@/app/partials/heading';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import { Label, LabelColorTypes } from '@/app/partials/label';
import { HeroSplitProps } from './types';
import { renderPortableTextInline, hasPortableTextContent } from '@/app/lib/portable-text-utils';

type HeroSplitBlockProps = {
  block: HeroSplitProps;
  index: number;
};

export function HeroSplit({ block }: HeroSplitBlockProps) {
  return (
    <HeroSplitComponent
      heading={block.heading}
      subHeading={block.subHeading}
      description={block.description}
      eyebrow={block.eyebrow}
      image={block.image}
      backgroundImage={block.backgroundImage}
      compact={block.compact}
      className={block.className}
    />
  );
}

export default function HeroSplitComponent({
  heading,
  subHeading,
  description,
  eyebrow,
  image,
  backgroundImage,
  className = '',
  compact = false,
}: HeroSplitProps) {
  const pathname = usePathname();
  const backgroundImageUrl = backgroundImage?.asset?.url || getSanityImageUrl(backgroundImage);
  const rightImageUrl = image?.asset?.url || getSanityImageUrl(image);

  // Use H2 if heading is longer than 60 characters
  const useH2 = heading && heading.length > 50;


  return (
    <Section
      size={compact ? SectionSizeTypes.LARGE : SectionSizeTypes.XLARGE}
      className={`relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden !pb-0 ${className}`}
    >
      {/* Background Image */}
      {backgroundImageUrl && (
        <div className='absolute inset-0 z-0'>
          <Image
            src={backgroundImageUrl}
            alt={backgroundImage?.alt || 'Hero background'}
            fill
            className='object-cover'
            priority
            sizes='100vw'
          />
        </div>
      )}

      {/* Right Side Image - Outside Container */}
      {rightImageUrl && (
        <div className='absolute inset-y-0 right-0 w-1/2 z-0 hidden lg:block'>
          <Image
            src={rightImageUrl}
            alt={image?.alt || 'Hero image'}
            fill
            className='object-cover'
            priority
            sizes='50vw'
          />
        </div>
      )}

      <Container>
        <div className={`flex items-center ${compact ? 'min-h-[30vh] lg:min-h-[35vh]' : 'min-h-[50vh] lg:min-h-[60vh]'}`}>
          <div className='w-full lg:w-1/2 relative z-10'>
            {/* Content Column */}
            <div className={`max-w-xl text-left ${compact ? 'space-y-6' : 'space-y-12'}`}>

              {eyebrow && (
                <Label variant={LabelColorTypes.LIGHT}>
                  {eyebrow}
                </Label>
              )}

              <Heading as={useH2 ? HeadingTagTypes.H2 : HeadingTagTypes.H1}
                size={useH2 ? HeadingSizeTypes.H2 : HeadingSizeTypes.H1}
                color={HeadingColorTypes.GRADIENT}
                className='mb-6'
                animationPreset="text.slideUp">
                {heading}
              </Heading>

              {hasPortableTextContent(subHeading) && (
                <Heading size={HeadingSizeTypes.H6}
                  as={HeadingTagTypes.H6}
                  className='mb-8'
                  animationPreset="text.slideUp">
                  {renderPortableTextInline(subHeading)}
                </Heading>
              )}

              {description && (
                <Text size={TextSizeTypes.BODY} color={TextColorTypes.GRAY} className='whitespace-pre-line' animationPreset="text.fadeIn">
                  {description}
                </Text>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}
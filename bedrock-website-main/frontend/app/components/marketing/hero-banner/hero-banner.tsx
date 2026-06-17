'use client';

import React from 'react';
import Image from 'next/image';

import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Breadcrumb } from '@/app/partials/breadcrumb';
import { Button } from '@/app/partials/button';
import { useBreadcrumbs } from '@/app/hooks/use-breadcrumbs';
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
import { HeroSectionProps } from './types';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import {
  renderPortableTextInline,
  hasPortableTextContent,
} from '@/app/lib/portable-text-utils';

type HeroBannerProps = {
  block: HeroSectionProps;
  index: number;
};

export function HeroBanner({ block }: HeroBannerProps) {
  return (
    <HeroSection
      eyebrow={block.eyebrow}
      heading={block.heading}
      subHeading={block.subHeading}
      description={block.description}
      headingSize={block.headingSize}
      backgroundImage={block.backgroundImage}
      cta={block.cta}
      compact={block.compact}
      breadcrumbTitle={block.breadcrumbTitle}
    />
  );
}

export function HeroSection({
  heading,
  subHeading,
  description,
  eyebrow,
  headingSize,
  backgroundImage,
  cta,
  className = '',
  compact = false,
  breadcrumbTitle,
}: HeroSectionProps) {
  const isH2 = headingSize === HeadingSizeTypes.H2;
  const breadcrumbItems = useBreadcrumbs(breadcrumbTitle);
  const backgroundImageUrl =
    backgroundImage?.asset?.url || getSanityImageUrl(backgroundImage);

  return (
    <Section
      size={compact ? SectionSizeTypes.LARGE : SectionSizeTypes.XLARGE}
      className={`relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden ${className} `}
    >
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

      <Container>
        <div
          className={`relative flex flex-col justify-center ${
            compact ? 'min-h-[35vh] lg:min-h-[40vh]' : 'min-h-[50vh] lg:min-h-[60vh]'
          }`}
        >
          <div
            className={`max-w-3xl text-left lg:text-left my-auto pr-6 ${
              compact ? 'space-y-6' : 'space-y-12'
            }`}
          >
            <Breadcrumb items={breadcrumbItems} />
            {eyebrow && (
              <Label variant={LabelColorTypes.LIGHT}>{eyebrow}</Label>
            )}
            <Heading
              as={isH2 ? HeadingTagTypes.H2 : HeadingTagTypes.H1}
              size={isH2 ? HeadingSizeTypes.H2 : HeadingSizeTypes.H1}
              color={HeadingColorTypes.GRADIENT}
              animationPreset='text.slideUp'
            >
              {heading}
            </Heading>
            {hasPortableTextContent(subHeading) && (
              <Heading
                size={HeadingSizeTypes.H6}
                as={HeadingTagTypes.H6}
                animationPreset='text.slideUp'
              >
                {renderPortableTextInline(subHeading)}
              </Heading>
            )}
            {description && (
              <Text
                size={TextSizeTypes.BODY}
                color={TextColorTypes.GRAY}
                className='whitespace-pre-line'
                animationPreset='text.fadeIn'
              >
                {description}
              </Text>
            )}
            <div>
              {shouldRenderCTA(cta) && (
                <Button
                  color={mapColorToButtonColor(cta!.color)}
                  variant={mapVariantToButtonVariant(cta!.variant)}
                  {...getLinkProps(cta!.link)}
                  animationPreset='button.lift'
                >
                  {cta!.text}
                </Button>
              )}
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

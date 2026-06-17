import React from 'react';
import Image from 'next/image';
import { ArrowRightIcon } from '@heroicons/react/20/solid';

import { slugify } from '@/app/utils/slugify';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { toPlainString } from '@/app/lib/portable-text-utils';

import {
  PlatformFeaturesProps,
  FeatureItem,
  PlatformSectionProps,
} from './types';
import { VideoPlayer } from './VideoPlayer';

import { Grid } from '@/app/partials/grid';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import {
  Text,
  TextTagTypes,
  TextSizeTypes,
  TextColorTypes,
} from '@/app/partials/text';
import { Section } from '@/app/partials/section';
import { Container, ContainerSizeTypes } from '@/app/partials/container';
import { SectionHeading } from '@/app/partials/section-heading';
import {
  Button,
  ButtonSize,
  ButtonType,
} from '@/app/partials/button';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';

type PlatformFeaturesBlockProps = {
  block: PlatformFeaturesProps;
  index: number;
};

export function PlatformFeatures({ block }: PlatformFeaturesBlockProps) {
  return <PlatformFeaturesComponent sections={block.sections} />;
}

// Helper function to render media (image or video) with backward compatibility
const renderMedia = (feature: FeatureItem, className: string = '') => {
  const mediaType = feature.mediaType || 'image'; // Default to 'image' for backward compatibility
  
  if (mediaType === 'video' && feature.video) {
    return (
      <VideoPlayer
        video={feature.video}
        alt={feature.title || 'Feature video'}
        className={className}
      />
    );
  }
  
  // Default to image rendering (backward compatible)
  if (feature.image) {
    const featureImage = getSanityImageUrl(feature.image);
    if (featureImage) {
      return (
        <Image
          src={featureImage}
          alt={feature.image?.alt || feature.title || 'Feature image'}
          width={750}
          height={750}
          className={className}
        />
      );
    }
  }
  
  // Fallback for missing media
  return (
    <div className={`aspect-video bg-gray-100 flex items-center justify-center ${className}`}>
      <span className="text-gray-500 text-sm">No media available</span>
    </div>
  );
};

const renderFeatureVariant = (
  feature: FeatureItem,
  index: number,
  variant: string
) => {
  const isOdd = () => index % 2;
  if (variant === 'rows') {
    return (
      <div className='py-4 lg:p-6 min-h-96'>
        {renderMedia(feature, 'object-contain w-20 h-20 mb-10')}
        <Heading size={HeadingSizeTypes.H4}
          as={HeadingTagTypes.H4}
          color={HeadingColorTypes.INVERSE}
          className='mb-8'
          animationPreset="text.slideUp">
          {feature.title}
        </Heading>
        <Text size={TextSizeTypes.BODY} color={TextColorTypes.GRAY} animationPreset="text.fadeIn">
          {feature.description}
        </Text>
      </div>
    );
  }
  if (variant === 'columns') {
    return (
      <div
        className={`flex flex-col ${isOdd() ? 'md:flex-row-reverse' : 'md:flex-row'} gap-4`}
      >
        <div className='flex-1'>
          {renderMedia(feature, 'w-full h-full object-cover')}
        </div>
        <div className='flex-1 flex flex-col justify-center py-4 lg:p-12'>
          {feature.showEyebrow !== false && (
            <Text as={TextTagTypes.SPAN}
              size={TextSizeTypes.XSMALL_BODY}
              aria-hidden='true'
              className='text-semantic-success mb-8 relative after:content-[""] after:absolute after:bottom-[-10px] after:left-0 after:w-full after:h-[1px] after:bg-[linear-gradient(to_right,_#ffffff,_#9c9ea0)]'
              animationPreset="text.fadeIn">
              {`${feature.eyebrow || `0${index + 1}`}`}
            </Text>
          )}
          <Heading as={HeadingTagTypes.H2} size={HeadingSizeTypes.H3} className='mb-6' animationPreset="text.slideUp">
            {feature.title}
          </Heading>
          <Text size={TextSizeTypes.LARGE_BODY}
            color={TextColorTypes.ACCENT_ALT}
            className='mb-8'
            animationPreset="text.fadeIn">
            {feature.description}
          </Text>
          <div>
            {shouldRenderCTA(feature.cta) && (
              <Button color={mapColorToButtonColor(feature.cta.color)}
                variant={mapVariantToButtonVariant(feature.cta.variant)}
                {...getLinkProps(feature.cta.link)}
                as={ButtonType.LINK}
                className='text-neutral-50 border-none pl-0'
                animationPreset="button.lift">
                {feature.cta.text}
                <ArrowRightIcon className='w-4 h-4 ml-1' />
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'card') {
    return (
      <div className='card-gradient flex flex-col h-full'>
        <div className='object-contain'>
          {renderMedia(feature, 'w-full h-full object-cover')}
        </div>
        <div className='p-10 flex flex-col flex-1 min-h-96'>
          <Heading size={HeadingSizeTypes.H5}
            as={HeadingTagTypes.H5}
            color={HeadingColorTypes.INVERSE}
            className='mb-8'
            animationPreset="text.slideUp">
            {feature.title}
          </Heading>
          <Text size={TextSizeTypes.BODY}
            color={TextColorTypes.GRAY}
            className='flex-1 mb-8'
            animationPreset="text.fadeIn">
            {feature.description}
          </Text>

          {shouldRenderCTA(feature.cta) && (
            <div className='mt-auto'>
              <Button color={mapColorToButtonColor(feature.cta.color)}
                variant={mapVariantToButtonVariant(feature.cta.variant)}
                {...getLinkProps(feature.cta.link)}
                as={ButtonType.LINK}
                className='text-neutral-50 border-none pl-0'
                animationPreset="button.lift">
                {feature.cta.text}
                <ArrowRightIcon className='w-4 h-4 ml-1' />
              </Button>
            </div>
          )}
        </div>
      </div>
    );
  }
};

function PlatformSection({
  sectionHeading,
  features,
  platformFeatureCta,
  variant = 'rows',
}: PlatformSectionProps) {
  const sectionHeadingPlain = toPlainString(sectionHeading?.heading);
  const sectionId = sectionHeadingPlain
    ? slugify(sectionHeadingPlain)
    : `platform-features-${variant}-${features.length}`;

  return (
    <Section id={sectionId}>
      <Container size={ContainerSizeTypes.XLARGE}>
        {sectionHeading && sectionHeading.enabled && (
          <SectionHeading {...sectionHeading} />
        )}

        {variant !== 'columns' ? (
          <Grid gap='md'>
            {features.map((feature: FeatureItem, index: number) => {
              return (
                <div key={index} id={slugify(feature.title)}>
                  {renderFeatureVariant(
                    feature,
                    index,
                    variant
                  )}
                </div>
              );
            })}
          </Grid>
        ) : (
          <div className='flex flex-col gap-6'>
            {features.map((feature: FeatureItem, index: number) => {
              return (
                <div key={index} id={slugify(feature.title)}>
                  {renderFeatureVariant(
                    feature,
                    index,
                    variant
                  )}
                </div>
              );
            })}
          </div>
        )}

        {shouldRenderCTA(platformFeatureCta) && (
          <div className='flex justify-center mt-12'>
            <Button color={mapColorToButtonColor(platformFeatureCta.color)}
              variant={mapVariantToButtonVariant(platformFeatureCta.variant)}
              size={ButtonSize.LG}
              {...getLinkProps(platformFeatureCta.link)}
              animationPreset="button.lift">
              {platformFeatureCta.text}
            </Button>
          </div>
        )}
      </Container>
    </Section>
  );
}

export default function PlatformFeaturesComponent({
  sections,
  className = '',
}: PlatformFeaturesProps) {
  return (
    <section className={`${className}`}>
      {sections.map((section, index) => (
        <PlatformSection
          key={index}
          sectionHeading={section.sectionHeading}
          features={section.features}
          variant={section.variant}
          platformFeatureCta={section.platformFeatureCta}
        />
      ))}
    </section>
  );
}

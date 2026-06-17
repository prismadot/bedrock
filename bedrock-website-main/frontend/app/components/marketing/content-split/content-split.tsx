import React, { useState } from 'react';
import { ContentSplitProps } from './types';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Button, ButtonColor } from '@/app/partials/button';
import { getSanityImageUrl, urlForImage } from '@/sanity/lib/utils';
import Image from 'next/image';
import { stegaClean } from '@sanity/client/stega';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';
import { Grid } from '@/app/partials/grid';

type ContentSplitBlockProps = {
  block: ContentSplitProps;
  index: number;
};

// Helper function to get video URL from Sanity file asset
function getVideoUrl(fileRef: any): string {
  // If it's already expanded with a URL, use it
  if (fileRef?.asset?.url) {
    return fileRef.asset.url;
  }

  // Otherwise, construct from reference
  if (fileRef?.asset?._ref) {
    const [_file, id, extension] = fileRef.asset._ref.split('-');
    return `https://cdn.sanity.io/files/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${id}.${extension}`;
  }

  return '';
}

export function ContentSplit({ block }: ContentSplitBlockProps) {
  return (
    <ContentSplitComponent
      heading={block.heading}
      description={block.description}
      tagline={block.tagline}
      backgroundImage={block.backgroundImage}
      buttonText={block.buttonText}
      buttonLink={block.buttonLink}
      layout={block.layout}
      mediaType={block.mediaType}
      mediaUrl={block.mediaUrl}
      image={block.image}
      backgroundColor={block.backgroundColor}
    />
  );
}

// This is the actual UI component
export const ContentSplitComponent = ({
  heading,
  description,
  tagline,
  backgroundImage,
  buttonText,
  buttonLink,
  layout,
  mediaType = 'image',
  mediaUrl,
  image,
}: ContentSplitProps) => {
  const [isPlaying, setIsPlaying] = useState(false);

  const hasMedia = mediaUrl || image;
  const backgroundImageUrl = getSanityImageUrl(backgroundImage);

  const MediaSection = () => {
    // Handle image types
    if (mediaType === 'image' && image) {
      // Uploaded image using Sanity Image component
      const imageUrl = urlForImage(image);

      if (imageUrl) {
        return (
          <div className=''>
            <Image
              src={imageUrl.url()}
              alt={stegaClean(image?.alt) || 'Hero Image'}
              width={1600}
              height={1000}
              className='w-full h-full object-cover'
              priority
            />
          </div>
        );
      }
    }

    // External image URL
    if (mediaType === 'imageUrl' && mediaUrl) {
      return (
        <div className='aspect-[16/10]  rounded-lg overflow-hidden relative'>
          <Image
            src={mediaUrl}
            alt={heading || 'Hero Image'}
            fill
            className='object-cover'
          />
        </div>
      );
    }

    // Fallback
    return (
      <div className='aspect-[16/10]  rounded-lg overflow-hidden flex items-center justify-center'></div>
    );
  };
  const isStandardLayout = layout === 'standard';

  return (
    <Section className='relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen'>
      {backgroundImageUrl && (
        <div>
          <Image
            src={backgroundImageUrl}
            alt={backgroundImage?.alt || 'Hero background'}
            fill
            className='object-cover'
          />
        </div>
      )}
      <Container>
        <Grid cols={{ desktop: 2 }} className='items-center'>
          {/* Left Column - Content */}
          <div
            className={`${isStandardLayout ? 'order-1' : 'order-2'} max-w-2xl pr-6`}
          >
            {/* Heading */}
            {heading && (
              <Heading size={HeadingSizeTypes.H3}
                as={HeadingTagTypes.H3}
                className='mb-6'
                animationPreset="text.slideUp">
                {heading}
              </Heading>
            )}

            {/* Description */}
            <Heading size={HeadingSizeTypes.H6}
              className={`${tagline ? 'mb-8' : 'mb-12'} whitespace-pre-line`}
              animationPreset="text.slideUp">
              {description}
            </Heading>

            {/* Tagline */}
            {tagline && (
              <Text size={TextSizeTypes.BODY}
                color={TextColorTypes.GRAY}
                className={`mb-12`}
                animationPreset="text.fadeIn">
                {tagline}
              </Text>
            )}

            {/* CTA Button */}
            <div>
              {buttonLink && buttonText && (
                <Button href={buttonLink} color={ButtonColor.ACCENT} animationPreset="button.lift">{buttonText}</Button>
              )}
            </div>
          </div>

          {/* Right Column - Media */}
          {hasMedia && (
            <div className={`${isStandardLayout ? 'order-2' : 'order-1'} lg:p-10`}>
              <MediaSection />
            </div>
          )}
        </Grid>
      </Container>
    </Section>
  );
};

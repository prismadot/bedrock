'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import dynamic from 'next/dynamic';

import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { SectionHeading } from '@/app/partials/section-heading';
import { Button } from '@/app/partials/button';
import { LottiePlayer } from '@/app/components/lottie-player';
import { toPlainString } from '@/app/lib/portable-text-utils';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { getSanityImageUrl } from '@/sanity/lib/utils';

import { MediaShowcaseProps } from './types';

type BlockProps = {
  block: MediaShowcaseProps;
  index: number;
};

const ReactPlayer = dynamic(() => import('react-player'), {
  ssr: false,
  loading: () => <div className='aspect-[16/10] rounded-lg animate-pulse' />,
}) as any;

function getVideoUrl(fileRef: any): string {
  if (fileRef?.asset?.url) return fileRef.asset.url;
  if (fileRef?.asset?._ref) {
    const [_file, id, extension] = fileRef.asset._ref.split('-');
    return `https://cdn.sanity.io/files/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${id}.${extension}`;
  }
  return '';
}

export function MediaShowcase({ block }: BlockProps) {
  const {
    eyebrow,
    heading,
    subheading,
    description,
    cta,
    secondaryCta,
    mediaType = 'lottie',
    image,
    mobileImage,
    video,
    mediaUrl,
    lottieAsset,
    lottieLoop = true,
  } = block;

  const [lottieData, setLottieData] = useState<any>(null);

  useEffect(() => {
    if (mediaType === 'lottie' && lottieAsset?.asset?._ref && !lottieData) {
      (async () => {
        try {
          const fileRef = lottieAsset.asset!._ref!;
          const { fetchLottieData, fetchLottieDataDirect } = await import(
            '@/app/utils/fetch-lottie-data'
          );
          let data = await fetchLottieData(fileRef);
          if (!data) data = await fetchLottieDataDirect(fileRef);
          if (data) setLottieData(data);
        } catch (error) {
          console.error('[MediaShowcase] Lottie fetch error:', error);
        }
      })();
    }
  }, [mediaType, lottieAsset?.asset?._ref, lottieData]);

  const imageUrl = getSanityImageUrl(image);
  const mobileImageUrl = getSanityImageUrl(mobileImage);
  const headingAlt = toPlainString(heading);

  return (
    <Section
      size={SectionSizeTypes.NONE}
      className='relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen py-28 md:py-32 media-showcase-gradient'
    >
      <Container>
        <div className='flex flex-col items-center text-center gap-12 lg:gap-20'>
          {/* Text block */}
          <div className='flex flex-col items-center text-center gap-6 max-w-4xl mx-auto'>
            <SectionHeading
              eyebrow={eyebrow}
              heading={heading}
              subheading={subheading}
              bodyText={description}
              className='mb-0'
            />
            {(shouldRenderCTA(cta) || shouldRenderCTA(secondaryCta)) && (
              <div className='flex flex-wrap items-center justify-center gap-4 mt-2'>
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
                {shouldRenderCTA(secondaryCta) && (
                  <Button
                    color={mapColorToButtonColor(secondaryCta!.color)}
                    variant={mapVariantToButtonVariant(secondaryCta!.variant)}
                    {...getLinkProps(secondaryCta!.link)}
                    animationPreset='button.lift'
                  >
                    {secondaryCta!.text}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Media block */}
          {mediaType !== 'none' && (
            <div className='w-full max-w-6xl mx-auto'>
              {mediaType === 'lottie' && lottieData && (
                <div
                  className='w-full'
                  style={{
                    aspectRatio: `${lottieData.w || 16} / ${lottieData.h || 9}`,
                  }}
                >
                  <LottiePlayer
                    animationData={lottieData}
                    loop={lottieLoop}
                    className='w-full h-full'
                  />
                </div>
              )}
              {mediaType === 'image' && imageUrl && (
                <>
                  {mobileImageUrl && (
                    <Image
                      src={mobileImageUrl}
                      alt={mobileImage?.alt || image?.alt || headingAlt}
                      width={1600}
                      height={1000}
                      className='block md:hidden w-full h-auto'
                    />
                  )}
                  <Image
                    src={imageUrl}
                    alt={image?.alt || headingAlt}
                    width={1600}
                    height={1000}
                    className={`${mobileImageUrl ? 'hidden md:block ' : ''}w-full h-auto`}
                  />
                </>
              )}
              {mediaType === 'imageUrl' && mediaUrl && (
                <Image
                  src={mediaUrl}
                  alt={headingAlt}
                  width={1600}
                  height={1000}
                  className='w-full h-auto'
                />
              )}
              {mediaType === 'video' && video?.asset && (
                <div className='aspect-video w-full overflow-hidden rounded-lg'>
                  <ReactPlayer
                    url={getVideoUrl(video)}
                    width='100%'
                    height='100%'
                    controls
                    playing={false}
                  />
                </div>
              )}
              {mediaType === 'videoUrl' && mediaUrl && (
                <div className='aspect-video w-full overflow-hidden rounded-lg'>
                  <ReactPlayer
                    url={mediaUrl}
                    width='100%'
                    height='100%'
                    controls
                    playing={false}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

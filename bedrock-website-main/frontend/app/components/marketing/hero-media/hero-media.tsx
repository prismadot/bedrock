import React, { useCallback, useRef, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { HeroMediaProps } from './types';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Button } from '@/app/partials/button';
import { Label, LabelColorTypes } from '@/app/partials/label';
import { getSanityImageUrl, urlForImage } from '@/sanity/lib/utils';
import Image from 'next/image';
import Link from 'next/link';
import { ArrowRightIcon } from '@heroicons/react/20/solid';
import { stegaClean } from '@sanity/client/stega';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';
import { Grid } from '@/app/partials/grid';
import FormComponent from '@/app/components/ui/form/form';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { LottiePlayer } from '@/app/components/lottie-player';
import { renderPortableTextInline, hasPortableTextContent } from '@/app/lib/portable-text-utils';

const ReactPlayer = dynamic(() => import('react-player'), {
  ssr: false,
  loading: () => <div className='aspect-[16/10] rounded-lg animate-pulse' />,
}) as any;

type HeroMediaBlockProps = {
  block: HeroMediaProps;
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

export function HeroMedia({ block }: HeroMediaBlockProps) {
  return (
    <HeroMediaComponent
      heading={block.heading}
      headingSize={block.headingSize}
      eyebrow={block.eyebrow}
      subHeading={block.subHeading}
      description={block.description}
      tagline={block.tagline}
      backgroundImage={block.backgroundImage}
      cta={block.cta}
      secondaryCta={block.secondaryCta}
      textLink={block.textLink}
      footerLinks={block.footerLinks}
      mediaType={block.mediaType}
      mediaUrl={block.mediaUrl}
      image={block.image}
      mobileImage={block.mobileImage}
      video={block.video}
      videoPosterTime={block.videoPosterTime}
      formReference={block.formReference}
      backgroundColor={block.backgroundColor}
      lottieAsset={block.lottieAsset}
      lottieLoop={block.lottieLoop}
    />
  );
}

// This is the actual UI component
export const HeroMediaComponent = React.memo(({
  heading,
  headingSize = HeadingSizeTypes.H1,
  eyebrow,
  subHeading,
  description,
  tagline,
  backgroundImage,
  cta,
  secondaryCta,
  textLink,
  footerLinks,
  mediaType = 'image',
  mediaUrl,
  image,
  mobileImage,
  video,
  videoPosterTime,
  formReference,
  lottieAsset,
  lottieLoop = true,
}: HeroMediaProps) => {

  const videoRef = useRef<HTMLVideoElement>(null);
  const [lottieData, setLottieData] = useState<any>(null);

  // Fetch Lottie data when needed
  useEffect(() => {
    if (mediaType === 'lottie' && lottieAsset?.asset?._ref && !lottieData) {
      const loadLottieData = async () => {
        try {
          const fileRef = lottieAsset.asset!._ref;
          if (!fileRef) return;

          const { fetchLottieData, fetchLottieDataDirect } = await import('@/app/utils/fetch-lottie-data');
          let data = await fetchLottieData(fileRef);

          if (!data) {
            data = await fetchLottieDataDirect(fileRef);
          }

          if (data) {
            setLottieData(data);
          }
        } catch (error) {
          console.error('[HeroMedia] Fetch error:', error);
        }
      };

      loadLottieData();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mediaType, lottieAsset?.asset?._ref, lottieData]);

  const isH2 = headingSize === HeadingSizeTypes.H2;
  const hasMedia = mediaUrl || image || video || formReference || lottieAsset;
  const backgroundImageUrl = getSanityImageUrl(backgroundImage);

  const MediaSection = useCallback(() => {
    // Handle video types
    if (mediaType === 'video' || mediaType === 'videoUrl') {
      const videoSrc = mediaType === 'video' ? getVideoUrl(video) : mediaUrl;


      if (!videoSrc) {
        return (
          <div className='aspect-[16/10] rounded-lg overflow-hidden bg-gray-100 flex items-center justify-center'>
            <Text className='text-gray-500' animationPreset="text.fadeIn">No video URL provided</Text>
          </div>
        );
      }

      // Check if it's a direct MP4/video file (from Sanity) or external URL (YouTube/Vimeo)
      const isDirectVideoFile = videoSrc.includes('cdn.sanity.io') || videoSrc.endsWith('.mp4') || videoSrc.endsWith('.webm') || videoSrc.endsWith('.mov');

      if (isDirectVideoFile) {
        // Use native HTML5 video for direct video files
        return (
          <div className='aspect-[16/10] rounded-lg overflow-hidden bg-black'>
            <video
              ref={videoRef}
              src={videoSrc}
              controls
              className='w-full h-full object-cover'
              preload='metadata'
              poster={image ? urlForImage(image)?.url() : undefined}
              onLoadedMetadata={() => {
                // Set initial time for poster frame if specified
                if (videoPosterTime && videoRef.current) {
                  videoRef.current.currentTime = videoPosterTime;
                }
              }}
              onCanPlay={() => {
                // Try setting time here as fallback if metadata didn't work
                if (videoPosterTime && videoRef.current && videoRef.current.currentTime === 0) {
                  videoRef.current.currentTime = videoPosterTime;
                }
              }}
              onError={(e) => {
                console.error('Video error:', e);
              }}
            >
              Your browser does not support the video tag.
            </video>
          </div>
        );
      }

      // Use ReactPlayer for external URLs (YouTube, Vimeo, etc.)
      return (
        <div className='aspect-[16/10] rounded-lg overflow-hidden bg-black'>
          <ReactPlayer
            url={videoSrc}
            width='100%'
            height='100%'
            controls={true}
            playing={false}
            onError={(error: unknown) => {
              console.error('ReactPlayer error:', error);
            }}
            onReady={() => {
              console.log('ReactPlayer ready');
            }}
            config={{
              youtube: {
                playerVars: {
                  modestbranding: 1,
                  rel: 0,
                  showinfo: 0,
                  controls: 1,
                },
              },
              vimeo: {
                playerOptions: {
                  byline: false,
                  portrait: false,
                },
              },
            }}
            fallback={
              <div className='aspect-[16/10] bg-gray-100 flex items-center justify-center'>
                <Text className='text-gray-500' animationPreset="text.fadeIn">Video player loading...</Text>
              </div>
            }
          />
        </div>
      );
    }

    // Handle image types
    if (mediaType === 'image' && image) {
      // Uploaded image using Sanity Image component
      const imageUrl = urlForImage(image);
      const mobileImageUrl = mobileImage?.asset?.url
        ? mobileImage.asset.url
        : undefined;

      if (imageUrl) {
        return (
          <div className=''>
            {mobileImageUrl && (
              <Image
                src={mobileImageUrl}
                alt={stegaClean(mobileImage?.alt) || stegaClean(image?.alt) || 'Hero Image'}
                width={1600}
                height={1000}
                className='block md:hidden w-full h-full object-cover'
                priority
              />
            )}
            <Image
              src={imageUrl.url()}
              alt={stegaClean(image?.alt) || 'Hero Image'}
              width={1600}
              height={1000}
              className={`${mobileImageUrl ? 'hidden md:block ' : ''}w-full h-full object-cover`}
              priority
            />
          </div>
        );
      }
    }

    // External image URL
    if (mediaType === 'imageUrl' && mediaUrl) {
      return (
        <div className='aspect-[16/10] rounded-lg overflow-hidden relative'>
          <Image
            src={mediaUrl}
            alt={heading || 'Hero Image'}
            fill
            className='object-cover'
          />
        </div>
      );
    }

    // Form
    if (mediaType === 'form' && formReference) {
      return (
        <FormComponent
          formReference={formReference}
          className="hero-form"
          contained={true}
          showLabels={false}
        />
      );
    }

    // Lottie
    if (mediaType === 'lottie' && lottieData) {
      return (
        <div className='aspect-[16/10] rounded-lg overflow-hidden'>
          <LottiePlayer
            animationData={lottieData}
            loop={lottieLoop}
            className='w-full h-full'
          />
        </div>
      );
    }

    // Fallback
    return (
      <div className='aspect-[16/10] rounded-lg overflow-hidden flex items-center justify-center'></div>
    );
  }, [mediaType, mediaUrl, video, image, mobileImage, heading, videoPosterTime, formReference, lottieData, lottieLoop]);

  const buildHref = (l?: { linkType?: string | null; href?: string | null; page?: string | null; resource?: string | null; solution?: string | null; solutionCategory?: string | null; parameters?: string | null; email?: string | null }): string => {
    if (!l) return '#';
    if (l.linkType === 'href' && l.href) return l.href;
    if (l.linkType === 'email' && l.email) return `mailto:${l.email}`;
    if (l.linkType === 'page' && l.page) return `/${l.page}${l.parameters || ''}`;
    if (l.linkType === 'resource' && l.resource) return `/${l.resource}`;
    if (l.linkType === 'solution' && l.solution) return `/solutions/${l.solution}`;
    if (l.linkType === 'solutionCategory' && l.solutionCategory) return `/solutions/${l.solutionCategory}${l.parameters || ''}`;
    return '#';
  };

  return (
    <Section className='relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen min-h-[50vh] lg:min-h-[60vh] flex items-center'>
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
        <Grid cols={{ tablet: 1, desktop: 2 }} className='items-center'>
          {/* Content Column */}
          <div className='max-w-2xl pr-6 space-y-6'>
            {/* Eyebrow */}
            {eyebrow && (
              <Label variant={LabelColorTypes.LIGHT} size='md'>
                {eyebrow}
              </Label>
            )}

            {/* Heading */}
            {heading && (
              <Heading as={isH2 ? HeadingTagTypes.H2 : HeadingTagTypes.H1}
                size={isH2 ? HeadingSizeTypes.H2 : HeadingSizeTypes.H1}
                color={HeadingColorTypes.GRADIENT}
                animationPreset="text.slideUp">
                {heading}
              </Heading>
            )}

            {/* Sub Heading */}
            {hasPortableTextContent(subHeading) && (
              <div className="mt-8">
                <Heading size={HeadingSizeTypes.H3}
                  as={HeadingTagTypes.H3}
                  color={HeadingColorTypes.ACCENT}
                  animationPreset="text.slideUp">
                  {renderPortableTextInline(subHeading)}
                </Heading>
              </div>
            )}

            {/* Description */}
            {description && (
              <Text size={TextSizeTypes.LARGE_BODY}
                className={`whitespace-pre-line mt-6`}
                animationPreset="text.slideUp">
                {description}
              </Text>
            )}

            {/* Tagline */}
            {tagline && (
              <Text size={TextSizeTypes.BODY}
                color={TextColorTypes.GRAY}
                animationPreset="text.fadeIn">
                {tagline}
              </Text>
            )}

            {/* Inline Text Link */}
            {textLink?.text && (
              <Link
                href={buildHref(textLink)}
                target={textLink.openInNewTab ? '_blank' : undefined}
                rel={textLink.openInNewTab ? 'noopener noreferrer' : undefined}
                className='inline-flex items-center gap-1 text-accent-lime hover:underline'
              >
                <Text size={TextSizeTypes.BODY} color={TextColorTypes.ACCENT}>
                  {textLink.text}
                </Text>
                <ArrowRightIcon className='w-4 h-4' />
              </Link>
            )}

            {/* CTA Buttons */}
            {(shouldRenderCTA(cta) || shouldRenderCTA(secondaryCta)) && (
              <div className='flex flex-wrap items-center gap-4'>
                {shouldRenderCTA(cta) && (
                  <Button color={mapColorToButtonColor(cta.color)}
                    variant={mapVariantToButtonVariant(cta.variant)}
                    {...getLinkProps(cta.link)}
                    animationPreset="button.lift">
                    {cta.text}
                  </Button>
                )}
                {shouldRenderCTA(secondaryCta) && (
                  <Button color={mapColorToButtonColor(secondaryCta.color)}
                    variant={mapVariantToButtonVariant(secondaryCta.variant)}
                    {...getLinkProps(secondaryCta.link)}
                    animationPreset="button.lift">
                    {secondaryCta.text}
                  </Button>
                )}
              </div>
            )}
          </div>

          {/* Media Column */}
          {hasMedia && (
            <div>
              <MediaSection />
            </div>
          )}
        </Grid>

        {footerLinks && footerLinks.length > 0 && (
          <div className='mt-12 lg:mt-16 hidden md:grid border-t border-b border-gray-700 divide-x divide-gray-700' style={{ gridTemplateColumns: `repeat(${footerLinks.length}, minmax(0, 1fr))` }}>
            {footerLinks.map((link, idx) => (
              link?.text ? (
                <Link
                  key={idx}
                  href={buildHref(link)}
                  target={link.openInNewTab ? '_blank' : undefined}
                  rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                  className='flex items-center justify-between gap-2 px-6 py-5 hover:bg-brand-tertiary-32 transition-colors'
                >
                  <Text size={TextSizeTypes.SMALL_BODY} color={TextColorTypes.WHITE}>
                    {link.text}
                  </Text>
                  <ArrowRightIcon className='w-4 h-4 text-gray-400' />
                </Link>
              ) : null
            ))}
          </div>
        )}

        {footerLinks && footerLinks.length > 0 && (
          <div className='mt-12 md:hidden border-t border-b border-gray-700 divide-y divide-gray-700'>
            {footerLinks.map((link, idx) => (
              link?.text ? (
                <Link
                  key={idx}
                  href={buildHref(link)}
                  target={link.openInNewTab ? '_blank' : undefined}
                  rel={link.openInNewTab ? 'noopener noreferrer' : undefined}
                  className='flex items-center justify-between gap-2 px-6 py-5 hover:bg-brand-tertiary-32 transition-colors'
                >
                  <Text size={TextSizeTypes.SMALL_BODY} color={TextColorTypes.WHITE}>
                    {link.text}
                  </Text>
                  <ArrowRightIcon className='w-4 h-4 text-gray-400' />
                </Link>
              ) : null
            ))}
          </div>
        )}
      </Container>
    </Section>
  );
});

HeroMediaComponent.displayName = 'HeroMediaComponent';
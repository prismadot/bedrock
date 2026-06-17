import React from 'react';
import Image from 'next/image';

import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { SectionHeading } from '@/app/partials/section-heading';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import { Button } from '@/app/partials/button';
import { toPlainString } from '@/app/lib/portable-text-utils';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { getSanityImageUrl } from '@/sanity/lib/utils';

import { FeatureBreakdownProps } from './types';

type BlockProps = { block: FeatureBreakdownProps; index: number };

export function FeatureBreakdown({ block }: BlockProps) {
  const {
    eyebrow,
    heading,
    subheading,
    body,
    cta,
    image,
    mobileImage,
    callouts,
  } = block;

  // Cover both projection shapes: GROQ deref (.asset.url) and raw ref (_ref-based)
  const imageUrl = image?.asset?.url || getSanityImageUrl(image) || '';
  const mobileImageUrl =
    mobileImage?.asset?.url || getSanityImageUrl(mobileImage) || '';
  const hasCallouts = Array.isArray(callouts) && callouts.length > 0;
  const headingAlt = toPlainString(heading);

  return (
    <Section
      size={SectionSizeTypes.XLARGE}
      className='relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen bg-accent-navy'
    >
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          subheading={subheading}
          bodyText={body}
        />

        {shouldRenderCTA(cta) && (
          <div className='flex justify-center lg:justify-center mb-12 lg:mb-16'>
            <Button
              color={mapColorToButtonColor(cta!.color)}
              variant={mapVariantToButtonVariant(cta!.variant)}
              {...getLinkProps(cta!.link)}
              animationPreset='button.lift'
            >
              {cta!.text}
            </Button>
          </div>
        )}

        {/* Full-width image — mobile swap if provided */}
        {imageUrl && (
          <div className='mt-12 lg:mt-16 w-full'>
            {mobileImageUrl && (
              <Image
                src={mobileImageUrl}
                alt={mobileImage?.alt || image?.alt || headingAlt}
                width={800}
                height={1200}
                className='block md:hidden w-full h-auto mix-blend-lighten'
              />
            )}
            <Image
              src={imageUrl}
              alt={image?.alt || headingAlt}
              width={1600}
              height={900}
              className={`${mobileImageUrl ? 'hidden md:block ' : ''} mix-blend-lighten w-full h-auto`}
            />
          </div>
        )}

        {/* Callouts footer strip */}
        {hasCallouts && (
          <div className='mt-12 lg:mt-16 feature-breakdown-callouts'>
            <div className='flex flex-col lg:flex-row lg:items-stretch lg:justify-between p-4 gap-3 lg:gap-1.5'>
              {callouts!.map((callout, idx) => (
                <React.Fragment key={idx}>
                  {idx > 0 && (
                    <div
                      aria-hidden
                      className='hidden lg:block w-px self-center h-[46px]'
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(255,255,255,0.26) 0%, rgba(156,158,160,0.26) 100%)',
                      }}
                    />
                  )}
                  <div className='flex-1 lg:max-w-[200px]'>
                    <Text size={TextSizeTypes.BODY} color={TextColorTypes.WHITE}>
                      {callout}
                    </Text>
                  </div>
                </React.Fragment>
              ))}
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}

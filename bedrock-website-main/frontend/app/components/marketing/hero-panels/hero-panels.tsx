'use client';

import React from 'react';
import Image from 'next/image';

import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Button } from '@/app/partials/button';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { Grid } from '@/app/partials/grid';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
} from '@/app/partials/heading';
import {
  renderPortableTextInline,
  hasPortableTextContent,
} from '@/app/lib/portable-text-utils';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';

import { HeroPanelsProps } from './types';

type BlockProps = {
  block: HeroPanelsProps;
  index: number;
};

export function HeroPanels({ block }: BlockProps) {
  const panels = block.panels || [];

  const desktopBgUrl =
    block.backgroundImage?.asset?.url || getSanityImageUrl(block.backgroundImage);
  const mobileBgUrl =
    block.mobileBackgroundImage?.asset?.url ||
    getSanityImageUrl(block.mobileBackgroundImage);

  const brandGlyphUrl =
    block.brandGlyph?.asset?.url || getSanityImageUrl(block.brandGlyph);

  const hasBgImage = Boolean(desktopBgUrl);

  if (panels.length === 0) return null;

  return (
    <Section
      size={SectionSizeTypes.XLARGE}
      className={`relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen overflow-hidden pt-36 md:pt-16 ${hasBgImage ? '' : 'hero-gradient'
        }`}
    >
      {/* Background image — desktop default, mobile override if set */}
      {hasBgImage && (
        <div className='absolute inset-0 z-0'>
          {mobileBgUrl ? (
            <>
              <Image
                src={mobileBgUrl}
                alt={block.mobileBackgroundImage?.alt || ''}
                fill
                className='object-cover block md:hidden'
                priority
                sizes='100vw'
              />
              <Image
                src={desktopBgUrl!}
                alt={block.backgroundImage?.alt || ''}
                fill
                className='object-cover hidden md:block'
                priority
                sizes='100vw'
              />
            </>
          ) : (
            <Image
              src={desktopBgUrl!}
              alt={block.backgroundImage?.alt || ''}
              fill
              className='object-cover'
              priority
              sizes='100vw'
            />
          )}
        </div>
      )}

      {brandGlyphUrl && (
        <div className='absolute z-10 pointer-events-none right-12 top-1/2 -translate-y-1/2 hidden lg:block'>
          <Image
            src={brandGlyphUrl}
            alt={block.brandGlyph?.alt || ''}
            width={120}
            height={120}
            className='w-20 h-auto lg:w-32'
          />
        </div>
      )}

      <Container>
        <div className='relative z-10 flex flex-col justify-center min-h-[50vh] lg:min-h-[60vh]'>
          <Grid
            cols={{ mobile: 1, tablet: 1, desktop: panels.length === 2 ? 2 : 1 }}
            gap='2xl'
            className='items-start'
          >
            {panels.map((panel, idx) => {
              const isSecond = panels.length === 2 && idx === 1;
              const alignClass = isSecond
                ? 'lg:text-right lg:items-end lg:ml-auto'
                : '';
              return (
                <div
                  key={idx}
                  className={`flex flex-col space-y-6 max-w-lg ${alignClass}`}
                >
                  <Heading
                    as={HeadingTagTypes.H1}
                    size={HeadingSizeTypes.H1}
                    color={HeadingColorTypes.GRADIENT}
                    className='pr-2 md:pr-4'
                    animationPreset='text.slideUp'
                  >
                    {renderPortableTextInline(panel.heading, { strongClassName: 'heading-bold-accent' })}
                  </Heading>
                  {hasPortableTextContent(panel.subHeading) && (
                    <Heading
                      size={HeadingSizeTypes.H5}
                      as={HeadingTagTypes.H6}
                      animationPreset='text.slideUp'
                    >
                      {renderPortableTextInline(panel.subHeading)}
                    </Heading>
                  )}
                  {shouldRenderCTA(panel.cta) && (
                    <div>
                      <Button
                        color={mapColorToButtonColor(panel.cta!.color)}
                        variant={mapVariantToButtonVariant(panel.cta!.variant)}
                        {...getLinkProps(panel.cta!.link)}
                        animationPreset='button.lift'
                      >
                        {panel.cta!.text}
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </Grid>
        </div>
      </Container>
    </Section>
  );
}

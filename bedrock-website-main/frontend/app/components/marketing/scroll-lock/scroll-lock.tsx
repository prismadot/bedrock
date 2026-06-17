'use client';

import React, { useEffect, useRef } from 'react';
import Image from 'next/image';
import { m } from 'motion/react';

import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { SectionHeading } from '@/app/partials/section-heading';
import { Heading, HeadingColorTypes, HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { Text, TextSizeTypes, TextColorTypes, TextTagTypes } from '@/app/partials/text';
import { Button } from '@/app/partials/button';
import { renderPortableTextInline } from '@/app/lib/portable-text-utils';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { urlForImage, getSanityImageUrl } from '@/sanity/lib/utils';

import { ScrollLockProps, ScrollLockSection } from './types';
import { useAutoAdvanceTabs } from './use-auto-advance-tabs';

type BlockProps = {
  block: ScrollLockProps;
  index: number;
};

const SIZE_MAP: Record<NonNullable<ScrollLockProps['sectionSize']>, SectionSizeTypes> = {
  sm: SectionSizeTypes.SMALL,
  md: SectionSizeTypes.MEDIUM,
  lg: SectionSizeTypes.LARGE,
};

const AUTO_ADVANCE_MS = 8000;

export function ScrollLock({ block }: BlockProps) {
  return <ScrollLockComponent {...block} />;
}

function getImageUrl(image: ScrollLockSection['image']): string | undefined {
  if (image?.asset?.url) return image.asset.url;
  const built = urlForImage(image as any);
  if (built) return built.url();
  return getSanityImageUrl(image as any) || undefined;
}

export function ScrollLockComponent({
  eyebrow,
  heading,
  subheading,
  sections,
  sectionSize = 'md',
  theme = 'dark',
}: ScrollLockProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const safeSections = Array.isArray(sections) ? sections : [];
  const { activeIndex, setActiveIndex, setEnabled } = useAutoAdvanceTabs({
    count: safeSections.length,
    intervalMs: AUTO_ADVANCE_MS,
  });

  useEffect(() => {
    if (!wrapperRef.current || safeSections.length <= 1) return;
    const node = wrapperRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => setEnabled(entry.isIntersecting),
      { threshold: 0.2 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [safeSections.length, setEnabled]);

  if (safeSections.length === 0) return null;

  const isDark = theme === 'dark';
  const sectionSizeToken = SIZE_MAP[sectionSize] || SectionSizeTypes.MEDIUM;

  return (
    <Section
      size={sectionSizeToken}
      className={`${isDark ? 'bg-accent-navy' : 'bg-white'} relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen`}
    >
      <Container>
        <SectionHeading
          eyebrow={eyebrow}
          heading={heading}
          subheading={subheading}
        />

        {/* Desktop: auto-advancing two-column tabbed reveal */}
        <div ref={wrapperRef} className='hidden lg:grid grid-cols-2 gap-24 mt-12 items-center'>
          <div className='flex flex-col gap-8'>
            {safeSections.map((section, index) => {
              const isActive = index === activeIndex;
              const sectionNumber = String(index + 1).padStart(2, '0');
              return (
                <button
                  key={index}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  aria-controls={`scroll-lock-panel-${index}`}
                  onClick={() => setActiveIndex(index)}
                  className={`text-left transition-opacity duration-700 ${isActive ? 'opacity-100' : 'opacity-60 hover:opacity-80'
                    }`}
                >
                  {/* Number + line */}
                  <div className='pb-0.5'>
                    <span className='block text-xs text-semantic-success font-sans'>
                      {sectionNumber}
                    </span>
                  </div>
                  <div className='relative h-px w-full bg-gradient-to-r from-white to-neutral-400 opacity-65'>
                    {isActive && (
                      <m.div
                        key={`progress-${activeIndex}-${index}`}
                        className='absolute top-1/2 -translate-y-1/2 left-0 h-0.5 rounded-full bg-semantic-success'
                        initial={{ width: '0%' }}
                        animate={{ width: '100%' }}
                        transition={{ duration: AUTO_ADVANCE_MS / 1000, ease: 'linear' }}
                      />
                    )}
                  </div>

                  {/* Title */}
                  <Heading
                    as={HeadingTagTypes.H3}
                    size={HeadingSizeTypes.H3}
                    color={HeadingColorTypes.INVERSE}
                    className='mt-8'
                  >
                    {section.title}
                  </Heading>

                  {isActive && (
                    <div className='mt-6 space-y-6'>
                      {/* Subhead — description rendered at 24px in accent-mist */}
                      <Heading
                        as={HeadingTagTypes.H6}
                        size={HeadingSizeTypes.H6}
                        className='text-accent-mist'
                      >
                        {renderPortableTextInline(section.description)}
                      </Heading>

                      {/* Features as bullet list */}
                      {section.features && section.features.length > 0 && (
                        <ul className='list-disc pl-5 space-y-2'>
                          {section.features.map((feature, fIdx) => (
                            <Text
                              key={fIdx}
                              as={TextTagTypes.LI}
                              size={TextSizeTypes.MEDIUM_BODY}
                              color={TextColorTypes.GRAY}
                              className={feature.style === 'bold' ? 'font-bold' : ''}
                            >
                              {feature.text}
                            </Text>
                          ))}
                        </ul>
                      )}

                      {shouldRenderCTA(section.cta) && (
                        <Button
                          color={mapColorToButtonColor(section.cta!.color)}
                          variant={mapVariantToButtonVariant(section.cta!.variant)}
                          {...getLinkProps(section.cta!.link)}
                        >
                          {section.cta!.text}
                        </Button>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>

          <div className='relative h-[600px] rounded-lg overflow-hidden'>
            {safeSections.map((section, index) => {
              if (index !== activeIndex) return null;
              const imageUrl = getImageUrl(section.image);
              if (!imageUrl) return null;
              return (
                <div
                  key={index}
                  id={`scroll-lock-panel-${index}`}
                  role='tabpanel'
                  className='absolute inset-0'
                >
                  <Image
                    src={imageUrl}
                    alt={section.image.alt || section.title}
                    fill
                    className='object-contain'
                    sizes='(min-width: 1024px) 50vw, 100vw'
                  />
                </div>
              );
            })}
          </div>
        </div>

        {/* Mobile: plain stacked render, no interactivity */}
        <div className='lg:hidden mt-8 space-y-12'>
          {safeSections.map((section, index) => {
            const imageUrl = getImageUrl(section.image);
            const sectionNumber = String(index + 1).padStart(2, '0');
            return (
              <div key={index} className='space-y-6'>
                {/* Number + line */}
                <div>
                  <div className='pb-0.5'>
                    <span className='block text-xs text-semantic-success font-sans'>
                      {sectionNumber}
                    </span>
                  </div>
                  <div className='h-px w-full bg-gradient-to-r from-white to-neutral-400 opacity-65' />
                </div>

                <Heading
                  as={HeadingTagTypes.H3}
                  size={HeadingSizeTypes.H3}
                  color={HeadingColorTypes.INVERSE}
                >
                  {section.title}
                </Heading>
                <Heading
                  as={HeadingTagTypes.H6}
                  size={HeadingSizeTypes.H6}
                  className='text-accent-mist'
                >
                  {renderPortableTextInline(section.description)}
                </Heading>
                {section.features && section.features.length > 0 && (
                  <ul className='list-disc pl-5 space-y-2'>
                    {section.features.map((feature, fIdx) => (
                      <Text
                        key={fIdx}
                        as={TextTagTypes.LI}
                        size={TextSizeTypes.MEDIUM_BODY}
                        color={TextColorTypes.GRAY}
                        className={feature.style === 'bold' ? 'font-bold' : ''}
                      >
                        {feature.text}
                      </Text>
                    ))}
                  </ul>
                )}

                {imageUrl && (
                  <div className='relative aspect-[4/3] rounded-lg overflow-hidden'>
                    <Image
                      src={imageUrl}
                      alt={section.image.alt || section.title}
                      fill
                      className='object-contain'
                      sizes='100vw'
                    />
                  </div>
                )}

                {shouldRenderCTA(section.cta) && (
                  <Button
                    color={mapColorToButtonColor(section.cta!.color)}
                    variant={mapVariantToButtonVariant(section.cta!.variant)}
                    {...getLinkProps(section.cta!.link)}
                  >
                    {section.cta!.text}
                  </Button>
                )}
              </div>
            );
          })}
        </div>
      </Container>
    </Section>
  );
}

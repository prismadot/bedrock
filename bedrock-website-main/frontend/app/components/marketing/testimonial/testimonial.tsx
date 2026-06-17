'use client';

import React, { useState } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { TestimonialProps, TestimonialItem } from './types';
import Image from 'next/image';

import { Text, TextSizeTypes, TextColorTypes } from '@/app/partials/text';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingSizeTypes,
} from '@/app/partials/heading';
import { SectionHeading } from '@/app/partials/section-heading';
import { useEntranceAnimation } from '@/app/lib/animations';
import { TestimonialStrip } from './testimonial-strip';
import { TestimonialQuoteIcon } from './testimonial-quote-icon';
import { formatAuthorRole } from './utils';

type TestimonialBlockProps = {
  block: TestimonialProps;
  index: number;
};

export function Testimonial({ block }: TestimonialBlockProps) {
  return (
    <TestimonialComponent
      testimonials={block.testimonials}
      labelText={block.labelText}
      heading={block.heading}
      subheading={block.subheading}
      autoAdvance={block.autoAdvance}
      showImages={block.showImages}
    />
  );
}

export default function TestimonialComponent({
  testimonials,
  labelText,
  heading,
  subheading,
  autoAdvance,
  showImages,
}: TestimonialProps) {
  if (!testimonials || testimonials.length === 0) {
    return null;
  }

  const useStripLayout = testimonials.length >= 3;

  return (
    <Section>
      <Container>
        <div className='flex flex-col gap-12'>
          <SectionHeading
            eyebrow={labelText}
            heading={heading}
            subheading={subheading}
          />

          {useStripLayout ? (
            <TestimonialStrip
              testimonials={testimonials}
              autoAdvance={autoAdvance}
              showImages={showImages}
            />
          ) : (
            <TestimonialHero
              testimonials={testimonials}
              showImages={showImages}
            />
          )}
        </div>
      </Container>
    </Section>
  );
}

function TestimonialHero({
  testimonials,
  showImages,
}: {
  testimonials: TestimonialItem[];
  showImages?: boolean;
}) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const paginationAnimation = useEntranceAnimation('text.fadeIn', { delay: 0.5 });

  const currentTestimonial = testimonials[currentIndex];
  const authorRole = formatAuthorRole(
    currentTestimonial.authorTitle,
    currentTestimonial.authorCompany,
  );

  return (
    <>
      <m.div
        className='testimonial-gradient border border-gray-600 text-left p-8 lg:p-16 lg:pr-[280px]'
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.4, delay: 0.2 }}
      >
        <AnimatePresence mode='wait'>
          <m.div
            key={currentIndex}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }}
          >
            <div className='mb-10 relative flex items-start gap-6'>
              <TestimonialQuoteIcon className='flex-shrink-0 mt-1' />
              <Heading size={HeadingSizeTypes.H4} animationPreset='text.slideUp'>
                {currentTestimonial.quote}
              </Heading>
            </div>

            <div className='flex items-center gap-3'>
              <m.div
                className='flex-shrink-0'
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.2 }}
              >
                {showImages && currentTestimonial.authorImage?.asset?.url && (
                  <Image
                    src={currentTestimonial.authorImage.asset.url}
                    alt={
                      currentTestimonial.authorImage.alt ||
                      currentTestimonial.authorName ||
                      currentTestimonial.authorCompany ||
                      ''
                    }
                    width={250}
                    height={250}
                    className='h-14 w-auto max-w-[180px] lg:h-16 object-contain'
                  />
                )}
              </m.div>

              <div className='text-left gap-2'>
                {currentTestimonial.authorName && (
                  <Text
                    size={TextSizeTypes.SMALL_BODY}
                    color={TextColorTypes.ACCENT_ALT}
                    animationPreset='text.fadeIn'
                  >
                    {currentTestimonial.authorName}
                  </Text>
                )}
                {authorRole && (
                  <Text
                    size={TextSizeTypes.SMALL_BODY}
                    color={TextColorTypes.ACCENT_ALT}
                    animationPreset='text.fadeIn'
                  >
                    {authorRole}
                  </Text>
                )}
              </div>
            </div>
          </m.div>
        </AnimatePresence>
      </m.div>

      {testimonials.length > 1 && (
        <m.div
          ref={paginationAnimation.ref}
          {...paginationAnimation.bind}
          className='flex justify-center items-center gap-4'
        >
          <div className='flex gap-2'>
            {testimonials.map((_, index) => (
              <m.button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`w-3 h-3 rounded-full transition-colors duration-200 ${
                  index === currentIndex
                    ? 'bg-brand-primary'
                    : 'bg-gray-300 hover:bg-gray-400'
                }`}
                aria-label={`Go to testimonial ${index + 1}`}
                whileHover={{ scale: 1.2 }}
                whileTap={{ scale: 0.9 }}
                animate={{
                  scale: index === currentIndex ? 1.1 : 1,
                }}
              />
            ))}
          </div>
        </m.div>
      )}
    </>
  );
}

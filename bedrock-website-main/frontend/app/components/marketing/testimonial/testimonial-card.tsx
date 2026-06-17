'use client';

import React from 'react';
import Image from 'next/image';
import { Heading, HeadingSizeTypes } from '@/app/partials/heading';
import { Text, TextSizeTypes, TextColorTypes } from '@/app/partials/text';
import { Label, LabelColorTypes } from '@/app/partials/label';
import { TestimonialQuoteIcon } from './testimonial-quote-icon';
import { formatAuthorRole } from './utils';
import type { TestimonialItem } from './types';

type Props = {
  testimonial: TestimonialItem;
  showImages?: boolean;
};

export function TestimonialStripCard({ testimonial, showImages }: Props) {
  const imageUrl = testimonial.authorImage?.asset?.url;
  const authorRole = formatAuthorRole(
    testimonial.authorTitle,
    testimonial.authorCompany,
  );
  const hasImage = Boolean(showImages && imageUrl);

  return (
    <div className='testimonial-gradient border border-gray-600 text-left p-8 lg:p-10 flex flex-col gap-6 h-full min-h-[286px]'>
      {testimonial.label && (
        <Label variant={LabelColorTypes.LIGHT} size='sm'>
          {testimonial.label}
        </Label>
      )}

      <div className='flex items-start gap-6 flex-1'>
        <TestimonialQuoteIcon className='flex-shrink-0 mt-1' />
        <Heading size={HeadingSizeTypes.H6} className='flex-1'>
          {testimonial.quote}
        </Heading>
      </div>

      {(hasImage || testimonial.authorName || authorRole) && (
        <div className='flex items-center gap-4 pt-4'>
          {hasImage && (
            <Image
              src={imageUrl!}
              alt={
                testimonial.authorImage?.alt ||
                testimonial.authorName ||
                testimonial.authorCompany ||
                ''
              }
              width={250}
              height={250}
              className='h-12 w-auto max-w-[160px] flex-shrink-0 object-contain'
            />
          )}
          {(testimonial.authorName || authorRole) && (
            <div className='min-w-0'>
              {testimonial.authorName && (
                <Text
                  size={TextSizeTypes.SMALL_BODY}
                  color={TextColorTypes.WHITE}
                >
                  {testimonial.authorName}
                </Text>
              )}
              {authorRole && (
                <Text
                  size={TextSizeTypes.SMALL_BODY}
                  color={TextColorTypes.ACCENT_ALT}
                >
                  {authorRole}
                </Text>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

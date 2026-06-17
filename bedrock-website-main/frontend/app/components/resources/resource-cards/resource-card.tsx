'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { createDataAttribute } from 'next-sanity';
import { m } from 'motion/react';
import { useEntranceAnimation, useAnimation } from '@/app/lib/animations';

import { Label, LabelColorTypes } from '@/app/partials/label';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { getContentUrl, type ContentType } from '@/app/utils/content-type-helper';
import { isDevelopment } from '@/app/lib/env-utils';
import { formatDateShort } from '@/app/utils/date-formatter';

const capitalizeWords = (str: string) =>
  str.replace('-', ' ').replace(/\b\w/g, (l) => l.toUpperCase());

export function ResourceCard({
  resource,
  variant: _variant,
}: {
  resource: any;
  variant?: string;
}) {
  // Add entrance animation for cards
  const cardAnimation = useEntranceAnimation('text.fadeIn');
  // Add hover animation for cards  
  const hoverAnimation = useAnimation('card.hover');
  const {
    _id,
    _type,
    title,
    slug,
    isGated,
    coverImage,
    publishedAt,
    articleType,
  } = resource;

  const attr = _id
    ? createDataAttribute({
      id: _id,
      type: _type,
      path: 'title',
    })
    : () => ({});

  // Get content type display name
  const getContentTypeLabel = (type: string) => {
    const labels: Record<string, string> = {
      article: resource.articleType === 'news' ? 'News' : 'Blog',
      collateral: resource.collateralType
        ? capitalizeWords(resource.collateralType)
        : 'Collateral',
      caseStudy: 'Case Study',
      whitepaper: 'Whitepaper',
      ebook: 'Ebook',
      webinar:
        resource.webinarType === 'upcoming'
          ? 'Upcoming Webinar'
          : 'On-Demand Webinar',
      event: (() => {
        if (resource.eventStructure === 'multi') {
          return (
            resource.multiEventCategory?.replace('-', ' ') || 'Multi Event'
          );
        }
        return resource.eventType?.replace('-', ' ') || 'Event';
      })(),
    };
    return labels[type] || type;
  };

  // Generate the correct URL based on content type
  const resourceUrl = getContentUrl(_type as ContentType, slug, resource.articleType);

  // Check if this is a news or blog article
  const isNewsOrBlog = _type === 'article' && (articleType === 'news' || articleType === 'blog' || !articleType);

  return (
    <m.article
      ref={cardAnimation.ref}
      {...cardAnimation.bind}
      {...hoverAnimation.bind}
      data-sanity={attr()}
      className='block transition-colors duration-200 overflow-hidden relative group after-resource-gradient'
    >
      <Link href={resourceUrl} className='block'>
        <div className='h-60 relative before-resource-overlay'>
          {coverImage?.asset?.url && (
            <Image
              src={coverImage.asset.url}
              alt={coverImage.alt || title}
              width={750}
              height={750}
              className='w-full h-full object-contain'
            />
          )}
        </div>

        <div className='px-6 py-10 lg:p-10 flex h-full lg:min-h-96'>
          <div className='flex flex-col gap-8 pr-6'>
            <div className='flex items-center gap-2'>
              <Label variant={LabelColorTypes.LIGHT}>{getContentTypeLabel(_type)}</Label>
              {isDevelopment() && isGated && (
                <Text as={TextTagTypes.SPAN}
                  size={TextSizeTypes.XSMALL_BODY}
                  className='bg-blue-100 text-blue-800 px-2 py-1 rounded-full'
                 animationPreset="text.fadeIn">
                  🔒 Gated
                </Text>
              )}
              {_type === 'event' &&
                resource.eventStructure === 'multi' &&
                resource.subEvents?.length > 0 && (
                  <Label>
                    {resource.subEvents.length} event
                    {resource.subEvents.length !== 1 ? 's' : ''}
                  </Label>
                )}
            </div>

            <div className='flex flex-col gap-4'>
              <Heading
                as={HeadingTagTypes.H5}
                size={HeadingSizeTypes.H5}
                animationPreset="text.slideUp"
              >
                {title}
              </Heading>

              {isNewsOrBlog && publishedAt && (
                <Text
                  as={TextTagTypes.SPAN}
                  size={TextSizeTypes.SMALL_BODY}
                  className='text-neutral-400'
                  animationPreset="text.fadeIn"
                >
                  {formatDateShort(publishedAt)}
                </Text>
              )}
            </div>
          </div>
        </div>
      </Link>
    </m.article>
  );
}

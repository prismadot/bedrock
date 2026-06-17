import React from 'react';
import Link from 'next/link';
import { SolutionCategoryCardProps } from './types';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';

export default function SolutionCategoryCard({
  title,
  slug,
  description,
  excerpt,
  solutionCount,
  className = '',
}: SolutionCategoryCardProps) {
  return (
    <Link
      href={`/solutions/${slug}`}
      className={`group rounded-lg border border-gray-200 p-6 hover:border-gray-300 hover:shadow-md transition-all duration-200 ${className}`}
    >
      <div className='mb-4'>
        <Heading as={HeadingTagTypes.H3}
          size={HeadingSizeTypes.H3}
          className='mb-2 group-hover:text-brand-primary transition-colors'
         animationPreset="text.slideUp">
          {title}
        </Heading>
        <Text size={TextSizeTypes.SMALL_BODY} className='mb-3' animationPreset="text.fadeIn">
          {excerpt || description}
        </Text>
        <div className='flex items-center justify-between'>
          <Text size={TextSizeTypes.SMALL_BODY} className='' animationPreset="text.fadeIn">
            {solutionCount} solution{solutionCount !== 1 ? 's' : ''}
          </Text>
          <div className='inline-flex items-center text-brand-primary group-hover:text-blue-800 transition-colors'>
            Explore
            <svg
              className='ml-1 w-4 h-4'
              fill='none'
              stroke='currentColor'
              viewBox='0 0 24 24'
            >
              <path
                strokeLinecap='round'
                strokeLinejoin='round'
                strokeWidth={2}
                d='M9 5l7 7-7 7'
              />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}

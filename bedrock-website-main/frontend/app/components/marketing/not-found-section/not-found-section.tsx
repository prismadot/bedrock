// @ts-nocheck

'use client';

import React from 'react';
import { HeroBanner } from '@/app/components/marketing/hero-banner';
import { HeadingSizeTypes } from '@/app/partials/heading';
import { NotFoundSectionProps } from './types';

// Variant configurations
const variantConfig = {
  page: {
    title: 'Page Not Found',
    description: 'The page you\'re looking for doesn\'t exist or has been moved.',
  },
  resources: {
    title: 'No Resources Found',
    description: 'We couldn\'t find any resources matching your criteria. Try adjusting your filters or search terms.',
  },
  general: {
    title: 'Something Went Wrong',
    description: 'We\'re sorry, but something unexpected happened. Please try again or contact our support team.',
  }
};

export function NotFoundSection({
  variant = 'general',
  title,
  description,
  settings
}: NotFoundSectionProps) {
  const config = variantConfig[variant];
  const displayTitle = title || config.title;
  const displayDescription = description || config.description;

  return (
    <HeroBanner
      block={{
        heading: displayTitle,
        subHeading: displayDescription,
        headingSize: HeadingSizeTypes.H1,
        backgroundImage: settings?.fallbackCoverImage,
        compact: true,
      }}
      index={0}
    />
  );
}
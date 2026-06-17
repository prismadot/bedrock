'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { useBannerDismissal } from '@/app/lib/banner-dismissal';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { linkResolver } from '@/sanity/lib/utils';
import { LinkType } from '@/app/types/navigation';

interface LinkData {
  text?: string;
  linkType: LinkType | string;
  href?: string;
  openInNewTab?: boolean;
  page?: string;
  resource?: string;
  solution?: string;
  solutionCategory?: string;
  parameters?: string;
}

interface BannerData {
  enabled: boolean;
  text: string;
  link?: LinkData;
  style: 'info' | 'warning' | 'success';
  dismissible: boolean;
}

interface HeaderBannerProps {
  banner: BannerData;
}

// Generate a stable banner ID based on content
const generateBannerId = (banner: BannerData): string => {
  // Create a simple hash of the banner content for a stable ID
  const content = `${banner.text}-${banner.style}-${banner.link?.href || ''}`;
  return `banner-${btoa(content).slice(0, 16)}`;
};

// Helper function to check if link has valid data by attempting to resolve it
const hasValidLinkData = (link: LinkData): boolean => {
  const resolvedUrl = linkResolver(link as any);
  return resolvedUrl !== null && resolvedUrl !== '#';
};

// Style variants for different banner types
const getStyleClasses = (style: string): string => {
  switch (style) {
    case 'warning':
      return 'bg-accent-lime text-brand-tertiary';
    case 'success':
      return 'bg-success text-brand-tertiary';
    case 'info':
    default:
      return 'bg-accent-mist text-brand-tertiary';
  }
};

export function HeaderBanner({ banner }: HeaderBannerProps) {
  const { isBannerDismissed, dismissBanner } = useBannerDismissal();

  const bannerId = banner.enabled ? generateBannerId(banner) : '';
  const isDismissed = banner.enabled && banner.dismissible && isBannerDismissed(bannerId);
  const shouldShow = banner.enabled && !isDismissed;

  // Don't render if banner shouldn't show
  if (!shouldShow) {
    return null;
  }

  const handleDismiss = () => {
    if (banner.dismissible) {
      dismissBanner(bannerId); // Uses default 24-hour duration
    }
  };

  const styleClasses = getStyleClasses(banner.style);

  const renderContent = () => {
    const bannerText = (
      <Text as={TextTagTypes.SPAN}
        size={TextSizeTypes.BODY}
        className="font-medium"
       animationPreset="text.fadeIn">
        {banner.text}
      </Text>
    );

    // If there's a valid link, render text + separate link
    if (banner.link && hasValidLinkData(banner.link)) {
      const url = linkResolver(banner.link as any) || '#';
      const isExternal = banner.link.linkType === LinkType.HREF || banner.link.linkType === 'href';
      const linkText = banner.link.text || 'Learn more'; // Fallback link text

      const linkElement = isExternal ? (
        <a
          href={url}
          target={banner.link.openInNewTab ? '_blank' : '_self'}
          rel={banner.link.openInNewTab ? 'noopener noreferrer' : undefined}
          className="underline hover:no-underline focus:no-underline focus:outline-none ml-1"
        >
          {linkText}
        </a>
      ) : (
        <Link href={url} className="underline hover:no-underline focus:no-underline focus:outline-none ml-1">
          {linkText}
        </Link>
      );

      return (
        <>
          {bannerText}
          {linkElement}
        </>
      );
    }

    return bannerText;
  };

  return (
    <div className={`${styleClasses} py-2 px-4`}>
      <div className="container mx-auto">
        <div className="flex items-center justify-center relative">
          {/* Banner Content */}
          <div className="text-center">
            {renderContent()}
          </div>

          {/* Dismiss Button */}
          {banner.dismissible && (
            <button
              onClick={handleDismiss}
              className="absolute right-0 p-1 rounded hover:bg-black/10 focus:bg-black/10 focus:outline-none transition-colors"
              aria-label="Dismiss banner"
              type="button"
            >
              <svg
                className="w-4 h-4"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
'use client';

import React, { useEffect, useState } from 'react';
import { useBannerDismissal } from '@/app/lib/banner-dismissal';

interface BannerData {
  enabled: boolean;
  text: string;
  style: 'info' | 'warning' | 'success';
  dismissible: boolean;
}

interface HeaderSpacerProps {
  banner?: BannerData;
  children: React.ReactNode;
}

// Generate a stable banner ID based on content (same logic as HeaderBanner)
const generateBannerId = (banner: BannerData): string => {
  const content = `${banner.text}-${banner.style}`;
  return `banner-${btoa(content).slice(0, 16)}`;
};

export function HeaderSpacer({ banner, children }: HeaderSpacerProps) {
  const { isBannerDismissed } = useBannerDismissal();
  const [isClient, setIsClient] = useState(false);

  // Track when we're on the client to avoid hydration mismatches
  useEffect(() => {
    setIsClient(true);
  }, []);

  // Determine if banner should be shown
  const shouldShowBanner = banner?.enabled && (
    !banner.dismissible || 
    !isClient || 
    !isBannerDismissed(generateBannerId(banner))
  );

  // Adjust top padding based on banner visibility
  // Standard header is h-16 (4rem/64px) + search bar ~72px = ~136px total
  // pt-36 (9rem/144px) for base, pt-44 (11rem/176px) with banner
  const paddingClass = shouldShowBanner ? 'pt-44' : 'pt-36';

  return (
    <section className={`min-h-screen ${paddingClass}`}>
      {children}
    </section>
  );
}
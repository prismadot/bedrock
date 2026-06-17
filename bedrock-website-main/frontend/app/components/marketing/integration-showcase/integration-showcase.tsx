'use client';

import React, { useState, useMemo, useEffect, useCallback, Suspense } from 'react';
import { m } from 'motion/react';
import Image from 'next/image';
import { usePathname, useSearchParams } from 'next/navigation';
import { IntegrationShowcaseProps } from './types';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { Tabs } from '@/app/partials/tabs';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { useEntranceAnimation } from '@/app/lib/animations';

type IntegrationShowcaseBlockProps = {
  block: IntegrationShowcaseProps;
  index: number;
};

export function IntegrationShowcase({ block }: IntegrationShowcaseBlockProps) {
  return (
    <Suspense fallback={<IntegrationShowcaseFallback {...block} />}>
      <IntegrationShowcaseComponent {...block} />
    </Suspense>
  );
}

function IntegrationCard({ integration }: { integration: any }) {
  const integrationLogo = getSanityImageUrl(integration.logo);
  const cardAnimation = useEntranceAnimation('text.fadeIn');

  return (
    <div
      className='py-6 lg:px-6 flex flex-col lg:flex-row gap-6 max-w-6xl'
    >
      {/* Logo */}
      <div
        className='flex justify-center items-center card-gradient w-48 h-48'
      >
        {integrationLogo && (
          <Image
            src={integrationLogo}
            alt={integration.logo.alt || integration.title}
            width={40}
            height={40}
            className='w-16 h-16 object-contain'
          />
        )}
      </div>

      {/* Content */}
      <div className='flex-1 gap-8 pr-6'>
        <Heading
          as={HeadingTagTypes.H4}
          size={HeadingSizeTypes.H4}
          className='mb-3'
          animationPreset="text.slideUp"
        >
          {integration.title}
        </Heading>
        <Text
          size={TextSizeTypes.BODY}
          color={TextColorTypes.GRAY}
          animationPreset="text.fadeIn"
        >
          {integration.description}
        </Text>
      </div>
    </div>
  );
}

// Fallback component that doesn't use useSearchParams() for SSG compatibility
function IntegrationShowcaseFallback({
  categories = [],
  integrations = [],
  className = '',
}: IntegrationShowcaseProps) {
  // Initialize with 'all' tab for SSG
  const activeTab = 'all';

  // Create tabs array with "All" as the first option, then dynamic categories
  const tabs = useMemo(() => {
    return [
      { id: 'all', label: 'All' },
      ...categories.map((category) => ({
        id: category.id,
        label: category.label.toUpperCase(),
      })),
    ];
  }, [categories]);

  // Show all integrations during SSG
  const filteredIntegrations = integrations;

  // Don't render if no categories are defined
  if (!categories.length) {
    return (
      <Section size={SectionSizeTypes.XLARGE} className={`${className}`}>
        <Container>
          <div className='text-center py-12'>
            <Text size={TextSizeTypes.LARGE_BODY} className='' animationPreset="text.fadeIn">
              No categories defined for this integration showcase.
            </Text>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section className={`${className}`}>
      <Container>
        {/* Tab Switcher */}
        <div className='mb-12 flex justify-center'>
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={() => { }} // No-op during SSG
          />
        </div>

        {/* Integration Cards */}
        <div className='flex flex-col items-center'>
          {filteredIntegrations.length > 0 ? (
            filteredIntegrations.map((integration, index) => (
              <IntegrationCard key={index} integration={integration} />
            ))
          ) : (
            <div className='text-center py-12'>
              <Text size={TextSizeTypes.BODY} className='' animationPreset="text.fadeIn">
                No integrations found for the selected category.
              </Text>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

export default function IntegrationShowcaseComponent({
  categories = [],
  integrations = [],
  className = '',
}: IntegrationShowcaseProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Parse and decode hash from URL
  const getHashFromUrl = useCallback(() => {
    if (typeof window === 'undefined') return '';

    const hash = window.location.hash.slice(1);
    if (!hash) return '';

    try {
      return decodeURIComponent(hash);
    } catch (e) {
      return hash;
    }
  }, []);

  // Initialize with 'all' to ensure consistent server/client rendering
  const [activeTab, setActiveTab] = useState('all');
  const [mounted, setMounted] = useState(false);

  // Create tabs array with "All" as the first option, then dynamic categories
  const tabs = useMemo(() => {
    return [
      { id: 'all', label: 'All' },
      ...categories.map((category) => ({
        id: category.id,
        label: category.label.toUpperCase(),
      })),
    ];
  }, [categories]);

  const validTabIds = useMemo(() => tabs.map((tab) => tab.id), [tabs]);

  // Filter integrations based on active tab
  const filteredIntegrations = useMemo(() => {
    if (activeTab === 'all') {
      return integrations;
    }
    return integrations.filter(
      (integration) => integration.category === activeTab
    );
  }, [integrations, activeTab]);

  // Handle mounting and initial hash sync
  useEffect(() => {
    setMounted(true);

    const hash = getHashFromUrl();
    if (hash && validTabIds.includes(hash)) {
      setActiveTab(hash);
    } else {
      setActiveTab('all');
    }
  }, [getHashFromUrl, validTabIds]);

  // Listen for hash changes (including navigation)
  useEffect(() => {
    if (!mounted) return;

    const handleHashChange = () => {
      const hash = getHashFromUrl();

      if (hash && validTabIds.includes(hash)) {
        setActiveTab(hash);
      } else if (!hash) {
        setActiveTab('all');
      }
    };

    // Check immediately in case hash changed while component was mounting
    handleHashChange();

    // Listen for future changes
    window.addEventListener('hashchange', handleHashChange);

    // Also listen for popstate in case navigation is using history API
    window.addEventListener('popstate', handleHashChange);

    return () => {
      window.removeEventListener('hashchange', handleHashChange);
      window.removeEventListener('popstate', handleHashChange);
    };
  }, [mounted, validTabIds, getHashFromUrl]);

  // Additional effect to handle pathname/searchParams changes
  useEffect(() => {
    if (!mounted) return;

    // Small delay to ensure hash is updated after navigation
    const timer = setTimeout(() => {
      const hash = getHashFromUrl();
      if (hash && validTabIds.includes(hash)) {
        setActiveTab(hash);
      } else if (!hash) {
        setActiveTab('all');
      }
    }, 10);

    return () => clearTimeout(timer);
  }, [pathname, searchParams, mounted, validTabIds, getHashFromUrl]);

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);

    if (tabId === 'all') {
      // Remove hash when selecting 'all'
      if (window.location.hash) {
        history.pushState(
          null,
          '',
          window.location.pathname + window.location.search
        );
      }
    } else {
      // Encode the tab ID when setting as hash
      window.location.hash = encodeURIComponent(tabId);
    }
  };

  // Don't render if no categories are defined
  if (!categories.length) {
    return (
      <Section size={SectionSizeTypes.XLARGE} className={`${className}`}>
        <Container>
          <div className='text-center py-12'>
            <Text size={TextSizeTypes.LARGE_BODY} className='' animationPreset="text.fadeIn">
              No categories defined for this integration showcase.
            </Text>
          </div>
        </Container>
      </Section>
    );
  }

  return (
    <Section className={`${className}`}>
      <Container>
        {/* Tab Switcher */}
        <div className='mb-12 flex justify-center'>
          <Tabs
            tabs={tabs}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          // variant='tight'
          />
        </div>

        {/* Integration Cards */}
        <div className='flex flex-col items-center'>
          {filteredIntegrations.length > 0 ? (
            filteredIntegrations.map((integration, index) => (
              <IntegrationCard key={index} integration={integration} />
            ))
          ) : (
            <div className='text-center py-12'>
              <Text size={TextSizeTypes.BODY} className='' animationPreset="text.fadeIn">
                No integrations found for the selected category.
              </Text>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

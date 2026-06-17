import React from 'react';
import { HeroSection } from '@/app/components/marketing/hero-banner';
import { CalloutBanner } from '@/app/components/marketing/callout-section';

interface SlugComponentRendererProps {
  components: any;
  placement: 'before' | 'after';
}

function renderComponent(component: any) {
  switch (component._type) {
    case 'heroBanner':
      return (
        <HeroSection
          key={component._key}
          heading={component.heading}
          subHeading={component.subHeading}
          description={component.description}
          backgroundImage={component.backgroundImage}
          cta={component.cta}
        />
      );
    case 'calloutSection':
      return (
        <CalloutBanner
          key={component._key}
          heading={component.heading}
          cta={component.cta}
          secondaryCta={component.secondaryCta}
          backgroundColor={component.backgroundColor}
        />
      );

    default:
      console.warn(`Unknown component type: ${component._type}`);
      return null;
  }
}

export function SlugComponentRenderer({
  components,
  placement,
}: SlugComponentRendererProps) {

  if (!components?.length) {
    return null;
  }

  const componentsToRender = components
    .filter((item: any) => item.placement === placement)
    .map((item: any) => item.component[0]);

  if (componentsToRender.length === 0) {
    return null;
  }

  return <>{componentsToRender.map(renderComponent)}</>;
}

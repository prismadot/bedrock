import React, { useState } from 'react';
import Image from 'next/image';
import classNames from 'classnames';
import { DataJourneyProps } from './types';
import { Tabs } from '@/app/partials/tabs';
import { Grid } from '@/app/partials/grid';
import { Button } from '@/app/partials/button';
import { Heading, HeadingSizeTypes } from '@/app/partials/heading';
import { SectionHeading } from '@/app/partials/section-heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';

type DataJourneyBlockProps = {
  block: DataJourneyProps;
  index: number;
};

export function DataJourney({ block }: DataJourneyBlockProps) {
  return (
    <DataJourneyComponent
      label={block.label}
      heading={block.heading}
      description={block.description}
      tabs={block.tabs}
      cta={block.cta}
    />
  );
}

function JourneyCard({ card }: { card: any }) {
  const cardImage = getSanityImageUrl(card.image);

  return (
    <div className='text-left'>
      {/* Card Image */}
      <div>
        {cardImage && (
          <Image
            src={cardImage}
            alt={card.title}
            width={750}
            height={750}
            className='object-contain w-20 h-20 mb-10'
          />
        )}
      </div>

      {/* Card Content */}
      <div className='flex flex-col gap-8 pr-6'>
        <Heading size={HeadingSizeTypes.H4} className='' animationPreset="text.slideUp">
          {card.title}
        </Heading>
        <Text size={TextSizeTypes.BODY} className='' animationPreset="text.fadeIn">
          {card.description}
        </Text>
      </div>
    </div>
  );
}

// This is the actual UI component
export default function DataJourneyComponent({
  label,
  heading,
  description,
  tabs,
  cta,
  className = '',
}: DataJourneyProps) {

  const classes = classNames(
    'space-y-8 space-y-12',
    className
  );
  const [activeTab, setActiveTab] = useState(tabs[0]?.id || '');

  const currentTab = tabs.find((tab) => tab.id === activeTab) || tabs[0];

  const tabItems = tabs.map((tab) => ({
    id: tab.id,
    label: tab.label,
  }));

  return (
    <Section>
      <Container className={classes}>
        {/* Section Header */}
        <SectionHeading
          eyebrow={label}
          heading={heading}
          subheading={description}
        />
        {/* Tab Switcher */}

        <div className='flex lg:justify-center'>
          <Tabs
            tabs={tabItems}
            activeTab={activeTab}
            onTabChange={setActiveTab}
            variant='default'
          />
        </div>

        {/* Journey Cards */}

        <Grid
          cols={{ mobile: 1, tablet: 2, desktop: 3 }}
          gap='md'
          className='min-h-[344px]'
        >
          {currentTab?.cards.map((card, index) => (
            <JourneyCard key={index} card={card} />
          ))}
        </Grid>


        {/* CTA Button */}
        <div className='section-cta'>
          {shouldRenderCTA(cta) && (
            <Button color={mapColorToButtonColor(cta.color)}
              variant={mapVariantToButtonVariant(cta.variant)}
              {...getLinkProps(cta.link)}
              animationPreset="button.lift">
              {cta.text}
            </Button>
          )}
        </div>
      </Container>
    </Section>
  );
}

import React from 'react';
import classNames from 'classnames';

import { Container } from '@/app/partials/container';
import {
  Button,
  ButtonSize,
  ButtonType,
} from '@/app/partials/button';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { ResourceCard } from '@/app/components/resources/resource-cards/resource-card';
import { ResourceCardsProps } from './types';
import { Grid } from '@/app/partials/grid';
import { Section } from '@/app/partials/section';
import { SectionHeading } from '@/app/partials/section-heading';

type ResourceCardsBlockProps = {
  block: ResourceCardsProps;
  index: number;
};

export function ResourceCards({ block }: ResourceCardsBlockProps) {
  return (
    <ResourceCardsComponent
      heading={block.heading}
      subHeading={block.subHeading}
      selectedResources={block.selectedResources}
      cta={block.cta}
      columns={block.columns}
      variant={block.variant}
    />
  );
}

export default function ResourceCardsComponent({
  heading,
  subHeading,
  selectedResources,
  cta,
  variant,
  columns,
  className = '',
}: ResourceCardsProps) {
  const containerClasses = classNames(
    'space-y-8',
    className
  );

  const renderResourceCards = () => {
    return selectedResources.map((resource, index) => (
      <ResourceCard key={index} resource={resource} variant={variant} />
    ));
  };

  return (
    <Section>
      <Container className={containerClasses}>

        <SectionHeading
          heading={heading}
          subheading={subHeading}
        />

        {variant === 'standard' ? (
          <Grid
            gap='md'
            cols={{ desktop: columns || 3 }}
            className='mb-12 lg:mb-16 pb-10'
          >
            {renderResourceCards()}
          </Grid>
        ) : (
          <Container className='mb-12 lg:mb-16 pb-10'>
            {renderResourceCards()}
          </Container>
        )}

        <div className='section-cta'>
          {shouldRenderCTA(cta) && (
            <Button as={ButtonType.LINK}
              color={mapColorToButtonColor(cta.color)}
              variant={mapVariantToButtonVariant(cta.variant)}
              size={ButtonSize.LG}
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

import React from 'react';
import Image from 'next/image';

import { BenefitsSectionProps } from './types';
import { Grid } from '@/app/partials/grid';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Button, ButtonSize } from '@/app/partials/button';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';

type BenefitsSectionBlockProps = {
  block: BenefitsSectionProps;
  index: number;
};

export function BenefitsSection({ block }: BenefitsSectionBlockProps) {
  return (
    <BenefitsSectionComponent
      heading={block.heading}
      headingColor={block.headingColor}
      benefits={block.benefits}
      cta={block.cta}
    />
  );
}

function BenefitCard({ benefit }: { benefit: any }) {
  const benefitIcon = getSanityImageUrl(benefit.icon);

  return (
    <div className='pr-6'>
      {benefitIcon && (
        <Image
          src={benefitIcon}
          alt={benefit.icon.alt || 'Feature Card Icon'}
          width={750}
          height={750}
          className='object-contain w-20 h-20 mb-10'
        />
      )}
      <Heading size={HeadingSizeTypes.H4}
        as={HeadingTagTypes.H4}
        className='mb-6 min-two-lines'
        animationPreset="text.slideUp">
        {benefit.title}
      </Heading>
      <Text size={TextSizeTypes.LARGE_BODY} animationPreset="text.fadeIn">{benefit.description}</Text>
    </div>
  );
}

export default function BenefitsSectionComponent({
  heading,
  headingColor = 'gradient',
  benefits,
  cta,
}: BenefitsSectionProps) {
  return (
    <Section>
      <Container>
        <div className='text-left mb-12 max-w-1/2'>
          <Heading size={HeadingSizeTypes.H3}
            as={HeadingTagTypes.H3}
            color={
              headingColor === 'gradient'
                ? HeadingColorTypes.GRADIENT
                : HeadingColorTypes.ACCENT
            }
            animationPreset="text.slideUp">
            {heading}
          </Heading>
        </div>

        <Grid
          cols={{ desktop: benefits.length < 3 ? 2 : 3 }}
          className='mb-12'
          gap='md'
        >
          {benefits.map((benefit, index) => (
            <BenefitCard key={index} benefit={benefit} />
          ))}
        </Grid>

        <div className='section-cta'>
          {shouldRenderCTA(cta) && (
            <Button size={ButtonSize.LG}
              color={mapColorToButtonColor(cta.color)}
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

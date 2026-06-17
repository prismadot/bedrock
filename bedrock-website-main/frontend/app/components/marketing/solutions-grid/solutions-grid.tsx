import React from 'react';
import Image from 'next/image';
import { ArrowRightIcon } from '@heroicons/react/20/solid';
import { SolutionsGridProps } from './types';
import { Grid } from '@/app/partials/grid';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
} from '@/app/partials/heading';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import { Button, ButtonType } from '@/app/partials/button';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { SectionHeading } from '@/app/partials/section-heading';

type SolutionsGridBlockProps = {
  block: SolutionsGridProps;
  index: number;
};

export function SolutionsGrid({ block }: SolutionsGridBlockProps) {
  return (
    <SolutionsGridComponent
      solutions={block.solutions}
      heading={block.heading}
      subheading={block.subheading}
      labelText={block.labelText}
    />
  );
}

function SolutionCard({ solution }: { solution: any }) {
  const cardIcon = getSanityImageUrl(solution.cardIcon);

  return (
    <div className='flex flex-col h-full pr-6'>
      {cardIcon && (
        <Image
          src={cardIcon}
          alt={solution?.cardIcon?.alt || 'Solution Card Icon'}
          width={750}
          height={750}
          className='object-contain w-20 h-20 mb-6'
        />
      )}

      {/* Thin gradient line below icon — matches scroll-lock pattern */}
      <div className='h-px w-full bg-gradient-to-r from-white to-neutral-400 opacity-65 mb-8' />

      <div className='flex flex-col flex-1 space-y-6'>
        {/* Title — white */}
        <Heading
          as={HeadingTagTypes.H4}
          size={HeadingSizeTypes.H4}
          color={HeadingColorTypes.INVERSE}
          animationPreset='text.slideUp'
        >
          {solution.title}
        </Heading>

        {/* Description — lavender body paragraph */}
        <Text
          size={TextSizeTypes.MEDIUM_BODY}
          color={TextColorTypes.ACCENT_ALT}
          animationPreset='text.fadeIn'
        >
          {solution.description}
        </Text>

        {/* Subhead — lime tagline below the body */}
        {solution.subhead && (
          <Heading
            as={HeadingTagTypes.H6}
            size={HeadingSizeTypes.H6}
            color={HeadingColorTypes.ACCENT}
            animationPreset='text.slideUp'
          >
            {solution.subhead}
          </Heading>
        )}

        {shouldRenderCTA(solution.cta) && (
          <div className='mt-auto'>
            <Button
              color={mapColorToButtonColor(solution.cta.color)}
              variant={mapVariantToButtonVariant(solution.cta.variant)}
              as={ButtonType.LINK}
              className='border-none text-gray-50 pl-0'
              {...getLinkProps(solution.cta.link)}
              animationPreset='button.lift'
            >
              {solution.cta.text}
              <ArrowRightIcon className='w-4 h-4 ml-1' />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

export function SolutionsGridComponent({
  solutions,
  heading = '',
  subheading = '',
  labelText,
  className = '',
}: SolutionsGridProps) {
  return (
    <Section className={`${className}`}>
      <Container>
        <SectionHeading
          eyebrow={labelText}
          heading={heading}
          subheading={subheading}
        />

        <Grid
          gap='2xl'
          cols={{
            desktop:
              solutions.length === 4
                ? 2
                : solutions.length < 5
                ? solutions.length
                : 3,
          }}
          className='pt-12 gap-x-6'
        >
          {solutions.map((solution, index) => (
            <SolutionCard key={index} solution={solution} />
          ))}
        </Grid>
      </Container>
    </Section>
  );
}

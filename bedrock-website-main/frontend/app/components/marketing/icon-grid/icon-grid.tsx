'use client';

import React from 'react';
import { m } from 'motion/react';
import Image from 'next/image';
import classNames from 'classnames';
import { IconGridProps } from './types';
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
import { useEntranceAnimation } from '@/app/lib/animations';

type IconGridBlockProps = {
  block: IconGridProps;
  index: number;
};

export function IconGrid({ block }: IconGridBlockProps) {
  return (
    <IconGridComponent
      sectionHeading={block.sectionHeading}
      items={block.items}
      cta={block.cta}
    />
  );
}

function GridItemCard({ item }: { item: any }) {
  const itemIcon = getSanityImageUrl(item.icon);

  return (
    <m.div
      className='text-left'
      whileHover={{ y: -8, transition: { duration: 0.2 } }}
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
    >
      {/* Item Icon */}
      <m.div
        whileHover={{
          scale: 1.1,
          rotate: [0, -5, 5, -5, 5, 0],
          transition: { duration: 0.3 }
        }}
      >
        {itemIcon && (
          <Image
            src={itemIcon}
            alt={item.title}
            width={750}
            height={750}
            className='object-contain w-20 h-20 mb-10'
          />
        )}
      </m.div>

      {/* Item Content */}
      <div className='flex flex-col gap-8 pr-6'>
        <Heading
          size={HeadingSizeTypes.H4}
          className=''
          animationPreset="text.slideUp"
        >
          {item.title}
        </Heading>
        <Text
          size={TextSizeTypes.BODY}
          className=''
          animationPreset="text.fadeIn"
        >
          {item.description}
        </Text>
      </div>
    </m.div>
  );
}

export default function IconGridComponent({
  sectionHeading,
  items,
  cta,
  className = '',
}: IconGridProps) {
  const ctaAnimation = useEntranceAnimation('text.fadeIn', { delay: 0.3 });

  const classes = classNames(
    'space-y-8 space-y-12',
    className
  );

  return (
    <Section>
      <Container className={classes}>
        {/* Section Header */}
        {sectionHeading && (
          <SectionHeading
            eyebrow={sectionHeading.eyebrow}
            heading={sectionHeading.heading}
            subheading={sectionHeading.subheading}
            animationPreset="text.slideUp"
          />
        )}

        {/* Grid Items */}
        <Grid
          cols={{ mobile: 1, tablet: 2, desktop: 3 }}
          gap='md'
          className='min-h-[344px]'
        >
          {items.map((item, index) => (
            <m.div
              key={index}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                duration: 0.3,
                delay: index * 0.1,
                ease: [0.25, 0.46, 0.45, 0.94]
              }}
            >
              <GridItemCard item={item} />
            </m.div>
          ))}
        </Grid>

        {/* CTA Button */}
        <m.div
          ref={ctaAnimation.ref}
          {...ctaAnimation.bind}
          className='section-cta'
        >
          {shouldRenderCTA(cta) && (
            <Button
              color={mapColorToButtonColor(cta.color)}
              variant={mapVariantToButtonVariant(cta.variant)}
              animationPreset="button.lift"
              {...getLinkProps(cta.link)}
            >
              {cta.text}
            </Button>
          )}
        </m.div>
      </Container>
    </Section>
  );
}
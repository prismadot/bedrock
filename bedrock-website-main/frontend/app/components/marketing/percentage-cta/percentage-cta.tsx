'use client';

import React, { useEffect, useRef } from 'react';
import {
  animate,
  m,
  useInView,
  useMotionValue,
  useTransform,
} from 'motion/react';
import { PercentageCtaProps } from './types';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
} from '@/app/partials/heading';
import { Button, ButtonSize, ButtonType } from '@/app/partials/button';
import { SectionHeading } from '@/app/partials/section-heading';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';

/**
 * Parses "100%" / "100×" / "25x" / "1.5K" into number + suffix, animates the
 * number from 0 → target when the element first scrolls into view, then
 * appends the suffix.
 */
function AnimatedStat({ value }: { value: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });

  const match = value.match(/^([\d.]+)(.*)$/);
  const numericPart = match?.[1] ?? '';
  const suffix = match?.[2] ?? '';
  const target = numericPart ? parseFloat(numericPart) : 0;
  const isFloat = numericPart.includes('.');
  const hasNumber = match !== null && !Number.isNaN(target);

  const count = useMotionValue(0);
  const rounded = useTransform(count, (latest) =>
    isFloat ? latest.toFixed(1) : Math.round(latest).toString()
  );

  useEffect(() => {
    if (!hasNumber || !inView) return;
    const controls = animate(count, target, {
      duration: 1.5,
      ease: 'easeOut',
    });
    return () => controls.stop();
  }, [hasNumber, inView, target, count]);

  if (!hasNumber) {
    return <span ref={ref}>{value}</span>;
  }
  return (
    <span ref={ref}>
      <m.span>{rounded}</m.span>
      {suffix}
    </span>
  );
}

type PercentageCtaBlockProps = {
  block: PercentageCtaProps;
  index: number;
};

export function PercentageCta({ block }: PercentageCtaBlockProps) {
  return (
    <PercentageCtaComponent
      heading={block.heading}
      labelText={block.labelText}
      statistics={block.statistics}
      buttonHeading={block.buttonHeading}
      cta={block.cta}
    />
  );
}

export default function PercentageCtaComponent({
  heading = '',
  labelText,
  statistics,
  buttonHeading,
  cta,
  className = '',
}: PercentageCtaProps) {
  return (
    <Section className={className}>
      <Container className='space-y-6 md:space-y-12'>
        {(labelText || heading) && (
          <SectionHeading eyebrow={labelText} heading={heading} />
        )}

        <div className='bg-brand-primary p-6 md:p-10'>
          <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8'>
            {statistics.map((stat, index) => (
              <div
                key={index}
                className='flex flex-col md:pl-8 md:border-l md:border-white/20'
              >
                <span className='font-display font-bold text-6xl md:text-[80px] leading-[130%] text-white'>
                  <AnimatedStat value={stat.percentage} />
                </span>
                <span className='font-sans font-normal text-base md:text-lg leading-[110%] text-white uppercase mt-2'>
                  {stat.description}
                </span>
              </div>
            ))}
          </div>
        </div>

        {shouldRenderCTA(cta) && (
          <div className='section-cta'>
            <Heading
              as={HeadingTagTypes.H4}
              size={HeadingSizeTypes.H4}
              color={HeadingColorTypes.PRIMARY}
              animationPreset='text.slideUp'
            >
              {buttonHeading}
            </Heading>
            <div>
              <Button
                as={ButtonType.LINK}
                size={ButtonSize.LG}
                color={mapColorToButtonColor(cta.color)}
                variant={mapVariantToButtonVariant(cta.variant)}
                {...getLinkProps(cta.link)}
                animationPreset='button.lift'
              >
                {cta.text}
              </Button>
            </div>
          </div>
        )}
      </Container>
    </Section>
  );
}

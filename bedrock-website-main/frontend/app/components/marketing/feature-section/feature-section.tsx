'use client';

import React from 'react';
import { m } from 'motion/react';
import { FeatureSectionProps } from './types';
import { Grid } from '@/app/partials/grid';
import { Button } from '@/app/partials/button';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
} from '@/app/partials/heading';
import {
  Text,
  TextColorTypes,
  TextSizeTypes,
  TextTagTypes,
} from '@/app/partials/text';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';
import { TextInput, InputTypes } from '@/app/partials/text-input';
import { getSanityImageUrl } from '@/sanity/lib/utils';
import { Image } from 'next-sanity/image';
import { useEntranceAnimation } from '@/app/lib/animations';
import { PortableText } from '@/app/components/content/portable-text';

type FeatureSectionBlockProps = {
  block: FeatureSectionProps;
  index: number;
};

export function FeatureSection({ block }: FeatureSectionBlockProps) {
  return (
    <FeatureSectionComponent
      eyebrow={block.eyebrow}
      heading={block.heading}
      subHeading={block.subHeading}
      input={block.input}
      cta={block.cta}
      ctaText={block.ctaText}
      variant={block.variant}
      image={block.image}
    />
  );
}

export default function FeatureSectionComponent({
  eyebrow,
  heading,
  subHeading,
  input,
  cta,
  ctaText,
  variant = 'contained',
  image,
  className = '',
}: FeatureSectionProps) {
  const featureImage = getSanityImageUrl(image);
  const contentAnimation = useEntranceAnimation('text.slideIn');
  const imageAnimation = useEntranceAnimation('text.slideUp', { delay: 0.3 });

  return (
    <Section className={`${className}`}>
      <Container>
        <Grid cols={{ mobile: 1, desktop: 2 }} gap='xl'>
          <m.div
            ref={contentAnimation.ref}
            {...contentAnimation.bind}
            className={`pl-3 max-w-3xl flex flex-col gap-2 ${variant === 'full' ? 'justify-center' : ''}`}
          >
            {eyebrow && (
              <Text
                as={TextTagTypes.SPAN}
                size={TextSizeTypes.XSMALL_BODY}
                color={TextColorTypes.ACCENT}
                aria-hidden='true'
                className='border-b-[0.5px] border-gray-300 pb-1'
                animationPreset="text.fadeIn"
              >
                {eyebrow}
              </Text>
            )}

            <Heading
              size={HeadingSizeTypes.H2}
              color={HeadingColorTypes.GRADIENT}
              className='mt-10'
              animationPreset="text.slideUp"
            >
              {heading}
            </Heading>

            {input && (
              <m.div
                className='relative'
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.4 }}
              >
                <TextInput
                  id='user-input'
                  label=''
                  type={InputTypes.TEXT}
                  placeholder='User input'
                  className='border-b border-gray-900 focus:ring-black mb-3'
                />
              </m.div>
            )}

            {subHeading && (
              <>
                {typeof subHeading === 'string' ? (
                  <Text
                    animationPreset="text.fadeIn"
                    size={TextSizeTypes.LARGE_BODY}
                    className="mb-6"
                  >
                    {subHeading}
                  </Text>
                ) : (
                  <PortableText
                    value={subHeading}
                    size={TextSizeTypes.LARGE_BODY}
                    textColor="text-white"
                  />
                )}
              </>
            )}
            {cta && (
              <m.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: 0.5 }}
              >
                <Button animationPreset="button.lift">{ctaText}</Button>
              </m.div>
            )}
          </m.div>
          {featureImage && (
            <m.div
              ref={imageAnimation.ref}
              {...imageAnimation.bind}
              whileHover={{
                scale: 1.05,
                transition: { duration: 0.3 }
              }}
            >
              <Image
                src={featureImage}
                alt={image?.alt || 'Feature image'}
                width={750}
                height={750}
                className={eyebrow ? 'mt-5' : ''}
              />
            </m.div>
          )}
        </Grid>
      </Container>
    </Section>
  );
}

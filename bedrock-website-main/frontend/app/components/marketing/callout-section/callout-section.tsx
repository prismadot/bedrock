import React from 'react';
import { CalloutSectionProps } from './types';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { Button, ButtonSize, ButtonType } from '@/app/partials/button';
import { Label, LabelColorTypes } from '@/app/partials/label';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import {
  getLinkProps,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  shouldRenderCTA,
} from '@/app/lib/cta-utils';
import { renderPortableTextInline } from '@/app/lib/portable-text-utils';

type CalloutBannerBlockProps = {
  block: CalloutSectionProps;
  index: number;
};

export function CalloutSection({ block }: CalloutBannerBlockProps) {
  return (
    <CalloutBanner
      heading={block.heading}
      eyebrow={block.eyebrow}
      subheading={block.subheading}
      cta={block.cta}
      secondaryCta={block.secondaryCta}
      backgroundColor={block.backgroundColor}
    />
  );
}

const BG_CLASS_MAP = {
  'brand-primary': 'bg-brand-primary',
  'accent-lime': 'bg-accent-lime',
} as const;

// Per-component visual defaults — used when the author hasn't picked an
// explicit color/variant. We also treat the shared CTA schema's global default
// 'primary' as "unset" here, because purple-on-purple is illegible. This keeps
// existing content (which has `cta.color = 'primary'` baked in from before
// this rewire) looking like the previously hardcoded LIGHT/SOLID buttons.
const DEFAULT_CTA_COLOR = 'light';
const DEFAULT_CTA_VARIANT = 'solid';

function resolveColor(color: string | undefined | null, fallback: string): string {
  if (!color || color === 'primary') return fallback;
  return color;
}

export function CalloutBanner({
  heading,
  eyebrow,
  subheading,
  cta,
  secondaryCta,
  backgroundColor = 'brand-primary',
}: CalloutSectionProps) {
  const isLime = backgroundColor === 'accent-lime';
  const bgClass = BG_CLASS_MAP[backgroundColor] || BG_CLASS_MAP['brand-primary'];
  const eyebrowVariant = isLime ? LabelColorTypes.SECONDARY : LabelColorTypes.PRIMARY;

  const primaryRender = shouldRenderCTA(cta) ? cta : null;
  const secondaryRender = shouldRenderCTA(secondaryCta) ? secondaryCta : null;

  return (
    <Section size={SectionSizeTypes.LARGE} className={`${bgClass} relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen`}>
      <Container>
        <div className='text-center py-4 space-y-9'>
          {eyebrow && (
            <Label variant={eyebrowVariant} size='md'>
              {eyebrow}
            </Label>
          )}

          <Heading as={HeadingTagTypes.H2}
            size={HeadingSizeTypes.H2}
            color={isLime ? HeadingColorTypes.DARK : HeadingColorTypes.INVERSE}
            animationPreset="text.slideUp">
            {heading}
          </Heading>

          {subheading && (
            <Text
              size={TextSizeTypes.LARGE_BODY}
              color={isLime ? TextColorTypes.DARK : TextColorTypes.GRAY}
              animationPreset='text.fadeIn'
            >
              {renderPortableTextInline(subheading)}
            </Text>
          )}

          {(primaryRender || secondaryRender) && (
            <div className='flex flex-wrap justify-center items-center gap-4'>
              {primaryRender && (
                <Button as={ButtonType.LINK}
                  size={ButtonSize.LG}
                  color={mapColorToButtonColor(resolveColor(primaryRender.color, DEFAULT_CTA_COLOR))}
                  variant={mapVariantToButtonVariant(primaryRender.variant || DEFAULT_CTA_VARIANT)}
                  {...getLinkProps(primaryRender.link)}
                  animationPreset="button.lift">
                  {primaryRender.text}
                </Button>
              )}
              {secondaryRender && (
                <Button as={ButtonType.LINK}
                  size={ButtonSize.LG}
                  color={mapColorToButtonColor(resolveColor(secondaryRender.color, DEFAULT_CTA_COLOR))}
                  variant={mapVariantToButtonVariant(secondaryRender.variant || 'outline')}
                  {...getLinkProps(secondaryRender.link)}
                  animationPreset="button.lift">
                  {secondaryRender.text}
                </Button>
              )}
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
}

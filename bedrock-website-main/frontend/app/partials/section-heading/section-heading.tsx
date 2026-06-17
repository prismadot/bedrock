import React from 'react';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import {
  Text,
  TextColorTypes,
  TextSizeTypes,
} from '@/app/partials/text';
import { Label, LabelColorTypes } from '../label';
import { SectionHeadingProps, SectionHeadingAlign } from './types';
import {
  hasPortableTextContent,
  renderPortableTextInline,
} from '@/app/lib/portable-text-utils';

export const SectionHeading: React.FC<SectionHeadingProps> = ({
  enabled = true,
  eyebrow,
  eyebrowColor = LabelColorTypes.LIGHT,
  heading,
  subheading,
  bodyText,
  align = SectionHeadingAlign.CENTER,
  className = '',
  animationPreset,
  disableAnimation = false,
}) => {
  if (!enabled || !heading) return null;

  const alignmentClasses = {
    [SectionHeadingAlign.CENTER]: 'lg:text-center',
    [SectionHeadingAlign.LEFT]: 'text-left',
  };

  const containerClasses =
    `space-y-4 mb-10 ${alignmentClasses[align]} ${className}`.trim();

  // When bodyText is present, the subheading is elevated to accent-mist (light
  // purple) so the body sits below it as the muted gray copy.
  const hasBodyText = hasPortableTextContent(bodyText);

  return (
    <div className={containerClasses}>
      <Label variant={eyebrowColor} size='md'>
        {eyebrow}
      </Label>
      <Heading
        as={HeadingTagTypes.H2}
        size={HeadingSizeTypes.H2}
        color={HeadingColorTypes.GRADIENT}
        className={`${subheading ? 'mb-10' : ''}`}
        style={{ lineHeight: 1 }}
        animationPreset={animationPreset || 'text.slideUp'}
        disableAnimation={disableAnimation}
      >
        {renderPortableTextInline(heading, { strongClassName: 'heading-bold-accent' })}
      </Heading>
      {subheading && (
        <Text
          size={TextSizeTypes.LARGE_BODY}
          color={hasBodyText ? TextColorTypes.ACCENT_ALT : TextColorTypes.GRAY}
          animationPreset={animationPreset || 'text.fadeIn'}
          disableAnimation={disableAnimation}
        >
          {renderPortableTextInline(subheading)}
        </Text>
      )}
      {hasBodyText && (
        <Text
          size={TextSizeTypes.MEDIUM_BODY}
          color={TextColorTypes.GRAY}
          animationPreset={animationPreset || 'text.fadeIn'}
          disableAnimation={disableAnimation}
        >
          {renderPortableTextInline(bodyText)}
        </Text>
      )}
    </div>
  );
};

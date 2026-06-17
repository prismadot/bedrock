'use client';

import React from 'react';
import { m } from 'motion/react';
import { useEntranceAnimation } from '@/app/lib/animations';
import {
  TextTagTypes,
  TextSizeTypes,
  TextColorTypes,
  TextProps,
} from './types';

export const Text: React.FC<TextProps> = ({
  as,
  size = TextSizeTypes.BODY,
  color,
  className = '',
  style,
  id,
  children,
  animationPreset,
  disableAnimation = false,
  ...rest
}) => {
  // Get entrance animation if preset is provided - MUST be called before early returns
  const animation = useEntranceAnimation(animationPreset || 'text.fadeIn', {
    disabled: disableAnimation || !animationPreset
  });

  // Don't render if children is empty, null, undefined, or whitespace-only string
  if (!children || (typeof children === 'string' && !children.trim())) {
    return null;
  }

  const Tag = as || TextTagTypes.P;

  const sizeClasses = {
    [TextSizeTypes.CAPTION]: 'text-3xs leading-[110%] inline-block',
    [TextSizeTypes.XSMALL_BODY]: 'text-2xs leading-[110%]',
    [TextSizeTypes.SMALL_BODY]: 'text-2xs leading-[110%]',
    [TextSizeTypes.BODY]: 'text-xs leading-[110%]',
    [TextSizeTypes.MEDIUM_BODY]: 'text-sm md:text-base leading-[110%]',
    [TextSizeTypes.LARGE_BODY]: 'text-base md:text-lg leading-[110%]',
    [TextSizeTypes.XLARGE_BODY]: 'text-base md:text-xl leading-[110%]',
  };

  const colorClasses = {
    [TextColorTypes.GRAY]: 'text-neutral-100',
    [TextColorTypes.DARK_GRAY]: 'text-neutral-700',
    [TextColorTypes.WHITE]: 'text-white',
    [TextColorTypes.DARK]: 'text-brand-tertiary',
    [TextColorTypes.ACCENT]: 'text-accent-lime',
    [TextColorTypes.ACCENT_ALT]: 'text-accent-mist',
  };

  const colorClass = color ? colorClasses[color] : '';
  const textClasses = `${sizeClasses[size]} ${colorClass} ${className}`.trim();

  // Use motion component if animation is enabled, regular tag otherwise
  if (animationPreset && !disableAnimation) {
    const MotionTag = m[Tag as keyof typeof m] as any;

    return (
      <MotionTag
        ref={animation.ref}
        {...animation.bind}
        id={id}
        className={textClasses}
        style={style}
        {...rest}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <Tag id={id} className={textClasses} style={style} {...rest}>
      {children}
    </Tag>
  );
};

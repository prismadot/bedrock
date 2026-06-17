'use client';

import React from 'react';
import { m } from 'motion/react';
import { useEntranceAnimation } from '@/app/lib/animations';
import {
  HeadingTagTypes,
  HeadingSizeTypes,
  HeadingColorTypes,
  HeadingProps,
} from './types';

export const Heading: React.FC<HeadingProps> = ({
  as,
  size = HeadingSizeTypes.H3,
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

  const Tag = as || HeadingTagTypes.H3;

  const sizeClasses = {
    [HeadingSizeTypes.H6]: `text-base md:text-lg font-regular leading-[110%] font-sans`,
    [HeadingSizeTypes.H5]: `text-lg md:text-2xl font-regular leading-[110%] font-sans`,
    [HeadingSizeTypes.H4]: `text-xl md:text-4xl font-regular leading-[110%] font-sans`,
    [HeadingSizeTypes.H3]: `text-2xl md:text-6xl font-regular leading-[110%] font-sans`,
    [HeadingSizeTypes.H2]: `text-3xl md:text-7xl font-bold leading-[85%] font-display`,
    [HeadingSizeTypes.H1]: `text-5xl md:text-8xl font-bold leading-[85%] font-display`,
  };

  const colorClasses = {
    [HeadingColorTypes.PRIMARY]: 'text-brand-primary',
    [HeadingColorTypes.WHITE]: 'text-white',
    [HeadingColorTypes.DARK]: 'text-brand-tertiary',
    [HeadingColorTypes.GRADIENT]: 'text-gradient',
    [HeadingColorTypes.ACCENT]: 'text-accent-lime',
    [HeadingColorTypes.INVERSE]: 'text-neutral-800',
  };

  const colorClass = color ? colorClasses[color] : '';
  const headingClasses =
    `${sizeClasses[size]} ${colorClass} ${className}`.trim();

  // Use motion component if animation is enabled, regular tag otherwise
  if (animationPreset && !disableAnimation) {
    const MotionTag = m[Tag as keyof typeof m] as any;

    return (
      <MotionTag
        ref={animation.ref}
        {...animation.bind}
        id={id}
        className={headingClasses}
        style={style}
        {...rest}
      >
        {children}
      </MotionTag>
    );
  }

  return (
    <Tag id={id} className={headingClasses} style={style} {...rest}>
      {children}
    </Tag>
  );
};

'use client';

import React, { useCallback } from 'react';
import Link from 'next/link';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { m } from 'motion/react';
import { useAnimation, useTapAnimation, useEntranceAnimation } from '@/app/lib/animations';
import { useMagneticEffect } from '@/app/lib/animations/hooks/useMagneticEffect';
import {
  ButtonColor,
  ButtonVariant,
  ButtonSize,
  ButtonType,
  ButtonProps,
} from './types';

const BASE_CLASSES =
  'cursor-pointer transition-all duration-200 px-6 py-2 inline-flex items-center justify-center gap-2 relative overflow-hidden';

// Variant-specific base styles with intelligent state transitions
const VARIANT_BASE_CLASSES: Record<ButtonVariant, string> = {
  [ButtonVariant.SOLID]: 'border-2 border-transparent text-brand-tertiary hover:bg-transparent',
  [ButtonVariant.OUTLINE]: 'border-2 bg-transparent text-current hover:text-brand-tertiary',
  [ButtonVariant.TRANSPARENT]: 'border-2 bg-transparent text-current hover:text-brand-tertiary',
};

// Color + Variant combinations with intelligent state reversals
const COLOR_VARIANT_CLASSES: Record<
  ButtonColor,
  Record<ButtonVariant, string>
> = {
  [ButtonColor.PRIMARY]: {
    [ButtonVariant.SOLID]: 'bg-brand-primary hover:bg-transparent hover:border-brand-primary hover:text-brand-primary',
    [ButtonVariant.OUTLINE]: 'border-brand-primary text-brand-primary hover:bg-brand-primary hover:text-brand-tertiary',
    [ButtonVariant.TRANSPARENT]: 'border-transparent text-current hover:bg-brand-primary hover:text-brand-tertiary',
  },
  [ButtonColor.ACCENT]: {
    [ButtonVariant.SOLID]: 'bg-accent-lime hover:bg-transparent hover:border-accent-lime hover:text-accent-lime',
    [ButtonVariant.OUTLINE]: 'border-accent-lime text-accent-lime hover:bg-accent-lime hover:text-brand-tertiary',
    [ButtonVariant.TRANSPARENT]: 'border-transparent text-current hover:bg-accent-lime hover:text-brand-tertiary',
  },
  [ButtonColor.LIGHT]: {
    [ButtonVariant.SOLID]: 'bg-brand-quaternary hover:bg-transparent hover:border-brand-quaternary hover:text-brand-quaternary',
    [ButtonVariant.OUTLINE]: 'border-brand-quaternary text-brand-quaternary hover:bg-brand-quaternary hover:text-brand-tertiary',
    [ButtonVariant.TRANSPARENT]: 'border-transparent text-current hover:bg-brand-quaternary hover:text-brand-tertiary',
  },
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  [ButtonSize.MD]: 'min-h-[48px] text-base',
  [ButtonSize.LG]: 'min-h-[55px] text-xl',
};

// Helper function to generate button classes
function getButtonClasses(
  color: ButtonColor,
  variant: ButtonVariant,
  size: ButtonSize,
  className?: string
): string {
  const classes = [
    BASE_CLASSES,
    VARIANT_BASE_CLASSES[variant],
    COLOR_VARIANT_CLASSES[color][variant],
    SIZE_CLASSES[size],
    className,
  ].filter(Boolean);

  return classes.join(' ');
}

const ButtonComponent: React.FC<ButtonProps> = (props) => {
  const {
    children,
    color = ButtonColor.PRIMARY,
    variant = ButtonVariant.SOLID,
    size = ButtonSize.MD,
    className = '',
    as = ButtonType.LINK,
    animationPreset = 'button.magnetic',
    disableAnimation = false,
    ...restProps
  } = props;

  // Animation hooks
  const entranceAnimation = useEntranceAnimation('button.fadeInUp', { disabled: disableAnimation });
  const hoverAnimation = useAnimation(animationPreset, { disabled: disableAnimation });
  const tapAnimation = useTapAnimation(0.95);
  const magneticEffect = useMagneticEffect(0.4, 0.12);

  // Merge refs for both entrance animation and magnetic effect
  const mergedRef = useCallback((node: HTMLElement | null) => {
    // Set the node for entrance animation (its own ref)
    if (entranceAnimation.ref.current !== node) {
      (entranceAnimation.ref as any).current = node;
    }
    // Set the node for magnetic effect using its setRef method
    magneticEffect.setRef(node);
  }, [entranceAnimation.ref, magneticEffect]);

  const buttonClasses = getButtonClasses(color, variant, size, className);

  if (as === ButtonType.LINK && 'href' in props) {
    const { href, ...linkProps } = restProps as any;
    return (
      <m.div
        ref={mergedRef}
        style={magneticEffect.magneticStyles}
        {...entranceAnimation.bind}
        {...hoverAnimation.bind}
        {...tapAnimation.bind}
        {...magneticEffect.bind}
        className={buttonClasses}
      >
        {/* Magnetic background element */}
        <div
          className="absolute inset-0 opacity-0 transition-opacity duration-200 pointer-events-none"
          style={{
            background: `radial-gradient(circle at var(--magnetic-x, 50%) var(--magnetic-y, 50%), rgba(255, 255, 255, 0.1) 0%, transparent 70%)`,
            opacity: 'var(--magnetic-opacity, 0)',
          }}
        />
        <Link href={href} className="w-full h-full flex items-center justify-center relative z-10" {...linkProps}>
          <Text
            as={TextTagTypes.SPAN}
            size={size === ButtonSize.LG ? TextSizeTypes.LARGE_BODY : TextSizeTypes.BODY}
            className="inline-flex gap-2"
          >
            {children}
          </Text>
        </Link>
      </m.div>
    );
  }

  // Extract only the safe props for the motion button
  const { onAnimationStart, onAnimationEnd, onAnimationComplete, onAnimationUpdate, ...safeButtonProps } = restProps as any;

  return (
    <m.button
      ref={mergedRef}
      type={as === ButtonType.SUBMIT ? 'submit' : 'button'}
      style={magneticEffect.magneticStyles}
      className={buttonClasses}
      {...entranceAnimation.bind}
      {...hoverAnimation.bind}
      {...tapAnimation.bind}
      {...magneticEffect.bind}
      {...safeButtonProps}
    >
      {/* Magnetic background element */}
      <div
        className="absolute inset-0 opacity-0 transition-opacity duration-200 pointer-events-none"
        style={{
          background: `radial-gradient(circle at var(--magnetic-x, 50%) var(--magnetic-y, 50%), rgba(255, 255, 255, 0.1) 0%, transparent 70%)`,
          opacity: 'var(--magnetic-opacity, 0)',
        }}
      />
      <Text
        as={TextTagTypes.SPAN}
        size={size === ButtonSize.LG ? TextSizeTypes.MEDIUM_BODY : TextSizeTypes.BODY}
        className="inline-flex gap-2 relative z-10"
      >
        {children}
      </Text>
    </m.button>
  );
};

export const Button = React.memo(ButtonComponent);

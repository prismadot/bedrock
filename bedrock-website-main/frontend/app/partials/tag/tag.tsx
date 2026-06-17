import React, { useMemo } from 'react';
import Link from 'next/link';
import { CheckIcon } from '@heroicons/react/20/solid';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import {
  ButtonColor,
  ButtonVariant,
  ButtonSize,
  ButtonType,
  TagProps,
} from './types';

const BASE_CLASSES =
  'cursor-pointer inline-flex items-center justify-center transition-all duration-200 px-3 py-1 rounded-full gap-1';
const BASE_CHECK_CLASSES = 'h-6 w-6 rounded-full p-1';

// Color + Variant combinations (base without hover)
const COLOR_VARIANT_BASE: Record<
  ButtonColor,
  Record<ButtonVariant, string>
> = {
  [ButtonColor.PRIMARY]: {
    [ButtonVariant.SOLID]: 'bg-brand-tertiary/75 text-white',
    [ButtonVariant.OUTLINE]: '',
  },
  [ButtonColor.ACCENT]: {
    [ButtonVariant.SOLID]: '',
    [ButtonVariant.OUTLINE]: '',
  },
  [ButtonColor.LIGHT]: {
    [ButtonVariant.SOLID]: 'bg-neutral-50/10 border border-neutral-50/50',
    [ButtonVariant.OUTLINE]: '',
  },
};

// Hover states
const COLOR_VARIANT_HOVER: Record<
  ButtonColor,
  Record<ButtonVariant, string>
> = {
  [ButtonColor.PRIMARY]: {
    [ButtonVariant.SOLID]: 'hover:bg-brand-primary hover:text-white',
    [ButtonVariant.OUTLINE]: '',
  },
  [ButtonColor.ACCENT]: {
    [ButtonVariant.SOLID]: '',
    [ButtonVariant.OUTLINE]: '',
  },
  [ButtonColor.LIGHT]: {
    [ButtonVariant.SOLID]: '',
    [ButtonVariant.OUTLINE]: '',
  },
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  [ButtonSize.MD]: 'min-h-[24px]',
  [ButtonSize.LG]: 'min-h-[55px] text-xl',
};

const TagComponent: React.FC<TagProps> = ({
  children,
  color = ButtonColor.PRIMARY,
  variant = ButtonVariant.SOLID,
  size = ButtonSize.MD,
  checkmark,
  className = '',
  as = ButtonType.LINK,
  href,
  ...props
}) => {
  const buttonClasses = useMemo(() => {
    const classes = [
      checkmark ? 'cursor-default inline-flex items-center justify-center transition-all duration-200 px-3 py-1 rounded-full gap-1' : BASE_CLASSES,
      COLOR_VARIANT_BASE[color][variant],
      !checkmark && COLOR_VARIANT_HOVER[color][variant],
      SIZE_CLASSES[size],
      className,
    ].filter(Boolean);

    return classes.join(' ');
  }, [color, variant, size, className, checkmark]);

  const checkClasses = useMemo(
    () => `${BASE_CHECK_CLASSES} hover:text-brand-tertiary`,
    []
  );

  const content = (
    <>
      <Text size={TextSizeTypes.CAPTION} as={TextTagTypes.SPAN}>
        {children}
      </Text>
      {checkmark && <CheckIcon aria-hidden='true' className={checkClasses} />}
    </>
  );

  if (as === ButtonType.LINK && href && !checkmark) {
    return (
      //@ts-ignore
      <Link href={href} className={buttonClasses} {...props}>
        {content}
      </Link>
    );
  }

  // If it has a checkmark, render as a span (non-clickable)
  if (checkmark) {
    return (
      <span className={buttonClasses} aria-pressed="true">
        {content}
      </span>
    );
  }

  return (
    <button
      //@ts-ignore
      type={as === ButtonType.SUBMIT ? ButtonType.SUBMIT : ButtonType.BUTTON}
      className={buttonClasses}
      {...props}
    >
      {content}
    </button>
  );
};

export const Tag = React.memo(TagComponent);

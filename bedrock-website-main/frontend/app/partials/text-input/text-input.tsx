'use client';

import React, { useState, forwardRef, useMemo } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { InputTypes, InputSizes, InputVariants, LabelPositions, TextInputProps } from './types';

const BASE_CLASSES =
  'w-full border transition-colors duration-200 focus:outline-none focus:ring-2 bg-white text-brand-tertiary';
const FLOATING_LABEL_CLASSES =
  'absolute left-3 transition-all duration-200 pointer-events-none';
const TOP_LABEL_CLASSES =
  'block text-sm mb-2 transition-all duration-200';
const ERROR_CLASSES = 'text-semantic-error text-xs mt-1';

const SIZE_CLASSES: Record<InputSizes, string> = {
  [InputSizes.SM]: 'px-3 py-2 text-sm',
  [InputSizes.MD]: 'px-4 py-3 text-base',
  [InputSizes.LG]: 'px-4 py-4 text-lg',
};

const LABEL_SIZE_CLASSES: Record<InputSizes, string> = {
  [InputSizes.SM]: 'text-sm top-2',
  [InputSizes.MD]: 'text-base top-3',
  [InputSizes.LG]: 'text-lg top-4',
};

const STYLE_VARIANT_CLASSES: Record<InputVariants, string> = {
  [InputVariants.LIGHT]: '',
  [InputVariants.GRADIENT_LIGHT]: '',
  [InputVariants.GRADIENT_DARK]: '',
};

const STYLE_VARIANT_LABEL_CLASSES: Record<InputVariants, string> = {
  [InputVariants.LIGHT]: '',
  [InputVariants.GRADIENT_LIGHT]: '',
  [InputVariants.GRADIENT_DARK]: '',
};

const TextInputComponent = forwardRef<HTMLInputElement, TextInputProps>(
  (
    {
      className = '',
      error,
      id,
      isDisabled = false,
      label,
      maxLength,
      onChange,
      onBlur,
      onFocus,
      placeholder,
      required = false,
      tabIndex,
      type = InputTypes.TEXT,
      size = InputSizes.MD,
      variant = InputVariants.LIGHT,
      labelPosition = LabelPositions.FLOATING,
      ...rest
    }: TextInputProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasInputValue, setHasInputValue] = useState(false);

    const inputClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        STYLE_VARIANT_CLASSES[variant],
        isDisabled ? 'cursor-not-allowed' : '',
        error
          ? 'border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:ring-primary',
        className,
      ];

      return classes.join(' ');
    }, [
      className,
      error,
      isDisabled,
      size,
      variant
    ]);

    const labelClasses = useMemo(() => {
      if (labelPosition === LabelPositions.TOP) {
        const classes = [
          TOP_LABEL_CLASSES,
          isFocused && !error ? 'text-primary' : '',
          error ? 'text-semantic-error' : '',
        ];
        return classes.filter(Boolean).join(' ');
      }

      // Floating label (default behavior)
      const classes = [
        FLOATING_LABEL_CLASSES,
        LABEL_SIZE_CLASSES[size],
        STYLE_VARIANT_LABEL_CLASSES[variant],
        isFocused || hasInputValue
          ? '-translate-y-1/2 text-xs px-1'
          : '',
        error && 'text-semantic-error',
      ];

      return classes.join(' ');
    }, [
      error,
      hasInputValue,
      isFocused,
      labelPosition,
      size,
      variant
    ]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      setHasInputValue(!!e.target.value);
      onBlur && onBlur(e);
    };

    return (
      <div className={labelPosition === LabelPositions.TOP ? '' : 'relative'}>
        <label htmlFor={id} className={labelClasses}>
          {label}
        </label>
        <input
          ref={ref}
          className={inputClasses}
          id={id}
          disabled={isDisabled}
          maxLength={maxLength}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          tabIndex={tabIndex}
          type={type}
          {...rest}
        />
        {error && (
          <Text
            size={TextSizeTypes.SMALL_BODY}
            as={TextTagTypes.SPAN}
            className={ERROR_CLASSES}
          >
            {error}
          </Text>
        )}
      </div>
    );
  }
);

TextInputComponent.displayName = 'TextInput';

export const TextInput = React.memo(TextInputComponent);

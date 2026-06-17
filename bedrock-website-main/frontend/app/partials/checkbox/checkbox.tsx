'use client';

import React, { useState, forwardRef, useMemo } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { CheckboxSizes, CheckboxVariants, CheckboxProps } from './types';

const BASE_CLASSES =
  'relative border transition-colors duration-200 focus:outline-none focus:ring-2 cursor-pointer';
const CONTAINER_CLASSES = 'flex items-start gap-3';
const LABEL_CLASSES = 'cursor-pointer select-none';
const ERROR_CLASSES = 'text-semantic-error text-xs mt-1';

const SIZE_CLASSES: Record<CheckboxSizes, string> = {
  [CheckboxSizes.SM]: 'w-4 h-4',
  [CheckboxSizes.MD]: 'w-5 h-5',
  [CheckboxSizes.LG]: 'w-6 h-6',
};

const LABEL_SIZE_CLASSES: Record<CheckboxSizes, string> = {
  [CheckboxSizes.SM]: 'text-sm',
  [CheckboxSizes.MD]: 'text-base',
  [CheckboxSizes.LG]: 'text-lg',
};

const STYLE_VARIANT_CLASSES: Record<CheckboxVariants, string> = {
  [CheckboxVariants.LIGHT]: 'bg-white',
  [CheckboxVariants.GRADIENT_LIGHT]: 'bg-white',
  [CheckboxVariants.GRADIENT_DARK]: 'bg-gray-800',
};

const CheckboxComponent = forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className = '',
      error,
      id,
      isDisabled = false,
      label,
      onChange,
      onBlur,
      onFocus,
      required = false,
      size = CheckboxSizes.MD,
      variant = CheckboxVariants.LIGHT,
      checked,
      ...rest
    }: CheckboxProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const checkboxClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        STYLE_VARIANT_CLASSES[variant],
        'rounded',
        isDisabled ? 'cursor-not-allowed opacity-50' : '',
        error
          ? 'border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:ring-primary',
        checked
          ? 'bg-primary border-primary text-white'
          : '',
        className,
      ];

      return classes.filter(Boolean).join(' ');
    }, [
      className,
      error,
      isDisabled,
      size,
      variant,
      checked
    ]);

    const labelClasses = useMemo(() => {
      const classes = [
        LABEL_CLASSES,
        LABEL_SIZE_CLASSES[size],
        isFocused && !error ? 'text-primary' : '',
        error ? 'text-semantic-error' : '',
        isDisabled ? 'cursor-not-allowed opacity-50' : '',
      ];

      return classes.filter(Boolean).join(' ');
    }, [
      error,
      isFocused,
      size,
      isDisabled
    ]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur && onBlur(e);
    };

    return (
      <div>
        <div className={CONTAINER_CLASSES}>
          <div className="relative">
            <input
              ref={ref}
              type="checkbox"
              className={checkboxClasses}
              id={id}
              disabled={isDisabled}
              onChange={onChange}
              onFocus={handleFocus}
              onBlur={handleBlur}
              required={required}
              checked={checked}
              {...rest}
            />
            {checked && (
              <svg
                className="absolute inset-0 w-full h-full p-0.5 text-white pointer-events-none"
                fill="currentColor"
                viewBox="0 0 20 20"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  fillRule="evenodd"
                  d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
          </div>
          {label && (
            <label htmlFor={id} className={labelClasses}>
              {label}
            </label>
          )}
        </div>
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

CheckboxComponent.displayName = 'Checkbox';

export const Checkbox = React.memo(CheckboxComponent);
'use client';

import React, { useState, forwardRef, useMemo } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { SelectSizes, SelectVariants, LabelPositions, SelectProps } from './types';

const BASE_CLASSES =
  'w-full rounded-md border transition-colors duration-200 focus:outline-none focus:ring-2 bg-white';
const FLOATING_LABEL_CLASSES =
  'absolute left-3 transition-all duration-200 pointer-events-none';
const TOP_LABEL_CLASSES =
  'block text-sm mb-2 transition-all duration-200';
const ERROR_CLASSES = 'text-semantic-error text-xs mt-1';

const SIZE_CLASSES: Record<SelectSizes, string> = {
  [SelectSizes.SM]: 'px-3 py-2 text-sm',
  [SelectSizes.MD]: 'px-4 py-3 text-base',
  [SelectSizes.LG]: 'px-4 py-4 text-lg',
};

const LABEL_SIZE_CLASSES: Record<SelectSizes, string> = {
  [SelectSizes.SM]: 'text-sm top-2',
  [SelectSizes.MD]: 'text-base top-3',
  [SelectSizes.LG]: 'text-lg top-4',
};

const STYLE_VARIANT_CLASSES: Record<SelectVariants, string> = {
  [SelectVariants.LIGHT]: '',
  [SelectVariants.GRADIENT_LIGHT]: '',
  [SelectVariants.GRADIENT_DARK]: '',
};

const STYLE_VARIANT_LABEL_CLASSES: Record<SelectVariants, string> = {
  [SelectVariants.LIGHT]: '',
  [SelectVariants.GRADIENT_LIGHT]: '',
  [SelectVariants.GRADIENT_DARK]: '',
};

const SelectComponent = forwardRef<HTMLSelectElement, SelectProps>(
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
      placeholder = 'Please select...',
      required = false,
      tabIndex,
      size = SelectSizes.MD,
      variant = SelectVariants.LIGHT,
      labelPosition = LabelPositions.TOP,
      options = [],
      defaultValue,
      ...rest
    }: SelectProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasSelectedValue, setHasSelectedValue] = useState(!!defaultValue);

    const selectClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        STYLE_VARIANT_CLASSES[variant],
        isDisabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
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
        isFocused || hasSelectedValue
          ? '-translate-y-1/2 text-xs px-1 bg-white'
          : '',
        error && 'text-semantic-error',
      ];

      return classes.join(' ');
    }, [
      error,
      hasSelectedValue,
      isFocused,
      labelPosition,
      size,
      variant
    ]);

    const handleFocus = (e: React.FocusEvent<HTMLSelectElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLSelectElement>) => {
      setIsFocused(false);
      setHasSelectedValue(!!e.target.value);
      onBlur && onBlur(e);
    };

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
      setHasSelectedValue(!!e.target.value);
      onChange && onChange(e);
    };

    return (
      <div className={labelPosition === LabelPositions.TOP ? '' : 'relative'}>
        <label htmlFor={id} className={labelClasses}>
          {label}
        </label>
        <select
          ref={ref}
          className={selectClasses}
          id={id}
          disabled={isDisabled}
          onChange={handleChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          tabIndex={tabIndex}
          defaultValue={defaultValue || ''}
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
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

SelectComponent.displayName = 'Select';

export const Select = React.memo(SelectComponent);
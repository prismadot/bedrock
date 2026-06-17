'use client';

import React, { useState, forwardRef, useMemo } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { RadioSizes, RadioVariants, RadioProps } from './types';
import { LabelPositions } from '@/app/partials/text-input';

const BASE_CLASSES = 'border transition-colors duration-200 focus:outline-none focus:ring-2 cursor-pointer';
const CONTAINER_CLASSES = 'flex gap-3';
const RADIO_CONTAINER_CLASSES = 'flex items-start gap-2';
const LABEL_CLASSES = 'cursor-pointer select-none';
const ERROR_CLASSES = 'text-semantic-error text-xs mt-1';
const TOP_LABEL_CLASSES = 'block text-sm mb-2 transition-all duration-200';

const SIZE_CLASSES: Record<RadioSizes, string> = {
  [RadioSizes.SM]: 'w-4 h-4',
  [RadioSizes.MD]: 'w-5 h-5',
  [RadioSizes.LG]: 'w-6 h-6',
};

const LABEL_SIZE_CLASSES: Record<RadioSizes, string> = {
  [RadioSizes.SM]: 'text-sm',
  [RadioSizes.MD]: 'text-base',
  [RadioSizes.LG]: 'text-lg',
};

const STYLE_VARIANT_CLASSES: Record<RadioVariants, string> = {
  [RadioVariants.LIGHT]: 'bg-white',
  [RadioVariants.GRADIENT_LIGHT]: 'bg-white',
  [RadioVariants.GRADIENT_DARK]: 'bg-gray-800',
};

const RadioComponent = forwardRef<HTMLInputElement, RadioProps>(
  (
    {
      className = '',
      error,
      id,
      isDisabled = false,
      label,
      labelPosition = LabelPositions.TOP,
      onChange,
      onBlur,
      onFocus,
      required = false,
      size = RadioSizes.MD,
      variant = RadioVariants.LIGHT,
      options = [],
      orientation = 'vertical',
      name,
      value,
      ...rest
    }: RadioProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);

    const radioClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        STYLE_VARIANT_CLASSES[variant],
        'rounded-full',
        isDisabled ? 'cursor-not-allowed opacity-50' : '',
        error
          ? 'border-red-500 focus:ring-red-500'
          : 'border-gray-300 focus:ring-primary',
        className,
      ];

      return classes.filter(Boolean).join(' ');
    }, [
      className,
      error,
      isDisabled,
      size,
      variant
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

    const groupLabelClasses = useMemo(() => {
      if (labelPosition === LabelPositions.TOP) {
        const classes = [
          TOP_LABEL_CLASSES,
          isFocused && !error ? 'text-primary' : '',
          error ? 'text-semantic-error' : '',
        ];
        return classes.filter(Boolean).join(' ');
      }
      return '';
    }, [error, isFocused, labelPosition]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur && onBlur(e);
    };

    const optionsWrapperClasses = orientation === 'horizontal' 
      ? 'flex flex-wrap gap-6' 
      : 'flex flex-col gap-3';

    return (
      <div>
        {label && labelPosition === LabelPositions.TOP && (
          <label className={groupLabelClasses}>
            {label}
          </label>
        )}
        <div className={optionsWrapperClasses}>
          {options.map((option, index) => {
            const optionId = `${id}-${index}`;
            const isSelected = value === option.value;
            
            return (
              <div key={option.value} className={RADIO_CONTAINER_CLASSES}>
                <div className="relative">
                  <input
                    ref={index === 0 ? ref : undefined}
                    type="radio"
                    className={radioClasses}
                    id={optionId}
                    name={name}
                    value={option.value}
                    disabled={isDisabled}
                    onChange={onChange}
                    onFocus={handleFocus}
                    onBlur={handleBlur}
                    required={required}
                    checked={isSelected}
                    {...rest}
                  />
                  {isSelected && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className={`bg-primary rounded-full ${
                        size === RadioSizes.SM ? 'w-2 h-2' :
                        size === RadioSizes.MD ? 'w-2.5 h-2.5' :
                        'w-3 h-3'
                      }`} />
                    </div>
                  )}
                </div>
                <label htmlFor={optionId} className={labelClasses}>
                  {option.label}
                </label>
              </div>
            );
          })}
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

RadioComponent.displayName = 'Radio';

export const Radio = React.memo(RadioComponent);
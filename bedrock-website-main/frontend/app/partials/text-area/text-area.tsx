import React, { useState, forwardRef, useMemo } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { InputSizes, LabelPositions } from '@/app/partials/text-input';
import { TextAreaProps } from './types';

const BASE_CLASSES = 'w-full border transition-colors duration-200 focus:outline-none focus:ring-2 resize-none';
const FLOATING_LABEL_CLASSES = 'absolute left-3 transition-all duration-200 pointer-events-none';
const TOP_LABEL_CLASSES = 'block text-sm mb-2 transition-all duration-200';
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

const TextAreaComponent = forwardRef<HTMLTextAreaElement, TextAreaProps>(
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
      size = InputSizes.MD,
      labelPosition = LabelPositions.FLOATING,
      rows = 4,
      ...rest
    }: TextAreaProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [hasInputValue, setHasInputValue] = useState(false);

    const textareaClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        isDisabled ? 'cursor-not-allowed' : '',
        error ? 'border-semantic-error focus:ring-semantic-error' : 'border-gray-300 focus:ring-primary',
        className
      ];

      return classes.join(' ');
    }, [size, isDisabled, error, className]);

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
        (isFocused || hasInputValue) ? '-translate-y-1/2 text-xs px-1' : '',
        error ? 'text-semantic-error' : '',
      ];

      return classes.join(' ');
    }, [size, isFocused, hasInputValue, error, labelPosition]);

    const handleFocus = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLTextAreaElement>) => {
      setIsFocused(false);
      setHasInputValue(!!e.target.value);
      onBlur && onBlur(e);
    };

    return (
      <div className={labelPosition === LabelPositions.TOP ? '' : 'relative'}>
        <label htmlFor={id} className={labelClasses}>
          {label}
        </label>
        <textarea
          ref={ref}
          className={textareaClasses}
          id={id}
          disabled={isDisabled}
          maxLength={maxLength}
          onChange={onChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          placeholder={placeholder}
          required={required}
          tabIndex={tabIndex}
          rows={rows}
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

TextAreaComponent.displayName = 'TextArea';

export const TextArea = React.memo(TextAreaComponent);
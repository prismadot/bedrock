'use client';

import React, { useState, forwardRef, useMemo, useCallback } from 'react';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { FileUploadSizes, FileUploadVariants, FileUploadProps } from './types';
import { LabelPositions } from '@/app/partials/text-input';

const BASE_CLASSES = 'w-full border transition-colors duration-200 focus:outline-none focus:ring-2 rounded-md';
const TOP_LABEL_CLASSES = 'block text-sm mb-2 transition-all duration-200';
const ERROR_CLASSES = 'text-semantic-error text-xs mt-1';
const FILE_LIST_CLASSES = 'mt-2 space-y-1';

const SIZE_CLASSES: Record<FileUploadSizes, string> = {
  [FileUploadSizes.SM]: 'px-3 py-2 text-sm',
  [FileUploadSizes.MD]: 'px-4 py-3 text-base',
  [FileUploadSizes.LG]: 'px-4 py-4 text-lg',
};

const STYLE_VARIANT_CLASSES: Record<FileUploadVariants, string> = {
  [FileUploadVariants.LIGHT]: 'bg-white',
  [FileUploadVariants.GRADIENT_LIGHT]: 'bg-white',
  [FileUploadVariants.GRADIENT_DARK]: 'bg-gray-800',
};

const FileUploadComponent = forwardRef<HTMLInputElement, FileUploadProps>(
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
      size = FileUploadSizes.MD,
      variant = FileUploadVariants.LIGHT,
      acceptedFileTypes = [],
      maxFileSize,
      allowMultiple = false,
      onFileChange,
      supportText,
      ...rest
    }: FileUploadProps,
    ref
  ) => {
    const [isFocused, setIsFocused] = useState(false);
    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

    const inputClasses = useMemo(() => {
      const classes = [
        BASE_CLASSES,
        SIZE_CLASSES[size],
        STYLE_VARIANT_CLASSES[variant],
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

    const validateFile = useCallback((file: File): string | null => {
      if (acceptedFileTypes.length > 0) {
        const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
        const mimeType = file.type;
        
        const isValidType = acceptedFileTypes.some(type => {
          if (type.startsWith('.')) {
            return type.toLowerCase() === fileExtension;
          }
          return type === mimeType;
        });
        
        if (!isValidType) {
          return `File type not accepted. Accepted types: ${acceptedFileTypes.join(', ')}`;
        }
      }
      
      if (maxFileSize && file.size > maxFileSize) {
        const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1);
        return `File size exceeds ${maxSizeMB}MB limit`;
      }
      
      return null;
    }, [acceptedFileTypes, maxFileSize]);

    const handleInputChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
      const files = e.target.files;
      if (!files) return;
      
      const fileArray = Array.from(files);
      const validFiles: File[] = [];
      const errors: string[] = [];
      
      fileArray.forEach(file => {
        const validationError = validateFile(file);
        if (validationError) {
          errors.push(`${file.name}: ${validationError}`);
        } else {
          validFiles.push(file);
        }
      });
      
      if (errors.length > 0) {
        console.warn('File validation errors:', errors);
      }
      
      if (allowMultiple) {
        setUploadedFiles(prev => [...prev, ...validFiles]);
      } else {
        setUploadedFiles(validFiles.slice(0, 1));
      }
      
      onFileChange && onFileChange(files);
      onChange && onChange(e);
    }, [allowMultiple, onFileChange, onChange, validateFile]);

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      onFocus && onFocus(e);
    };

    const handleBlur = (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      onBlur && onBlur(e);
    };

    const removeFile = (index: number) => {
      setUploadedFiles(prev => prev.filter((_, i) => i !== index));
    };

    const formatFileSize = (bytes: number): string => {
      if (bytes === 0) return '0 Bytes';
      const k = 1024;
      const sizes = ['Bytes', 'KB', 'MB', 'GB'];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const generateSupportText = (): string => {
      if (supportText) return supportText;
      
      const parts: string[] = [];
      if (acceptedFileTypes.length > 0) {
        parts.push(`Accepted: ${acceptedFileTypes.join(', ')}`);
      }
      if (maxFileSize) {
        const maxSizeMB = (maxFileSize / (1024 * 1024)).toFixed(1);
        parts.push(`Max size: ${maxSizeMB}MB`);
      }
      
      return parts.join(' • ');
    };

    return (
      <div>
        {label && labelPosition === LabelPositions.TOP && (
          <label htmlFor={id} className={labelClasses}>
            {label}
          </label>
        )}
        
        {/* Simple Native HTML5 File Input */}
        <input
          ref={ref}
          type="file"
          className={inputClasses}
          id={id}
          disabled={isDisabled}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          required={required}
          accept={acceptedFileTypes.join(',')}
          multiple={allowMultiple}
          {...rest}
        />
        
        {/* Support Text */}
        {generateSupportText() && (
          <Text
            size={TextSizeTypes.SMALL_BODY}
            as={TextTagTypes.P}
            className="text-gray-500 mt-1"
          >
            {generateSupportText()}
          </Text>
        )}

        {/* Uploaded Files List */}
        {uploadedFiles.length > 0 && (
          <div className={FILE_LIST_CLASSES}>
            {uploadedFiles.map((file, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded border">
                <div className="flex items-center gap-2">
                  <svg className="h-4 w-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4z" clipRule="evenodd" />
                  </svg>
                  <div>
                    <Text size={TextSizeTypes.SMALL_BODY} as={TextTagTypes.P} className="font-medium">
                      {file.name}
                    </Text>
                    <Text size={TextSizeTypes.CAPTION} as={TextTagTypes.P} className="text-gray-500">
                      {formatFileSize(file.size)}
                    </Text>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    removeFile(index);
                  }}
                  className="text-red-500 hover:text-red-700 p-1"
                >
                  <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))}
          </div>
        )}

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

FileUploadComponent.displayName = 'FileUpload';

export const FileUpload = React.memo(FileUploadComponent);
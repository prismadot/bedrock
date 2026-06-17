import React from 'react';
import { UseFormRegister, FieldErrors } from 'react-hook-form';
import {
  TextInput,
  InputSizes,
  InputTypes,
  LabelPositions,
} from '@/app/partials/text-input';
import { TextArea } from '@/app/partials/text-area';
import { Select, SelectSizes } from '@/app/partials/select';
import { Radio, RadioSizes } from '@/app/partials/radio';
import { CheckboxField, CheckboxFieldSizes } from '@/app/partials/checkbox-field';
import { FileUpload, FileUploadSizes } from '@/app/partials/file-upload';
import { FormFieldConfig } from './types';

interface FieldMapperProps {
  field: FormFieldConfig;
  register: UseFormRegister<Record<string, any>>;
  errors: FieldErrors<Record<string, any>>;
  showLabels?: boolean;
}

export const FieldMapper: React.FC<FieldMapperProps> = ({
  field,
  register,
  errors,
  showLabels = true,
}) => {
  const {
    name,
    label,
    placeholder,
    fieldType,
    required,
    requiredMessage,
    rows,
    options,
    defaultValue,
    orientation,
    description,
    acceptedFileTypes,
    maxFileSize,
    allowMultiple,
  } = field;
  const getValidationRules = () => {
    const rules: any = {};

    if (required) {
      rules.required = requiredMessage || `${label || 'This field'} is required`;
    }

    // Add specific validation for email fields
    if (fieldType === 'email') {
      rules.pattern = {
        value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
        message: 'Invalid email address',
      };
    }

    // Add specific validation for URL fields
    if (fieldType === 'url') {
      rules.pattern = {
        value: /^https?:\/\/.+\..+/,
        message: 'Please enter a valid URL',
      };
    }

    // Add specific validation for dropdown and radio fields
    if (['dropdown', 'radio'].includes(fieldType) && options) {
      rules.validate = (value: string) => {
        if (!value && required) {
          return requiredMessage || `${label || 'This field'} is required`;
        }
        if (value && !options.some((option) => option.value === value)) {
          return 'Please select a valid option';
        }
        return true;
      };
    }

    // Add specific validation for file fields
    if (fieldType === 'file') {
      rules.validate = (files: FileList | string) => {
        if (!files && required) {
          return requiredMessage || `${label || 'This field'} is required`;
        }
        return true;
      };
    }

    return rules;
  };

  const getInputType = (): InputTypes => {
    switch (fieldType) {
      case 'email':
        return InputTypes.EMAIL;
      case 'tel':
        return InputTypes.TEL;
      case 'url':
        return InputTypes.URL;
      default:
        return InputTypes.TEXT;
    }
  };

  const fieldId = `field-${name}`;
  const errorMessage = errors[name]?.message as string;
  const hasLabel = label && label.length > 0;
  const hasPlaceholder = placeholder && placeholder.length > 0;

  // Render dropdown for dropdown field type
  if (fieldType === 'dropdown') {
    return (
      <Select
        id={fieldId}
        label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
        placeholder={hasPlaceholder ? (placeholder || 'Please select...') : 'Please select...'}
        size={SelectSizes.MD}
        labelPosition={LabelPositions.TOP}
        options={options || []}
        defaultValue={defaultValue || ''}
        error={errorMessage}
        {...register(name, getValidationRules())}
      />
    );
  }

  // Render textarea for textarea field type
  if (fieldType === 'textarea') {
    return (
      <TextArea
        id={fieldId}
        label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
        placeholder={hasPlaceholder ? placeholder : ''}
        size={InputSizes.MD}
        labelPosition={LabelPositions.TOP}
        rows={rows || 4}
        error={errorMessage}
        {...register(name, getValidationRules())}
      />
    );
  }

  // Render radio buttons for radio field type
  if (fieldType === 'radio') {
    const { name: _, ...registerProps } = register(name, getValidationRules());
    return (
      <Radio
        id={fieldId}
        name={name}
        label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
        size={RadioSizes.MD}
        options={options || []}
        orientation={orientation || 'vertical'}
        error={errorMessage}
        {...registerProps}
      />
    );
  }

  // Render checkbox for checkbox field type
  if (fieldType === 'checkbox') {
    return (
      <CheckboxField
        id={fieldId}
        label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
        description={description || ''}
        size={CheckboxFieldSizes.MD}
        error={errorMessage}
        {...register(name, getValidationRules())}
      />
    );
  }

  // Render file upload for file field type
  if (fieldType === 'file') {
    return (
      <FileUpload
        id={fieldId}
        label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
        size={FileUploadSizes.MD}
        acceptedFileTypes={acceptedFileTypes || []}
        maxFileSize={maxFileSize ? maxFileSize * 1024 * 1024 : undefined} // Convert MB to bytes
        allowMultiple={allowMultiple || false}
        error={errorMessage}
        {...register(name, getValidationRules())}
      />
    );
  }

  // Render text input for all other field types
  return (
    <TextInput
      id={fieldId}
      label={showLabels ? (hasLabel ? (required ? `${label}*` : label) : '') : ''}
      placeholder={hasPlaceholder ? placeholder : ''}
      type={getInputType()}
      size={InputSizes.MD}
      labelPosition={LabelPositions.TOP}
      error={errorMessage}
      {...register(name, getValidationRules())}
    />
  );
};

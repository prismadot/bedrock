import React from 'react';
import { LabelPositions } from '@/app/partials/text-input';

export enum FileUploadSizes {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export enum FileUploadVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export interface FileUploadProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label?: string;
  labelPosition?: LabelPositions;
  size?: FileUploadSizes;
  variant?: FileUploadVariants;
  acceptedFileTypes?: string[];
  maxFileSize?: number; // in bytes
  allowMultiple?: boolean;
  onFileChange?: (files: FileList | null) => void;
  supportText?: string;
}
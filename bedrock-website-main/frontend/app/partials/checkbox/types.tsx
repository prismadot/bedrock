import React from 'react';
import { InputSizes } from '@/app/partials/text-input';

export enum CheckboxSizes {
  SM = 'sm',
  MD = 'md', 
  LG = 'lg',
}

export enum CheckboxVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label?: React.ReactNode;
  size?: CheckboxSizes;
  variant?: CheckboxVariants;
}
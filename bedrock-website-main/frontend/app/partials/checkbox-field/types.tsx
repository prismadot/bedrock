import React from 'react';

export enum CheckboxFieldSizes {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export enum CheckboxFieldVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export interface CheckboxFieldProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label?: React.ReactNode;
  size?: CheckboxFieldSizes;
  variant?: CheckboxFieldVariants;
  description?: string;
}
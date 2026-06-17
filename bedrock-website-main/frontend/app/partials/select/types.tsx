import React from 'react';

export interface SelectOption {
  label: string;
  value: string;
}

export enum SelectSizes {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export enum SelectVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export enum LabelPositions {
  FLOATING = 'floating',
  TOP = 'top',
}

export interface SelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, 'size'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label: string;
  labelPosition?: LabelPositions;
  size?: SelectSizes;
  variant?: SelectVariants;
  options: SelectOption[];
  placeholder?: string;
  defaultValue?: string;
}
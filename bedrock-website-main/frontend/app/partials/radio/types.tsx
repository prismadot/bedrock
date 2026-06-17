import React from 'react';
import { LabelPositions } from '@/app/partials/text-input';

export interface RadioOption {
  label: string;
  value: string;
}

export enum RadioSizes {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export enum RadioVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export interface RadioProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size' | 'type' | 'name'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label?: string;
  labelPosition?: LabelPositions;
  size?: RadioSizes;
  variant?: RadioVariants;
  options: RadioOption[];
  orientation?: 'horizontal' | 'vertical';
  name: string;
}
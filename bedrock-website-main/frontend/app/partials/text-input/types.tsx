import React from 'react';

export enum InputTypes {
  EMAIL = 'email',
  NUMBER = 'number',
  PASSWORD = 'password',
  TEL = 'tel',
  TEXT = 'text',
  URL = 'url',
}

export enum InputSizes {
  SM = 'sm',
  MD = 'md',
  LG = 'lg',
}

export enum InputVariants {
  LIGHT = 'light',
  GRADIENT_DARK = 'gradient-dark',
  GRADIENT_LIGHT = 'gradient-light',
}

export enum LabelPositions {
  FLOATING = 'floating',
  TOP = 'top',
}

export interface TextInputProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  error?: string;
  id: string;
  isDisabled?: boolean;
  label?: string;
  labelPosition?: LabelPositions;
  size?: InputSizes;
  type?: InputTypes;
  variant?: InputVariants;
}

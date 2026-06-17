import React from 'react';
import { LabelProps, LabelColorTypes } from './types';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';

export const Label: React.FC<LabelProps> = ({
  children,
  variant = LabelColorTypes.PRIMARY,
  size = 'md',
  className = '',
}: LabelProps) => {
  const baseClasses = 'inline-block tracking-wider rounded';

  const variantClasses = {
    [LabelColorTypes.PRIMARY]: 'text-brand-tertiary bg-accent-lime',
    [LabelColorTypes.SECONDARY]: 'text-brand-tertiary bg-brand-primary',
    [LabelColorTypes.LIGHT]: 'text-brand-tertiary bg-brand-quaternary',
  };

  const sizeClasses = {
    sm: 'px-2 py-1 text-xs',
    md: 'px-3 py-2 text-sm',
    lg: 'px-4 py-2 text-md',
  };

  const labelClasses = `${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;

  return <Text as={TextTagTypes.SPAN} size={TextSizeTypes.CAPTION} className={labelClasses}>{children}</Text>;
};

import React from 'react';
import { DividerVariants, DividerSpacing, DividerMaxWidth } from './types';
import { Container } from '@/app/partials/container';

interface DividerBlock {
  _type: 'divider';
  _key: string;
  variant?: string;
  spacing?: string;
  fullWidth?: boolean;
  maxWidth?: string;
}

interface DividerProps {
  block: DividerBlock;
  index: number;
}

const variantClasses = {
  [DividerVariants.SUBTLE]: 'border-gray-100/50',
  [DividerVariants.DEFAULT]: 'border-gray-200',
  [DividerVariants.BOLD]: 'border-gray-300',
  [DividerVariants.GRADIENT]: 'divider-gradient',
};

const spacingClasses = {
  [DividerSpacing.NONE]: 'py-0',
  [DividerSpacing.SMALL]: 'py-2',
  [DividerSpacing.MEDIUM]: 'py-4',
  [DividerSpacing.LARGE]: 'py-8',
  [DividerSpacing.XLARGE]: 'py-12',
};

const maxWidthClasses = {
  [DividerMaxWidth.NONE]: '',
  [DividerMaxWidth.SM]: 'max-w-sm',
  [DividerMaxWidth.MD]: 'max-w-md',
  [DividerMaxWidth.LG]: 'max-w-lg',
  [DividerMaxWidth.XL]: 'max-w-xl',
  [DividerMaxWidth.XL2]: 'max-w-2xl',
};

export function Divider({ block }: DividerProps) {
  const {
    variant = DividerVariants.SUBTLE,
    spacing = DividerSpacing.MEDIUM,
    fullWidth = true,
    maxWidth = DividerMaxWidth.NONE,
  } = block;

  const spacingClass =
    spacingClasses[spacing as DividerSpacing] ||
    spacingClasses[DividerSpacing.MEDIUM];
  const maxWidthClass =
    fullWidth && maxWidth && maxWidth !== 'none'
      ? maxWidthClasses[maxWidth as DividerMaxWidth]
      : '';
  const containerClasses = `${spacingClass} ${fullWidth ? 'w-full' : ''} ${maxWidthClass} ${maxWidthClass ? 'mx-auto' : ''}`;

  if (variant === DividerVariants.GRADIENT) {
    return (
      <div className={containerClasses}>
        <div className='h-px bg-gradient-to-r from-transparent via-gray-200 to-transparent' />
      </div>
    );
  }

  const variantClass =
    variantClasses[variant as DividerVariants] ||
    variantClasses[DividerVariants.SUBTLE];

  return (
    <Container>
      <div className={containerClasses}>
        <hr className={`border-t ${variantClass} w-full`} />
      </div>
    </Container>
  );
}

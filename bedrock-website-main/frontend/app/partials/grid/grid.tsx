import React from 'react';
import { GridProps } from './types';

export const Grid: React.FC<GridProps> = ({
  children,
  cols = { mobile: 1, tablet: 2, desktop: 3 },
  gap = 'lg',
  className = '',
}) => {
  const baseClasses = 'grid';

  const getColumnClasses = () => {
    if (typeof cols === 'number') {
      return `grid-cols-${cols}`;
    }

    const { mobile = 1, tablet = 2, desktop = 3 } = cols;
    let classes = '';

    // Mobile columns (default)
    if (mobile > 1) {
      classes += `grid-cols-${mobile} `;
    }

    // Tablet columns
    if (tablet && tablet !== mobile) {
      classes += `md:grid-cols-${tablet} `;
    }

    // Desktop columns
    if (desktop && desktop !== tablet) {
      classes += `lg:grid-cols-${desktop} `;
    }

    return classes.trim();
  };

  const gapClasses = {
    sm: 'gap-4',
    md: 'gap-6',
    lg: 'gap-8',
    xl: 'gap-12',
    "2xl": 'gap-16',
  };

  const gridClasses = `${baseClasses} ${getColumnClasses()} ${gapClasses[gap]} ${className}`;

  return <div className={gridClasses}>{children}</div>;
}

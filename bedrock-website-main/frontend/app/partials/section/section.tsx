import React from 'react';
import classNames from 'classnames';
import { SectionProps, SectionSizeTypes } from './types';

export const Section = ({
  id,
  children,
  className,
  size = SectionSizeTypes.XLARGE,
  ...props
}: SectionProps): JSX.Element => {
  const sectionClass = classNames(className, 'w-full relative', {
    'py-0': size === SectionSizeTypes.NONE,
    'py-4 md:py-6': size === SectionSizeTypes.XSMALL,
    'py-6 md:py-8': size === SectionSizeTypes.SMALL,
    'py-8 md:py-10': size === SectionSizeTypes.MEDIUM,
    'py-10 md:py-12': size === SectionSizeTypes.LARGE,
    'py-14 md:py-16': size === SectionSizeTypes.XLARGE,
  });

  return (
    <section id={id} className={sectionClass} {...props}>
      {children}
    </section>
  );
};

import React from 'react';
import classNames from 'classnames';
import { ContainerProps, ContainerSizeTypes } from './types';

export const Container = ({
  children,
  size = ContainerSizeTypes.XLARGE,
  className,
}: ContainerProps): JSX.Element => {
  const containerClasses = classNames(
    className,
    'w-full mx-auto relative px-6 lg:px-8 container', // Base container styles
    {
      'lg:max-w-2xl': size === ContainerSizeTypes.XSMALL,
      'lg:max-w-4xl': size === ContainerSizeTypes.SMALL,
      'lg:max-w-6xl': size === ContainerSizeTypes.MEDIUM,
      'lg:max-w-7xl': size === ContainerSizeTypes.LARGE,
      'lg:max-w-8xl': size === ContainerSizeTypes.XLARGE,
      'lg:max-w-9xl': size === ContainerSizeTypes.WIDE,
      'lg:max-w-full': size === ContainerSizeTypes.FULL,
    }
  );

  return <div className={containerClasses}>{children}</div>;
};

import React from 'react';
import NextImage from 'next/image';
import { useNextSanityImage } from 'next-sanity-image';
import { client } from '../../../sanity/lib/client';
import { ImageProps } from './types';

// Generate blur data URL for Sanity images
function generateBlurDataURL(src: string): string {
  // For Sanity CDN images, we can generate a low-quality blur placeholder
  if (src.includes('cdn.sanity.io')) {
    // Append Sanity image transformation parameters for a small, blurred version
    const separator = src.includes('?') ? '&' : '?';
    return `${src}${separator}w=10&h=10&blur=50&q=20`;
  }
  // Fallback for non-Sanity images
  return 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkqGx0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R9K2URjlvqFvfRXPdXr1M8wQzBlgfYfQtYgtN2Rx/0L8i0Qa/4N+HkzOOPWNBWbA=';
}

export const Image: React.FC<ImageProps> = ({ src, alt, fill, priority, placeholder, blurDataURL, ...props }) => {
  if (typeof src === 'string') {
    // Handle the case when `src` is a string
    const finalBlurDataURL = blurDataURL || generateBlurDataURL(src);
    const finalPlaceholder = placeholder || 'blur';

    if (fill) {
      return (
        <NextImage
          src={src}
          alt={alt}
          fill={fill}
          priority={priority}
          placeholder={finalPlaceholder}
          blurDataURL={finalBlurDataURL}
          {...props}
        />
      );
    }
    return (
      <NextImage
        src={src}
        alt={alt}
        priority={priority}
        placeholder={finalPlaceholder}
        blurDataURL={finalBlurDataURL}
        {...props}
      />
    );
  }

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const imageProps = useNextSanityImage(client, src);

  if (!imageProps) {
    console.error('Failed to load image props', src);
    return null;
  }

  const imageUrl = imageProps.src;
  const finalBlurDataURL = blurDataURL || generateBlurDataURL(imageUrl);
  const finalPlaceholder = placeholder || 'blur';

  if (fill) {
    return (
      <NextImage
        src={imageUrl}
        alt={alt}
        fill={fill}
        priority={priority}
        placeholder={finalPlaceholder}
        blurDataURL={finalBlurDataURL}
        {...props}
      />
    );
  }

  return (
    <NextImage
      src={imageUrl}
      width={imageProps.width}
      height={imageProps.height}
      alt={alt}
      priority={priority}
      placeholder={finalPlaceholder}
      blurDataURL={finalBlurDataURL}
      {...props}
    />
  );
};
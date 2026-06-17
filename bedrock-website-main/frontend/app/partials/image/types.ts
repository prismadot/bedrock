import { ImageProps as NextImageProps } from 'next/image';

export interface SanityImageAsset {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
    url: string;
  };
  metadata?: {
    dimensions?: {
      width?: number;
      height?: number;
    };
  };
}

export interface ImageProps extends Omit<NextImageProps, 'src'> {
  src: string | SanityImageAsset;
  alt: string;
  fill?: boolean;
  priority?: boolean;
  placeholder?: 'blur' | 'empty';
  blurDataURL?: string;
}

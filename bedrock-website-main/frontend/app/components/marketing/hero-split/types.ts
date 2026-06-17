import { PortableTextBlock } from 'next-sanity';

export interface BackgroundImage {
  _type?: 'image';
  asset?: {
    _ref?: string;
    _type?: 'reference';
    _id?: string;
    url?: string;
  };
  alt?: string;
  crop?: any;
  hotspot?: any;
}

export interface HeroSplitProps {
  heading: string;
  subHeading?: string | PortableTextBlock[];
  description?: string;
  eyebrow?: string;
  image?: BackgroundImage;
  backgroundImage?: BackgroundImage;
  compact?: boolean;
  className?: string;
}
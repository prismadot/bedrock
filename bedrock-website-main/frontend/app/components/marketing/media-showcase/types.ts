import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

interface SanityImageRef {
  _type?: 'image';
  asset?: {
    _ref?: string;
    _id?: string;
    url?: string;
  };
  alt?: string;
  crop?: any;
  hotspot?: any;
}

interface SanityFileRef {
  _type?: 'file';
  asset?: {
    _ref?: string;
    _id?: string;
    url?: string;
  };
}

export interface MediaShowcaseProps {
  eyebrow?: string;
  heading?: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  description?: PortableTextBlock[] | string;
  cta?: CTAData;
  secondaryCta?: CTAData;
  mediaType?: 'image' | 'video' | 'imageUrl' | 'videoUrl' | 'lottie' | 'none';
  image?: SanityImageRef;
  mobileImage?: SanityImageRef;
  video?: SanityFileRef;
  mediaUrl?: string;
  lottieAsset?: SanityFileRef;
  lottieLoop?: boolean;
}

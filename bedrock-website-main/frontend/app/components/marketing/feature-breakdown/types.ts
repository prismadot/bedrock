import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

interface SanityImageRef {
  _type?: 'image';
  asset?: { _ref?: string; _id?: string; url?: string };
  alt?: string;
  crop?: any;
  hotspot?: any;
}

export interface FeatureBreakdownProps {
  eyebrow?: string;
  heading?: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  body?: PortableTextBlock[] | string;
  cta?: CTAData;
  image?: SanityImageRef;
  mobileImage?: SanityImageRef;
  callouts?: string[];
}

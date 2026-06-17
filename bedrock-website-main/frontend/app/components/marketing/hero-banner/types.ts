import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

type BreadcrumbItem = {
  slug: string;
  title: string;
};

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

export interface HeroSectionProps {
  heading?: string;
  subHeading?: string | PortableTextBlock[];
  description?: string;
  eyebrow?: string;
  headingSize?: string;
  breadcrumbItems?: BreadcrumbItem[];
  breadcrumbTitle?: string | null;
  backgroundImage?: BackgroundImage;
  cta?: CTAData;
  className?: string;
  compact?: boolean;
}

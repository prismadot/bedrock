import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

export interface HeroPanelsImage {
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

export interface HeroPanelItem {
  heading: string | PortableTextBlock[];
  subHeading?: string | PortableTextBlock[];
  cta?: CTAData;
}

export interface HeroPanelsProps {
  panels?: HeroPanelItem[];
  backgroundImage?: HeroPanelsImage;
  mobileBackgroundImage?: HeroPanelsImage;
  brandGlyph?: HeroPanelsImage;
}

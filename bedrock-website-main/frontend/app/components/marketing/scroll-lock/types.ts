import { PortableTextBlock } from 'next-sanity';
import { CTAData } from '@/app/lib/cta-utils';

export type ScrollLockTheme = 'light' | 'dark';
export type ScrollLockSize = 'sm' | 'md' | 'lg';

export interface ScrollLockFeature {
  text: string;
  style?: 'normal' | 'bold';
}

export interface ScrollLockSection {
  title: string;
  description: PortableTextBlock[] | string;
  features?: ScrollLockFeature[];
  image: {
    asset?: { url?: string; _ref?: string };
    alt?: string;
  };
  cta?: CTAData;
}

export interface ScrollLockProps {
  eyebrow?: string;
  heading: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  sections: ScrollLockSection[];
  sectionSize?: ScrollLockSize;
  theme?: ScrollLockTheme;
}

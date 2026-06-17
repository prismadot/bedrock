import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

export interface BackgroundImage {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}

export interface FooterLink {
  text?: string | null;
  linkType?: string | null;
  href?: string | null;
  openInNewTab?: boolean | null;
  page?: string | null;
  resource?: string | null;
  solution?: string | null;
  solutionCategory?: string | null;
  parameters?: string | null;
  email?: string | null;
}

export interface HeroMediaProps {
  heading?: string;
  headingSize?: string;
  eyebrow?: string;
  subHeading?: string | PortableTextBlock[];
  description?: string;
  tagline?: string;
  backgroundImage?: BackgroundImage;
  cta?: CTAData;
  secondaryCta?: CTAData;
  textLink?: FooterLink;
  footerLinks?: FooterLink[];
  mediaType: 'image' | 'video' | 'imageUrl' | 'videoUrl' | 'form' | 'lottie';
  mediaUrl?: string;
  mobileImage?: {
    asset?: { url?: string };
    alt?: string;
  };
  image?: {
    _type?: 'image';
    asset?: {
      _id?: string;
      _ref?: string;
      url?: string;
    };
    alt?: string;
    crop?: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
    hotspot?: {
      x: number;
      y: number;
      height: number;
      width: number;
    };
  };
  video?: {
    _type?: 'file';
    asset?: {
      _id?: string;
      _ref?: string;
      url?: string;
    };
  };
  videoPosterTime?: number; // Time in seconds for video poster frame
  formReference?: {
    _id: string;
    title: string;
    slug: {
      current: string;
    };
    fields: any[];
    hubspotFormId: string;
  };
  lottieAsset?: {
    _type?: 'file';
    asset?: {
      _id?: string;
      _ref?: string;
      url?: string;
    };
  };
  lottieLoop?: boolean;
  backgroundColor?: 'dark' | 'light';
  className?: string;
}
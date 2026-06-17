import { CTAData } from '@/app/lib/cta-utils';
import { SectionHeadingProps } from '@/app/partials/section-heading';

type featureVariant = 'rows' | 'columns' | 'card';
export interface Image {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}
export interface Video {
  _type: 'file';
  asset: {
    _ref: string;
    _type: 'reference';
    url?: string;
  };
}

export interface FeatureItem {
  showEyebrow?: boolean;
  eyebrow?: string;
  title: string;
  description: string;
  mediaType?: 'image' | 'video'; // Optional for backward compatibility, defaults to 'image'
  image?: Image;
  video?: Video;
  variant: featureVariant;
  cta?: CTAData;
}

export interface PlatformSectionProps {
  sectionHeading?: SectionHeadingProps;
  features: FeatureItem[];
  variant: featureVariant;
  platformFeatureCta?: CTAData;
}

export interface PlatformFeaturesProps {
  sections: PlatformSectionProps[];
  className?: string;
}

export type FeatureVariants = 'full' | 'contained';
export interface Image {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}
export interface FeatureSectionProps {
  eyebrow?: string;
  heading: string;
  subHeading?: string;
  input: Boolean;
  cta: Boolean;
  ctaText?: string;
  variant?: FeatureVariants;
  image: Image;
  className?: string;
}

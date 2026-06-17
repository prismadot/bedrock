type HeadingColor = 'gradient' | 'lime';
export interface BenefitItem {
  title: string;
  description: string;
}

export interface BenefitsSectionProps {
  heading: string;
  headingColor: HeadingColor;
  benefits: BenefitItem[];
  cta?: any;
  className?: string;
}

import { CTAData } from '@/app/lib/cta-utils';

export interface GridItem {
  title: string;
  description: string;
  icon?: string;
}

export interface SectionHeading {
  eyebrow?: string;
  heading?: string;
  subheading?: string;
}

export interface IconGridProps {
  sectionHeading?: SectionHeading;
  items: GridItem[];
  cta: CTAData;
  className?: string;
}
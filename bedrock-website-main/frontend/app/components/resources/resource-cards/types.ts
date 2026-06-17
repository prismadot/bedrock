import { CTAData } from '@/app/lib/cta-utils';

export interface ResourceItem {
  title: string;
  subTitle: string;
  description: string;
  category: string;
  cta?: string;
  image?: string;
  link?: string;
}

export interface ResourceCardsProps {
  heading: string;
  subHeading?: string;
  selectedResources: any[];
  variant: 'standard' | 'horizontal' | 'fullWidth';
  cta?: CTAData;
  columns?: number;
  className?: string;
}

import { CTAData } from '@/app/lib/cta-utils';
import { PortableTextBlock } from 'next-sanity';

export interface SolutionItem {
  title: string;
  subhead?: string;
  description: string;
  cardIcon?: any;
  cta?: CTAData;
}

export interface SolutionsGridProps {
  solutions: SolutionItem[];
  heading?: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  labelText?: string;
  className?: string;
}

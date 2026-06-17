import { CTAData } from '@/app/lib/cta-utils';

export interface StatisticItem {
  percentage: string;
  description: string;
}

export interface PercentageCtaProps {
  heading?: string;
  labelText?: string;
  statistics: StatisticItem[];
  buttonHeading?: string;
  cta?: CTAData;
  className?: string;
}

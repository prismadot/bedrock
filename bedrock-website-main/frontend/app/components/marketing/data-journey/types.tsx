import { CTAData } from '@/app/lib/cta-utils';

export interface JourneyCard {
  title: string;
  description: string;
  image?: string;
}

export interface JourneyTab {
  id: string;
  label: string;
  cards: JourneyCard[];
}

export interface DataJourneyProps {
  label?: string;
  heading: string;
  description: string;
  tabs: JourneyTab[];
  cta: CTAData;
  className?: string;
}

import type { PortableTextBlock } from 'next-sanity';
import type { CTAData } from '@/app/lib/cta-utils';

// Link type that matches our GROQ query results (without _type property)
export interface QueryLink {
  text: string | null;
  linkType: string | null;
  href: string | null;
  openInNewTab: boolean | null;
  page: string | null;
  resource: string | null;
  solution: string | null;
  solutionCategory: string | null;
  parameters: string | null;
  email: string | null;
}

export interface CtaObject {
  enabled: boolean;
  text: string;
  link: QueryLink;
  variant: string;
  color: string;
}

export type CalloutBackgroundColor = 'brand-primary' | 'accent-lime';

export interface CalloutSectionProps {
  heading: string;
  eyebrow?: string;
  subheading?: PortableTextBlock[] | string;
  cta?: CTAData | null;
  secondaryCta?: CTAData | null;
  backgroundColor?: CalloutBackgroundColor;
}

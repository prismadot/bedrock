import { CTAData } from '@/app/lib/cta-utils';
import { SectionHeadingProps } from '@/app/partials/section-heading';

export interface ComparisonValue {
  type: 'response' | 'text';
  response?: 'yes' | 'no' | 'partial' | 'na';
  text?: string;
}

export interface ComparisonRow {
  label: string;
  values: ComparisonValue[];
}

export interface ComparisonTableProps {
  sectionHeading?: SectionHeadingProps;
  columns: string[]; // Simple array of column titles
  rows: ComparisonRow[];
  footnote?: any; // Will be rich text from Sanity
  buttonHeading?: string;
  cta?: CTAData;
  className?: string;
}
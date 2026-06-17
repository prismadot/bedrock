import { CTAData } from '@/app/lib/cta-utils';

export interface TableColumn {
  id: string;
  title: string;
}

export interface TableRow {
  label: string;
  column1?: string;
  column2?: string;
  column3?: string;
  column4?: string;
  column5?: string;
  column6?: string;
}

export interface TableCtaProps {
  heading?: string;
  labelText?: string;
  columns: TableColumn[];
  rows: TableRow[];
  buttonHeading?: string;
  cta?: CTAData;
  className?: string;
}

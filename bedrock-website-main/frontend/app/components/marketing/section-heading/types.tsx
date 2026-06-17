export interface SectionHeadingData {
  enabled?: boolean;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  align?: 'center' | 'left';
}

export interface SectionHeadingBlockProps {
  block: SectionHeadingData;
  index: number;
}
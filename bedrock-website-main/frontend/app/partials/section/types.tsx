export enum SectionSizeTypes {
  NONE = "none",
  XSMALL = "xsmall",
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
  XLARGE = "xlarge",
}

export interface SectionProps {
  id?: string;
  children: React.ReactNode;
  className?: string;
  size?: SectionSizeTypes;
}
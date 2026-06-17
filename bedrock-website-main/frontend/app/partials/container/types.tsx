export enum ContainerSizeTypes {
  XSMALL = "xsmall",
  SMALL = "small",
  MEDIUM = "medium",
  LARGE = "large",
  XLARGE = "xlarge",
  WIDE = "wide",
  FULL = "full",
}

export interface ContainerProps {
  children?: React.ReactNode;
  className?: string;
  size?: ContainerSizeTypes;
}
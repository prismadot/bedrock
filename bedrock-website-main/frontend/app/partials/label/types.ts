export interface LabelProps {
  children: React.ReactNode;
  variant?: LabelColorTypes;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export enum LabelColorTypes {
  PRIMARY = "primary",
  SECONDARY = "secondary",
  LIGHT = "light",
}

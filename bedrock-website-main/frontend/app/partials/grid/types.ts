export interface GridProps {
  children: React.ReactNode;
  cols?:
    | {
        mobile?: number;
        tablet?: number;
        desktop?: number;
      }
    | number;
  gap?: "sm" | "md" | "lg" | "xl" | "2xl";
  className?: string;
}

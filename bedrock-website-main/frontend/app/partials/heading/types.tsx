export enum HeadingTagTypes {
  H1 = 'h1',
  H2 = 'h2',
  H3 = 'h3',
  H4 = 'h4',
  H5 = 'h5',
  H6 = 'h6',
  P = 'p',
}

export enum HeadingSizeTypes {
  H1 = 'h1',
  H2 = 'h2',
  H3 = 'h3',
  H4 = 'h4',
  H5 = 'h5',
  H6 = 'h6',
}

export enum HeadingFontTypes {
  SANS = 'font-sans',
  DISPLAY = 'font-display',
}

export enum HeadingColorTypes {
  PRIMARY = 'primary',
  WHITE = 'white',
  DARK = 'dark',
  GRADIENT = 'gradient',
  ACCENT = 'accent',
  INVERSE = 'inverse',
}

export interface HeadingProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  className?: string;
  as?: HeadingTagTypes;
  size?: HeadingSizeTypes;
  color?: HeadingColorTypes;
  style?: React.CSSProperties;
  id?: string;
  animationPreset?: string;
  disableAnimation?: boolean;
}

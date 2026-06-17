export enum TextTagTypes {
  DIV = 'div',
  P = 'p',
  SPAN = 'span',
  LI = 'li',
  OL = 'ol',
  CODE = 'code',
  TIME = 'time',
}

export enum TextSizeTypes {
  CAPTION = 'caption',
  XSMALL_BODY = 'xsmall-body',
  SMALL_BODY = 'small-body',
  BODY = 'body',
  MEDIUM_BODY = 'medium-body',
  LARGE_BODY = 'large-body',
  XLARGE_BODY = 'xlarge-body',
}

export enum TextColorTypes {
  GRAY = 'gray',
  DARK_GRAY = 'dark-gray',
  WHITE = 'white',
  DARK = 'dark',
  ACCENT = 'accent',
  ACCENT_ALT = 'accent-alt',
}

export interface TextProps extends React.HTMLAttributes<HTMLElement> {
  children?: React.ReactNode;
  className?: string;
  as?: TextTagTypes;
  size?: TextSizeTypes;
  color?: TextColorTypes;
  style?: React.CSSProperties;
  id?: string;
  animationPreset?: string;
  disableAnimation?: boolean;
}

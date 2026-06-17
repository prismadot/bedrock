import { LabelColorTypes } from "../label";
import { PortableTextBlock } from 'next-sanity';

export enum SectionHeadingAlign {
  CENTER = 'center',
  LEFT = 'left',
}

export interface SectionHeadingProps {
  enabled?: boolean;
  eyebrow?: string;
  eyebrowColor?: LabelColorTypes;
  /**
   * Accepts a plain string (legacy) or PortableText. PortableText `strong`
   * marks render in brand-primary purple via the `heading-bold-accent`
   * utility; multiple blocks render as line-broken lines inside the H2.
   */
  heading?: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  /**
   * Optional body copy rendered below the subheading. When provided, the
   * subheading switches to the accent-mist (light purple) color to elevate it.
   * Accepts a plain string (legacy) or PortableText with strong / em / line
   * break support.
   */
  bodyText?: PortableTextBlock[] | string;
  align?: SectionHeadingAlign;
  className?: string;
  animationPreset?: string;
  disableAnimation?: boolean;
}
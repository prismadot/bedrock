type Layouts = 'standard' | 'reversed';

export interface BackgroundImage {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}

export interface ContentSplitProps {
  heading?: string;
  description?: string;
  tagline?: string;
  backgroundImage?: BackgroundImage;
  buttonText: string;
  buttonLink?: string;
  layout: Layouts;
  mediaType: 'image' | 'imageUrl';
  mediaUrl?: string;
  image?: {
    _type?: 'image';
    asset?: {
      _id?: string;
      _ref?: string;
      url?: string;
    };
    alt?: string;
    crop?: {
      top: number;
      bottom: number;
      left: number;
      right: number;
    };
    hotspot?: {
      x: number;
      y: number;
      height: number;
      width: number;
    };
  };
  backgroundColor?: 'dark' | 'light';
  className?: string;
}

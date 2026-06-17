export interface LogoItem {
  _key: string;
  name: string;
  logo: {
    asset: {
      _ref: string;
      url?: string;
    };
    alt?: string;
  };
  url?: string;
}

export interface LogoCarouselProps {
  block: {
    _type: 'logoCarousel';
    _key: string;
    heading?: string;
    variant?: 'default' | 'customers';
    logos: LogoItem[];
    autoplay?: boolean;
    autoplayDelay?: number;
    loop?: boolean;
  };
  index: number;
}
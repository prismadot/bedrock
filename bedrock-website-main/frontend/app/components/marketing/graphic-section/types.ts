export interface GraphicImage {
  _type: 'image';
  asset: {
    _ref: string;
    _type: 'reference';
  };
  alt?: string;
}

export interface Hotspot {
  _key?: string;
  title?: string;
  description: string;
  x: number;
  y: number;
}

export interface GraphicSectionProps {
  graphic?: GraphicImage;
  hotspots?: Hotspot[];
}

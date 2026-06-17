import { PortableTextBlock } from 'next-sanity';

export interface TestimonialItem {
  _key?: string;
  _id: string;
  quote: string;
  label?: string;
  authorName?: string;
  authorTitle?: string;
  authorCompany?: string;
  authorImage?: {
    asset?: {
      url: string;
    };
    alt?: string;
  };
}

export interface TestimonialProps {
  testimonials: TestimonialItem[];
  labelText?: string;
  heading?: PortableTextBlock[] | string;
  subheading?: PortableTextBlock[] | string;
  autoAdvance?: boolean;
  showImages?: boolean;
}

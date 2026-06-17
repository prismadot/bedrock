export interface FaqItem {
  question: string;
  answer: string;
}

export interface FaqProps {
  heading: string;
  faqs: FaqItem[];
  allowMultipleOpen?: boolean;
  className?: string;
}

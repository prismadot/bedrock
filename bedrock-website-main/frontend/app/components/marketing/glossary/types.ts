import { PortableTextBlock } from 'next-sanity';

export const ALPHABET = Array.from({ length: 26 }, (_, i) =>
  String.fromCharCode(97 + i)
);

export type AlphabetFields = {
  [K in (typeof ALPHABET)[number] as `${K}Term`]?: GlossaryTerm[];
};

export interface GlossaryProps {
  block: {
    _type: 'glossary';
    _key: string;
    heading?: string;
  } & AlphabetFields;
  index: number;
}
export interface GlossaryTerm {
  _key: string;
  term: string;
  definition: PortableTextBlock[];
  letter: string;
}

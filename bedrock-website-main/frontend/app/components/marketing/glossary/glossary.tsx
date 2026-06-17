import React, { useState, useMemo } from 'react';
import { GlossaryProps, GlossaryTerm, AlphabetFields, ALPHABET } from './types';
import { PortableText } from '@/app/components/content/portable-text';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { Button } from '@/app/partials/button';
import { SectionHeading } from '@/app/partials/section-heading';

export const Glossary = ({ block }: GlossaryProps) => {
  const [selectedLetter, setSelectedLetter] = useState<string>('A');
  const { _key, _type, heading, ...letterTerms } = block;

  // Group terms by letter and sort
  const termsByLetter = useMemo(() => {
    const grouped: Record<string, GlossaryTerm[]> = {};

    // Process each letter field (aTerm, bTerm, etc.)
    ALPHABET.forEach((letter) => {
      const fieldName = `${letter}Term` as keyof AlphabetFields;
      const terms = letterTerms[fieldName];

      if (terms && terms.length > 0) {
        const upperLetter = letter.toUpperCase();
        grouped[upperLetter] = terms.sort((a, b) =>
          a.term.localeCompare(b.term)
        );
      }
    });

    return grouped;
  }, [letterTerms]);

  // Get available letters (letters that have terms)
  const availableLetters = useMemo(() => {
    return Object.keys(termsByLetter).sort();
  }, [termsByLetter]);

  // Set initial selected letter to first available letter
  React.useEffect(() => {
    if (
      availableLetters.length > 0 &&
      !availableLetters.includes(selectedLetter)
    ) {
      setSelectedLetter(availableLetters[0]);
    }
  }, [availableLetters, selectedLetter]);

  const selectedTerms = termsByLetter[selectedLetter] || [];

  return (
    <Section>
      <Container>

        <SectionHeading
          heading={block.heading || ''}
          className='mb-4'
        />


        {/* Alphabet Navigation - Dynamic based on available terms */}
        <div className='mb-12'>
          <div className='flex flex-wrap lg:justify-center gap-4 lg:gap-6'>
            {availableLetters.map((letter) => {
              const isSelected = selectedLetter === letter;

              return (
                <Button key={letter}
                  onClick={() => setSelectedLetter(letter)}
                  className={`
                    transition-colors duration-200 cursor-pointer
                    ${isSelected
                      ? 'text-semantic-error'
                      : 'hover:text-semantic-error'
                    }
                  `}
                  aria-label={`Show terms starting with ${letter}`}
                  animationPreset="button.lift"
                >
                  {letter}
                </Button>
              );
            })}
          </div>
        </div>

        {/* Selected Letter Display */}
        <div className='mb-8'>
          <Heading as={HeadingTagTypes.H3} size={HeadingSizeTypes.H3} animationPreset="text.slideUp">
            {selectedLetter}
          </Heading>
        </div>

        {/* Terms List */}
        <div className='space-y-8'>
          {selectedTerms.length > 0 ? (
            selectedTerms.map((term) => (
              <div
                key={term._key}
                className='border-b pb-6 last:border-b-0'
              >
                <a
                  href={`/data-security-101/${term.term.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}`}
                  className="group block"
                >
                  <Heading as={HeadingTagTypes.H3}
                    size={HeadingSizeTypes.H3}
                    className='mb-3 group-hover:text-brand-primary transition-colors duration-200'
                    animationPreset="text.slideUp">
                    {term.term} →
                  </Heading>
                  <PortableText value={term.definition} theme="dark" />
                </a>
              </div>
            ))
          ) : (
            <div className='text-center py-12'>
              <Text size={TextSizeTypes.BODY} animationPreset="text.fadeIn">
                No terms found for letter &quot;{selectedLetter}&quot;
              </Text>
            </div>
          )}
        </div>
      </Container>
    </Section>
  );
};

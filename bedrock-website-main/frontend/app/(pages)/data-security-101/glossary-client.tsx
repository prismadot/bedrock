'use client'

import React, { useState, useMemo } from 'react';
import { Heading } from '@/app/partials/heading/heading';
import { Text } from '@/app/partials/text/text';
import { HeadingSizeTypes } from '@/app/partials/heading';
import { TextSizeTypes } from '@/app/partials/text/types';
import { Button } from '@/app/partials/button';
import { PortableText } from '@/app/components/content/portable-text';

interface GlossaryItem {
  _id: string;
  term: string;
  slug: string;
  definition: any;
}

interface GlossaryClientProps {
  items: GlossaryItem[];
}

export function GlossaryClient({ items }: GlossaryClientProps) {
  const [selectedLetter, setSelectedLetter] = useState<string>('A');

  // Group items by first letter with useMemo optimization
  const groupedItems = useMemo(() => {
    const grouped: Record<string, GlossaryItem[]> = {};

    items.forEach((item) => {
      const firstLetter = item.term.charAt(0).toUpperCase();
      if (!grouped[firstLetter]) {
        grouped[firstLetter] = [];
      }
      grouped[firstLetter].push(item);
    });

    // Sort items within each letter group
    Object.keys(grouped).forEach(letter => {
      grouped[letter].sort((a, b) => a.term.localeCompare(b.term));
    });

    return grouped;
  }, [items]);

  // Get available letters (letters that have terms)
  const availableLetters = useMemo(() => {
    return Object.keys(groupedItems).sort();
  }, [groupedItems]);

  // Set initial selected letter to 'A' if available, otherwise first available letter
  React.useEffect(() => {
    if (availableLetters.length > 0) {
      if (availableLetters.includes('A') && selectedLetter !== 'A' && !availableLetters.includes(selectedLetter)) {
        setSelectedLetter('A');
      } else if (!availableLetters.includes('A') && !availableLetters.includes(selectedLetter)) {
        setSelectedLetter(availableLetters[0]);
      }
    }
  }, [availableLetters, selectedLetter, groupedItems]);

  const selectedTerms = groupedItems[selectedLetter] || [];

  return (
    <>
      {/* Alphabet Navigation */}
      <div className='mb-12'>
        <div className='flex flex-wrap lg:justify-center gap-4 lg:gap-6'>
          {availableLetters.map((letter) => {
            const isSelected = selectedLetter === letter;

            return (
              <Button
                key={letter}
                onClick={() => setSelectedLetter(letter)}
                className={`
                  transition-colors duration-200 cursor-pointer
                  ${isSelected
                    ? 'border-2 !border-brand-primary !text-brand-primary bg-transparent'
                    : ''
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
        <Heading
          size={HeadingSizeTypes.H2}
          className='border-b pb-4'
        >
          {selectedLetter}
        </Heading>
      </div>

      {/* Terms List */}
      <div className='space-y-8'>
        {selectedTerms.length > 0 ? (
          selectedTerms.map((item) => (
            <div
              key={item._id}
              className='border-b pb-6 last:border-b-0'
            >
              <a
                href={`/data-security-101/${item.slug}`}
                className="group block"
              >
                <div className='flex justify-between items-start mb-3'>
                  <Heading
                    size={HeadingSizeTypes.H3}
                    className='group-hover:text-brand-primary transition-colors duration-200'
                  >
                    {item.term} →
                  </Heading>
                </div>

                {item.definition && (
                  <div className='prose prose-a:text-brand-primary max-w-none'>
                    <PortableText value={item.definition} theme="dark" />
                  </div>
                )}
              </a>
            </div>
          ))
        ) : (
          <div className='text-center py-12'>
            <Text size={TextSizeTypes.BODY} className='text-gray-500'>
              No glossary terms available for letter &quot;{selectedLetter}&quot;
            </Text>
          </div>
        )}
      </div>

      {/* Terms count */}
      {false && (
        <div className='mt-8 text-center'>
          <Text size={TextSizeTypes.SMALL_BODY} className='text-gray-500'>
            Showing {selectedTerms.length} term{selectedTerms.length !== 1 ? 's' : ''} for letter &quot;{selectedLetter}&quot;
          </Text>
        </div>
      )}
    </>
  );
}
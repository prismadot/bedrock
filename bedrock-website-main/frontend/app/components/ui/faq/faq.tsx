'use client';

import React, { useState } from 'react';
import { m, AnimatePresence } from 'motion/react';
import { ChevronDownIcon } from '@heroicons/react/24/outline';
import { FaqProps } from './types';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';

type FaqBlockProps = {
  block: FaqProps;
  index: number;
};

export function Faq({ block }: FaqBlockProps) {
  return (
    <FaqComponent
      heading={block.heading}
      faqs={block.faqs}
      allowMultipleOpen={block.allowMultipleOpen}
    />
  );
}

function FaqItem({
  faq,
  isOpen,
  onToggle,
}: {
  faq: any;
  isOpen: boolean;
  onToggle: () => void;
}) {
  return (
    <m.div
      layout
      className="flex flex-col resource-card-gradient p-6 rounded-lg"
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }}
      whileHover={{ y: -2 }}
    >
      <m.button
        onClick={onToggle}
        className="flex items-center justify-between text-left w-full group cursor-pointer"
        aria-expanded={isOpen}
        whileTap={{ scale: 0.995 }}
      >
        <Heading size={HeadingSizeTypes.H6}>
          {faq.question}
        </Heading>
        <m.div
          animate={{ 
            rotate: isOpen ? 180 : 0,
            scale: isOpen ? 1.1 : 1
          }}
          transition={{ 
            duration: 0.3, 
            ease: [0.4, 0.0, 0.2, 1],
            type: "spring",
            stiffness: 200,
            damping: 15
          }}
          className="flex-shrink-0 ml-4"
        >
          <ChevronDownIcon className="w-5 h-5 text-gray-500" />
        </m.div>
      </m.button>

      <AnimatePresence mode="wait">
        {isOpen && (
          <m.div
            initial={{ 
              height: 0, 
              opacity: 0,
              marginTop: 0
            }}
            animate={{ 
              height: "auto", 
              opacity: 1,
              marginTop: 24
            }}
            exit={{ 
              height: 0, 
              opacity: 0,
              marginTop: 0
            }}
            transition={{ 
              duration: 0.4, 
              ease: [0.4, 0.0, 0.2, 1],
              opacity: { duration: 0.25 }
            }}
            className="overflow-hidden"
          >
            <m.div
              initial={{ y: -8, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: -8, opacity: 0 }}
              transition={{ 
                duration: 0.3, 
                delay: 0.1,
                ease: [0.4, 0.0, 0.2, 1]
              }}
            >
              <Text size={TextSizeTypes.MEDIUM_BODY}>
                {faq.answer}
              </Text>
            </m.div>
          </m.div>
        )}
      </AnimatePresence>
    </m.div>
  );
}

export default function FaqComponent({
  heading,
  faqs,
  allowMultipleOpen = false,
}: FaqProps) {
  const [openItems, setOpenItems] = useState<number[]>([]);


  const toggleItem = (index: number) => {
    setOpenItems((prev) => {
      if (allowMultipleOpen) {
        // Allow multiple items to be open
        if (prev.includes(index)) {
          return prev.filter((i) => i !== index);
        } else {
          return [...prev, index];
        }
      } else {
        // Only allow one item to be open at a time
        if (prev.includes(index)) {
          return [];
        } else {
          return [index];
        }
      }
    });
  };

  return (
    <Section>
      <Container>
        <div className='flex flex-col lg:flex-row gap-6'>
          <Heading
            size={HeadingSizeTypes.H3}
            as={HeadingTagTypes.H3}
            color={HeadingColorTypes.ACCENT}
            className='max-w-md'
            animationPreset="text.slideUp"
          >
            {heading}
          </Heading>

          <m.div 
            className='flex flex-col flex-1 gap-6'
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.4, delay: 0.2 }}
          >
            {faqs.map((faq, index) => (
              <m.div
                key={index}
                initial={{ opacity: 0, y: 30, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{
                  duration: 0.5,
                  delay: index * 0.08 + 0.3,
                  ease: [0.4, 0.0, 0.2, 1],
                  type: "spring",
                  stiffness: 100,
                  damping: 15
                }}
              >
                <FaqItem
                  faq={faq}
                  isOpen={openItems.includes(index)}
                  onToggle={() => toggleItem(index)}
                />
              </m.div>
            ))}
          </m.div>
        </div>
      </Container>
    </Section>
  );
}

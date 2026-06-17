/**
 * Utility functions for handling portable text with backward compatibility
 * Supports both string values (legacy) and portable text blocks (new format)
 */

import { PortableText, type PortableTextBlock, type PortableTextComponents } from 'next-sanity';
import React from 'react';

/**
 * Type guard to check if value is portable text
 */
export function isPortableText(value: any): value is PortableTextBlock[] {
  return Array.isArray(value) && value.length > 0 && value[0]._type === 'block';
}

/**
 * Convert either a string or PortableText value to a plain text string.
 * Useful for slug generation, image alt attributes, and other string-only
 * call sites where a field can be either legacy string or PortableText.
 */
export function toPlainString(
  value: PortableTextBlock[] | string | undefined | null,
): string {
  if (!value) return '';
  if (typeof value === 'string') return value;
  if (isPortableText(value)) return portableTextToPlainText(value);
  return '';
}

/**
 * Extract plain text from portable text blocks
 */
export function portableTextToPlainText(blocks: PortableTextBlock[]): string {
  if (!blocks || !Array.isArray(blocks)) return '';

  return blocks
    .map(block => {
      if (block._type !== 'block' || !block.children) {
        return '';
      }
      return block.children.map((child: any) => child.text).join('');
    })
    .join('\n');
}

/**
 * Render portable text inline (without wrapper elements)
 * Supports basic formatting: strong, em
 *
 * `options.strongClassName` lets callers override how bold marks render —
 * e.g. SectionHeading passes 'heading-bold-accent' so bold portions of an
 * H2 break out of the text-gradient and render in brand-primary purple.
 */
export function renderPortableTextInline(
  value: PortableTextBlock[] | string | undefined | null,
  options: { strongClassName?: string } = {},
) {
  if (!value) return null;
  if (typeof value === 'string') return <>{value}</>;
  if (Array.isArray(value) && value.length === 0) return null;
  if (!isPortableText(value)) return null;

  const strongClassName = options.strongClassName ?? 'font-semibold';
  const multipleBlocks = value.length > 1;

  const components: PortableTextComponents = {
    block: {
      normal: ({ children }) => (
        <>
          {children}
          {multipleBlocks ? <br /> : null}
        </>
      ),
    },
    marks: {
      strong: ({ children }) => <strong className={strongClassName}>{children}</strong>,
      em: ({ children }) => <em className='italic'>{children}</em>,
    },
    // Disable lists and other block elements for inline rendering
    list: {
      bullet: ({ children }) => <>{children}</>,
      number: ({ children }) => <>{children}</>,
    },
    listItem: {
      bullet: ({ children }) => <>{children}</>,
      number: ({ children }) => <>{children}</>,
    },
  };

  return <PortableText components={components} value={value} />;
}

/**
 * Helper to check if portable text has content
 */
export function hasPortableTextContent(value: PortableTextBlock[] | string | undefined | null): boolean {
  if (!value) return false;

  if (typeof value === 'string') {
    return value.trim().length > 0;
  }

  if (Array.isArray(value) && value.length === 0) {
    return false;
  }

  if (isPortableText(value)) {
    const text = portableTextToPlainText(value);
    return text.trim().length > 0;
  }

  return false;
}

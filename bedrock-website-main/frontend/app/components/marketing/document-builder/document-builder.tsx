'use client';

import { useEffect, useState } from 'react';
import { PortableText, PortableTextComponents } from '@portabletext/react';
import Link from 'next/link';
import {
  DocumentBlockProps,
  TableOfContentsProps,
  TableOfContentsItem,
} from './types';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import {
  Text,
  TextColorTypes,
  TextSizeTypes,
  TextTagTypes,
} from '@/app/partials/text';
import { Button, ButtonColor, ButtonVariant } from '@/app/partials/button';
import { Container } from '@/app/partials/container';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { createSlug, formatDate } from '@/lib/utils';

function TableOfContents({
  containerId,
  className = '',
}: TableOfContentsProps) {
  const [items, setItems] = useState<TableOfContentsItem[]>([]);
  const [activeId, setActiveId] = useState<string>('');

  useEffect(() => {
    // Extract headings from the specific container
    const container = document.getElementById(containerId);
    if (!container) return;

    const headings = container.querySelectorAll('h1[id], h2[id]');
    const tocItems: TableOfContentsItem[] = [];

    headings.forEach((heading) => {
      const level = parseInt(heading.tagName.charAt(1));
      const text = heading.textContent || '';
      const id = heading.id;

      if (id && text) {
        tocItems.push({ id, text, level });
      }
    });

    setItems(tocItems);

    // Set up intersection observer for active section highlighting
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-80px 0px -80% 0px',
        threshold: 0.1,
      }
    );

    headings.forEach((heading) => observer.observe(heading));

    return () => observer.disconnect();
  }, [containerId]);

  const handleClick = (id: string) => {
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    }
  };

  if (items.length === 0) {
    return null;
  }

  return (
    <nav className={`sticky top-24 ${className}`}>
      <div className='border border-gray-200 p-6 text-center'>
        <Heading size={HeadingSizeTypes.H5} color={HeadingColorTypes.DARK} className='mb-4' animationPreset="text.slideUp">
          Table of Contents
        </Heading>
        <ul className='space-y-2'>
          {items.map((item) => (
            <li key={item.id}>
              <Button onClick={() => handleClick(item.id)}
                variant={ButtonVariant.SOLID}
                color={ButtonColor.LIGHT}
                className={`w-full`}
                animationPreset="button.lift"
              >
                {item.text}
              </Button>
            </li>
          ))}
        </ul>
      </div>
    </nav>
  );
}

const createPortableTextComponents = (
  containerId: string
): PortableTextComponents => ({
  marks: {
    link: ({ children, value }: any) => {
      const href = value.href || '';
      const blank = value.blank || false;

      return (
        <Link
          href={href}
          target={blank ? '_blank' : '_self'}
          rel={blank ? 'noopener noreferrer' : undefined}
          className='text-brand-primary hover:text-blue-800 underline'
        >
          {children}
        </Link>
      );
    },
    uppercase: ({ children }: any) => (
      <Text className='uppercase' animationPreset="text.fadeIn">{children}</Text>
    ),
  },
  block: {
    normal: ({ children, value, index }: any) => {
      // Check if this is an empty paragraph (just line breaks/spaces)
      const isEmpty =
        !children ||
        (Array.isArray(children) &&
          children.every(
            (child: any) => typeof child === 'string' && child.trim() === ''
          ));

      // If it's an empty paragraph, render as spacing
      if (isEmpty) {
        return <div className='h-6' />; // Creates visual space
      }

      return (
        <Text size={TextSizeTypes.BODY}
          color={TextColorTypes.DARK}
          className='mb-6 last:mb-0'
          animationPreset="text.fadeIn">
          {children}
        </Text>
      );
    },
    h1: ({ children }: any) => {
      const text = children?.toString() || '';
      const slug = createSlug(text);
      return (
        <Heading id={slug}
          size={HeadingSizeTypes.H1}
          as={HeadingTagTypes.H1}
          color={HeadingColorTypes.DARK}
          className='mb-6 mt-12 first:mt-0 scroll-mt-24'
          animationPreset="text.slideUp">
          {children}
        </Heading>
      );
    },
    h2: ({ children }: any) => {
      const text = children?.toString() || '';
      const slug = createSlug(text);
      return (
        <Heading id={slug}
          size={HeadingSizeTypes.H2}
          as={HeadingTagTypes.H2}
          color={HeadingColorTypes.DARK}
          className='mb-4 mt-10 scroll-mt-24'
          animationPreset="text.slideUp">
          {children}
        </Heading>
      );
    },
    h3: ({ children }: any) => {
      const text = children?.toString() || '';
      const slug = createSlug(text);
      return (
        <Heading id={slug}
          size={HeadingSizeTypes.H5}
          as={HeadingTagTypes.H3}
          color={HeadingColorTypes.DARK}
          className='mb-3 mt-8 scroll-mt-24'
          animationPreset="text.slideUp">
          {children}
        </Heading>
      );
    },
    h4: ({ children }: any) => (
      <Heading size={HeadingSizeTypes.H6}
        as={HeadingTagTypes.H4}
        color={HeadingColorTypes.DARK}
        className='mb-4 mt-6'
        animationPreset="text.slideUp">
        {children}
      </Heading>
    ),
    blockquote: ({ children }: any) => (
      <blockquote className='border-l-4 border-primary pl-4 italic my-6'>
        {children}
      </blockquote>
    ),
  },
  list: {
    bullet: ({ children }: any) => (
      <ul className='list-disc list-outside text-brand-tertiary'>{children}</ul>
    ),
    number: ({ children }: any) => (
      <ol className='list-decimal list-outside text-brand-tertiary'>
        {children}
      </ol>
    ),
  },
  listItem: {
    bullet: ({ children }: any) => (
      <li className='leading-normal'>{children}</li>
    ),
    number: ({ children }: any) => (
      <li className='leading-normal'>{children}</li>
    ),
  },
});

export function DocumentBlock({ block, index }: DocumentBlockProps) {
  const containerId = `document-${index}`;

  const portableTextComponents = createPortableTextComponents(containerId);

  return (
    <Section size={SectionSizeTypes.XLARGE} className='bg-neutral-0 mt-16'>
      <Container>
        {/* Content Layout */}
        <div
          className={
            block.showTableOfContents ? 'lg:grid lg:grid-cols-4 lg:gap-12' : ''
          }
        >
          {/* Table of Contents - Only show if enabled */}
          {block.showTableOfContents && (
            <div className='lg:col-span-1'>
              <TableOfContents containerId={containerId} />
            </div>
          )}

          {/* Main Content */}
          <div
            className={
              block.showTableOfContents ? 'lg:col-span-3 mt-8 lg:mt-0' : ''
            }
          >
            <div className=''>
              {/* Header */}
              <div className='mb-16'>
                <Heading size={HeadingSizeTypes.H1}
                  as={HeadingTagTypes.H1}
                  className='mb-8'
                  color={HeadingColorTypes.DARK}
                  animationPreset="text.slideUp">
                  {block.title}
                </Heading>

                {block.lastUpdated && (
                  <Text size={TextSizeTypes.LARGE_BODY}
                    as={TextTagTypes.P}
                    color={TextColorTypes.DARK_GRAY}
                    animationPreset="text.fadeIn">
                    Last Updated: {formatDate(block.lastUpdated)}
                  </Text>
                )}
              </div>

              <div id={containerId} className='prose prose-gray max-w-none'>
                <PortableText
                  value={block.content}
                  components={portableTextComponents}
                />
              </div>
            </div>
          </div>
        </div>
      </Container>
    </Section>
  );
}

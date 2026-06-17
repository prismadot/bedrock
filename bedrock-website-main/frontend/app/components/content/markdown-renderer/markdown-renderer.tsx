'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';
import remarkGfm from 'remark-gfm';
import {
  Heading,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { Image } from '@/app/partials/image';
// CSS will be loaded by rehype-highlight automatically

interface MarkdownRendererProps {
  content: string;
  fullWidth?: boolean;
}

const createHeadingId = (children: any): string => {
  const text = React.Children.toArray(children).join('');
  return text
    .toLowerCase()
    .replace(/\s+/g, '-')
    .replace(/[^\w-]/g, '');
};

const customComponents = {
  h1: ({ children, ...props }: any) => {
    const id = props.id || createHeadingId(children);
    return (
      <Heading
        as={HeadingTagTypes.H1}
        size={HeadingSizeTypes.H1}
        id={id}
        data-content-type='heading'
        data-content-level='1'
      >
        {children}
      </Heading>
    );
  },
  h2: ({ children, ...props }: any) => {
    const id = props.id || createHeadingId(children);
    return (
      <Heading
        as={HeadingTagTypes.H2}
        size={HeadingSizeTypes.H2}
        id={id}
        data-content-type='heading'
        data-content-level='2'
      >
        {children}
      </Heading>
    );
  },
  h3: ({ children, ...props }: any) => {
    const id = props.id || createHeadingId(children);
    return (
      <Heading
        as={HeadingTagTypes.H3}
        size={HeadingSizeTypes.H3}
        id={id}
        data-content-type='heading'
        data-content-level='3'
      >
        {children}
      </Heading>
    );
  },
  p: ({ children }: any) => (
    <Text
      size={TextSizeTypes.LARGE_BODY}
      as={TextTagTypes.P}
      data-content-type='content-paragraph'
    >
      {children}
    </Text>
  ),
  code: ({ inline, className, children, ...props }: any) => {
    if (inline) {
      return (
        <Text
          size={TextSizeTypes.LARGE_BODY}
          as={TextTagTypes.CODE}
          className="mb-4 text-primary before:content-[''] after:content-['']"
          data-content-type='inline-code'
        >
          {children}
        </Text>
      );
    }

    // For code blocks, we'll let rehype-highlight handle the styling
    return (
      <pre
        className='mb-8 mt-4 not-prose'
        data-content-type='code-block'
        {...props}
      >
        <code className={className}>{children}</code>
      </pre>
    );
  },
  img: ({ src, alt, ...props }: any) => (
    <div className='mb-8 not-prose' data-content-type='content-image'>
      <Image src={src} alt={alt} className='w-full' {...props} />
    </div>
  ),
  blockquote: ({ children }: any) => (
    <blockquote
      className='border-l-4 border-primary pl-4 mb-8'
      data-content-type='quote'
    >
      {children}
    </blockquote>
  ),
  table: ({ children }: any) => (
    <table
      className='table-auto border-collapse border mb-8 mt-4 w-full not-prose'
      data-content-type='table'
    >
      {children}
    </table>
  ),
  thead: ({ children }: any) => (
    <thead className='border'>{children}</thead>
  ),
  tbody: ({ children }: any) => <tbody>{children}</tbody>,
  tr: ({ children }: any) => (
    <tr className='border' data-content-type='table-row'>
      {children}
    </tr>
  ),
  td: ({ children }: any) => (
    <td className='border p-2' data-content-type='table-cell'>
      {children}
    </td>
  ),
  th: ({ children }: any) => (
    <th
      className='border p-2 font-bold'
      data-content-type='table-header'
    >
      {children}
    </th>
  ),
};

export const MarkdownRenderer: React.FC<MarkdownRendererProps> = ({
  content,
  fullWidth = false,
}) => {
  return (
    <div
      className={`prose lg:prose-lg flex flex-col ${fullWidth ? 'min-w-full' : ''}`}
    >
      <ReactMarkdown
        components={customComponents}
        rehypePlugins={[rehypeHighlight, rehypeRaw]}
        remarkPlugins={[remarkGfm]}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

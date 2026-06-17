import React from 'react';
import Link from 'next/link';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { BreadcrumbProps } from './types';

export const Breadcrumb = ({ items }: BreadcrumbProps) => {
  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav
      className={`flex items-center space-x-2 border-b border-b-neutral-100 mb-12 pb-2`}
      aria-label='Breadcrumb'
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const hasUrl = item.url && !isLast;

        return (
          <React.Fragment key={`${item.slug}-${index}`}>
            {hasUrl ? (
              <Link
                href={item.url!}
                className="inline-flex items-center hover:text-brand-primary transition-colors duration-200"
              >
                <Text
                  as={TextTagTypes.SPAN}
                  size={TextSizeTypes.CAPTION}
                >
                  {item.title}
                </Text>
              </Link>
            ) : (
              <Text
                as={TextTagTypes.SPAN}
                size={TextSizeTypes.CAPTION}
                aria-current={isLast ? 'page' : undefined}
              >
                {item.title}
              </Text>
            )}

            {/* Separator - don't show after last item */}
            {!isLast && (
              <Text
                as={TextTagTypes.SPAN}
                size={TextSizeTypes.CAPTION}
                aria-hidden='true'
              >
                /
              </Text>
            )}
          </React.Fragment>
        );
      })}
    </nav>
  );
};

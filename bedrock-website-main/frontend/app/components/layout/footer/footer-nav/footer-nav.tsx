import React from 'react';
import { ResolvedLink } from '@/app/components/shared/resolved-link';
import { Text } from '@/app/partials/text';

interface FooterNavProps {
  title: string;
  links: any[];
  isSubcategory?: boolean;
}

export default function FooterNav({ title, links, isSubcategory = false }: FooterNavProps) {
  if (!links || links.length === 0) return null;

  return (
    <div className="space-y-3">
      <Text className={isSubcategory ? 'font-bold' : ''} animationPreset="text.fadeIn">
        {title}
      </Text>
      <ul className="space-y-2">
        {links.map((link, index) => (
          <li key={index}>
            <ResolvedLink
              link={link}
              className="transition-colors duration-200"
            >
              {link.text || 'Link'}
            </ResolvedLink>
          </li>
        ))}
      </ul>
    </div>
  );
}
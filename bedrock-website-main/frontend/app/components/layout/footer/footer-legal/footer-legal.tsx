import React from 'react';
import { ResolvedLink } from '@/app/components/shared/resolved-link';

interface FooterLegalProps {
  legalLinks: any[];
}

export default function FooterLegal({ legalLinks }: FooterLegalProps) {
  if (!legalLinks || legalLinks.length === 0) return null;

  return (
    <div className="flex flex-wrap gap-x-6 gap-y-2">
      {legalLinks.map((link, index) => (
        <ResolvedLink
          key={index}
          link={link}
          className="text-3xs transition-colors duration-200"
        >
          {link.text || 'Legal Link'}
        </ResolvedLink>
      ))}
    </div>
  );
}
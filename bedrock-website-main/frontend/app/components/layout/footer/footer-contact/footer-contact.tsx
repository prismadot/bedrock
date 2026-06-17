import React from 'react';
import { PortableText } from "@/app/components/content/portable-text";
import { Heading, HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';

interface FooterContactProps {
  contact: {
    address?: any[];
    phone?: string;
    email?: string;
  };
}

export default function FooterContact({ contact }: FooterContactProps) {
  if (!contact || (!contact.address && !contact.phone && !contact.email)) {
    return null;
  }

  return (
    <div className="space-y-4">
      <Heading size={HeadingSizeTypes.H6} as={HeadingTagTypes.H3} className="" animationPreset="text.slideUp">
        Contact
      </Heading>
      <div className="space-y-2 text-sm">
        {contact.address && (
          <div>
            <PortableText value={contact.address} />
          </div>
        )}
        {contact.phone && (
          <div>
            <a
              href={`tel:${contact.phone}`}
              className="transition-colors duration-200"
            >
              {contact.phone}
            </a>
          </div>
        )}
        {contact.email && (
          <div>
            <a
              href={`mailto:${contact.email}`}
              className="transition-colors duration-200"
            >
              {contact.email}
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
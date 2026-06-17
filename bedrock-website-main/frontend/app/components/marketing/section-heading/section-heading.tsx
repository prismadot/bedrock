import React from 'react';
import { SectionHeadingBlockProps } from './types';
import { SectionHeading as SectionHeadingPartial, SectionHeadingAlign } from '@/app/partials/section-heading';
import { Container } from '@/app/partials/container';
import { Section } from '@/app/partials/section';

export function SectionHeading({ block }: SectionHeadingBlockProps) {
  return (
    <SectionHeadingComponent
      enabled={block.enabled}
      eyebrow={block.eyebrow}
      heading={block.heading}
      subheading={block.subheading}
      align={block.align}
    />
  );
}

export default function SectionHeadingComponent({
  enabled = true,
  eyebrow,
  heading,
  subheading,
  align = 'center',
}: {
  enabled?: boolean;
  eyebrow?: string;
  heading?: string;
  subheading?: string;
  align?: 'center' | 'left';
}) {
  // Don't render anything if disabled or no heading
  if (!enabled || !heading) {
    return null;
  }

  // Convert string alignment to enum
  const alignEnum = align === 'left' ? SectionHeadingAlign.LEFT : SectionHeadingAlign.CENTER;

  return (
    <Section>
      <Container>
        <SectionHeadingPartial
          enabled={enabled}
          eyebrow={eyebrow}
          heading={heading}
          subheading={subheading}
          align={alignEnum}
        />
      </Container>
    </Section>
  );
}
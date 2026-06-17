import React from 'react';
import { TextCalloutProps } from './types';
import {
  Heading,
  HeadingColorTypes,
  HeadingSizeTypes,
  HeadingTagTypes,
} from '@/app/partials/heading';
import { Container, ContainerSizeTypes } from '@/app/partials/container';
import { Section } from '@/app/partials/section';

export function TextCallout({ block }: TextCalloutProps) {
  return (
    <Section>
      <Container size={ContainerSizeTypes.XLARGE}>
        <Heading size={HeadingSizeTypes.H3}
          as={HeadingTagTypes.H3}
          color={HeadingColorTypes.PRIMARY}
          className='text-left max-w-11/12'
         animationPreset="text.slideUp">
          {block.text}
        </Heading>
      </Container>
    </Section>
  );
}

export default TextCallout;

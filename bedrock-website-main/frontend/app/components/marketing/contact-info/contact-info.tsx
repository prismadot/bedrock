import React from 'react';
import { Grid } from '@/app/partials/grid';
import { ContactInfoType } from './types';
import { Heading } from '@/app/partials/heading';
import { Text } from '@/app/partials/text';
import { Container } from '@/app/partials/container';
import { Section, SectionSizeTypes } from '@/app/partials/section';

type ContactInfoBlockProps = {
  block: ContactInfoType;
  index: number;
};

export function ContactInfo({ block }: ContactInfoBlockProps) {
  return (
    <ContactInfoComponent
      address={block.address}
      email={block.email}
      phone={block.phone}
    />
  );
}

export const ContactInfoComponent = ({
  address,
  email,
  phone,
}: ContactInfoType) => {
  return (
    <Section size={SectionSizeTypes.MEDIUM}>
      <Container>

        <Grid cols={{ mobile: 1 }} gap='lg'>
          {/* Address */}
          <div>
            <Heading className='mb-4' animationPreset="text.slideUp">
              Address:
            </Heading>
            <div className='space-y-1'>
              <Text>{address.street}</Text>
              <Text>{address.suite}</Text>
              <Text>
                {address.city}, {address.state} {address.zipCode}
              </Text>
            </div>
          </div>

          {/* Email */}
          <div>
            <Heading className='mb-4' animationPreset="text.slideUp">
              Email us:
            </Heading>
            <Text className='space-y-1' animationPreset="text.fadeIn">{email}</Text>
          </div>

          {/* Phone */}
          <div>
            <Heading className='mb-4' animationPreset="text.slideUp">
              Call us:
            </Heading>
            <Text className='space-y-1' animationPreset="text.fadeIn">
              Tel: {phone}
            </Text>
          </div>
        </Grid>
      </Container>
    </Section>
  );
};

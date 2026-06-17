import React from 'react';
import Image from 'next/image';
import { PeopleProps, PersonItem } from './types';
import { Grid } from '@/app/partials/grid';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
} from '@/app/partials/heading';
import { Text, TextSizeTypes } from '@/app/partials/text';

type PersonCardsBlockProps = {
  block: PeopleProps;
  index: number;
};

export function PersonCards({ block }: PersonCardsBlockProps) {
  return (
    <PeopleComponent
      people={block.people}
      heading={block.heading}
      description={block.description}
      columns={block.columns}
    />
  );
}

const IMAGE_HEIGHT_CLASSES: Record<number, string> = {
  2: 'h-[500px]',
  3: 'h-[500px]',
  4: 'h-[400px]',
  5: 'h-[300px]',
};

function PersonCard({ person, columns = 3 }: { person: PersonItem; columns?: number }) {
  const heightClass = IMAGE_HEIGHT_CLASSES[columns] ?? 'h-[500px]';
  return (
    <div className='card-gradient'>
      {person.picture?.asset?.url && (
        <div
          className={`bg-accent-mist bg-blend-multiply bg-cover bg-center bg-no-repeat w-full ${heightClass}`}
          style={{
            backgroundImage: `url(${person.picture.asset.url})`,
          }}
          role='img'
          aria-label={person.picture.alt || person.title}
        />
      )}

      <div className='p-10 text-left'>
        <Heading as={HeadingTagTypes.H5}
          size={HeadingSizeTypes.H5}
          className='mb-6'
         animationPreset="text.slideUp">
          {`${person.firstName} ${person.lastName}`}
        </Heading>
        <Text size={TextSizeTypes.MEDIUM_BODY} className='mb-4' animationPreset="text.fadeIn">
          {person.title}
        </Text>
        <Text>{person.description}</Text>
      </div>
    </div>
  );
}

export const PeopleComponent = ({
  heading,
  description,
  people,
  columns = 3,
}: PeopleProps) => {
  return (
    <Section>
      <Container>
        {heading && (
          <div className='text-center mb-12 lg:mb-16'>
            <Heading as={HeadingTagTypes.H2}
              size={HeadingSizeTypes.H1}
              className='text-3xl sm:text-4xl lg:text-5xl xl:text-6xl'
             animationPreset="text.slideUp">
              {heading}
            </Heading>
          </div>
        )}

        {description && (
          <div className='text-center mb-12 lg:mb-16'>
            <Text size={TextSizeTypes.XLARGE_BODY} className='' animationPreset="text.fadeIn">
              {description}
            </Text>
          </div>
        )}

        <Grid gap='md' cols={{ desktop: columns }}>
          {people.map((person, index) => (
            <PersonCard key={index} person={person} columns={columns} />
          ))}
        </Grid>
      </Container>
    </Section>
  );
};

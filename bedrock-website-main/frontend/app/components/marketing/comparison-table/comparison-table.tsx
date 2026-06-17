'use client';

import React from 'react';
import { m } from 'motion/react';
import { CheckIcon, XMarkIcon, MinusIcon } from '@heroicons/react/20/solid';
import { ComparisonTableProps, ComparisonRow, ComparisonValue } from './types';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { toPlainString } from '@/app/lib/portable-text-utils';
import {
  Heading,
  HeadingTagTypes,
  HeadingSizeTypes,
} from '@/app/partials/heading';
import { Text, TextColorTypes, TextSizeTypes } from '@/app/partials/text';
import {
  Button,
  ButtonSize,
  ButtonType,
} from '@/app/partials/button';
import {
  shouldRenderCTA,
  mapColorToButtonColor,
  mapVariantToButtonVariant,
  getLinkProps,
} from '@/app/lib/cta-utils';
import { SectionHeading } from '@/app/partials/section-heading';
import { PortableText } from "@/app/components/content/portable-text";
import { useStaggerAnimation, useEntranceAnimation } from '@/app/lib/animations';


type ComparisonTableBlockProps = {
  block: ComparisonTableProps;
  index: number;
};

export function ComparisonTable({ block }: ComparisonTableBlockProps) {
  return (
    <ComparisonTableComponent
      sectionHeading={block.sectionHeading}
      columns={block.columns}
      rows={block.rows}
      footnote={block.footnote}
      buttonHeading={block.buttonHeading}
      cta={block.cta}
    />
  );
}

const ValueIcon: React.FC<{ response: string }> = ({ response }) => {
  const iconClass = 'w-8 h-8';

  switch (response) {
    case 'yes':
      return <CheckIcon className={`${iconClass} text-accent-mist`} />;
    case 'no':
      return <XMarkIcon className={`${iconClass} text-neutral-400`} />;
    case 'partial':
      return <MinusIcon className={`${iconClass} text-yellow-500`} />;
    case 'na':
      return <MinusIcon className={`${iconClass} text-gray-400`} />;
    default:
      return <MinusIcon className={`${iconClass} text-gray-400`} />;
  }
};

const ValueLabel: React.FC<{ response: string }> = ({ response }) => {
  const labels = {
    yes: 'Yes',
    no: 'No',
    partial: 'Partial',
    na: 'N/A',
  };

  return (
    <span className="sr-only">
      {labels[response as keyof typeof labels] || response}
    </span>
  );
};

const CellContent: React.FC<{ value: ComparisonValue }> = ({ value }) => {
  if (value.type === 'text') {
    return (
      <Text size={TextSizeTypes.MEDIUM_BODY} color={TextColorTypes.GRAY} animationPreset="text.fadeIn">
        {value.text}
      </Text>
    );
  }

  // Response type
  return (
    <div className='flex justify-center items-center h-full'>
      <ValueIcon response={value.response || 'na'} />
      <ValueLabel response={value.response || 'na'} />
    </div>
  );
};

const MobileCellContent: React.FC<{ value: ComparisonValue }> = ({ value }) => {
  if (value.type === 'text') {
    return (
      <Text size={TextSizeTypes.MEDIUM_BODY} color={TextColorTypes.GRAY} animationPreset="text.fadeIn">
        {value.text}
      </Text>
    );
  }

  // Response type
  return (
    <div className='flex items-center'>
      <ValueIcon response={value.response || 'na'} />
      <ValueLabel response={value.response || 'na'} />
    </div>
  );
};

export const ComparisonTableComponent = ({
  sectionHeading,
  columns,
  rows,
  footnote,
  buttonHeading,
  cta,
  className = '',
}: ComparisonTableProps) => {
  const tableAnimation = useEntranceAnimation('text.fadeIn', { delay: 0.2 });
  const ctaAnimation = useEntranceAnimation('text.slideUp', { delay: 0.5 });

  const getCellValue = (row: ComparisonRow, columnIndex: number): ComparisonValue => {
    return row.values[columnIndex] || { type: 'response', response: 'na' };
  };

  return (
    <Section className={className}>
      <Container>
        {sectionHeading && sectionHeading.enabled && (
          <m.div
            className='mb-12'
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
          >
            <SectionHeading
              {...sectionHeading}
              animationPreset="text.slideUp"
            />
          </m.div>
        )}

        <div className='pb-16'>
          {/* Desktop Table */}
          <m.div
            ref={tableAnimation.ref}
            {...tableAnimation.bind}
            className='hidden md:block overflow-x-auto'
          >
            <table className='w-full border-collapse border-b border-gray-300 table-fixed'>
              {sectionHeading?.heading && (
                <caption className="sr-only">
                  {toPlainString(sectionHeading.heading)}
                </caption>
              )}
              <m.thead
                className='text-left'
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: 0.3 }}
              >
                <tr>
                  <th className='border-b border-gray-300 py-6 px-4 w-1/4'></th>
                  {columns.map((column, index) => (
                    <m.th
                      key={index}
                      className="border-b border-gray-300 py-6 px-4 text-center"
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, delay: 0.4 + (index * 0.1) }}
                    >
                      <Text size={TextSizeTypes.XLARGE_BODY} className={`font-medium ${index === 0 ? 'text-accent-mist' : ''}`} animationPreset="text.fadeIn">
                        {column}
                      </Text>
                    </m.th>
                  ))}
                </tr>
              </m.thead>
              <tbody className='align-middle'>
                {rows.map((row, rowIndex) => (
                  <m.tr
                    key={rowIndex}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{
                      duration: 0.3,
                      delay: rowIndex * 0.05,
                      ease: [0.25, 0.46, 0.45, 0.94]
                    }}
                    whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.02)" }}
                  >
                    <td className='border-b border-gray-300 py-6 px-4'>
                      <Text size={TextSizeTypes.MEDIUM_BODY} animationPreset="text.fadeIn">
                        {row.label}
                      </Text>
                    </td>
                    {columns.map((_, columnIndex) => (
                      <m.td
                        key={columnIndex}
                        className='border-b border-gray-300 py-6 px-4 text-center align-middle'
                        whileHover={{ scale: 1.05 }}
                        transition={{ duration: 0.2 }}
                      >
                        <CellContent value={getCellValue(row, columnIndex)} />
                      </m.td>
                    ))}
                  </m.tr>
                ))}
              </tbody>
            </table>
          </m.div>

          {/* Mobile Card Layout */}
          <div className='block md:hidden space-y-6'>
            {rows.map((row, rowIndex) => (
              <m.div
                key={rowIndex}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.3,
                  delay: rowIndex * 0.1,
                  ease: [0.25, 0.46, 0.45, 0.94]
                }}
                className='border border-gray-300 overflow-hidden'
                whileHover={{ scale: 1.01, transition: { duration: 0.2 } }}
              >
                {/* Card Header */}
                <div className='bg-gray-50 border-b border-gray-300 py-4 px-4'>
                  <Text size={TextSizeTypes.MEDIUM_BODY} color={TextColorTypes.DARK} className='font-medium' animationPreset="text.fadeIn">
                    {row.label}
                  </Text>
                </div>

                {/* Card Content */}
                <div className='divide-y divide-gray-200'>
                  {columns.map((column, columnIndex) => (
                    <m.div
                      key={columnIndex}
                      className='grid grid-cols-2 gap-4 py-4 px-4 items-center'
                      whileHover={{ backgroundColor: "rgba(0, 0, 0, 0.02)" }}
                      transition={{ duration: 0.2 }}
                    >
                      <div>
                        <Text size={TextSizeTypes.MEDIUM_BODY} className='font-medium' animationPreset="text.fadeIn">
                          {column}
                        </Text>
                      </div>
                      <div>
                        <MobileCellContent value={getCellValue(row, columnIndex)} />
                      </div>
                    </m.div>
                  ))}
                </div>
              </m.div>
            ))}
          </div>

          {/* Footnote */}
          {footnote && (
            <m.div
              className='mt-8'
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, delay: 0.6 }}
            >
              <div className='prose prose-sm max-w-2xl'>
                <PortableText value={footnote} theme="dark" />
              </div>
            </m.div>
          )}
        </div>

        {shouldRenderCTA(cta) && (
          <m.div
            ref={ctaAnimation.ref}
            {...ctaAnimation.bind}
            className='section-cta'
          >
            {buttonHeading && (
              <Heading
                as={HeadingTagTypes.H3}
                size={HeadingSizeTypes.H2}
                className='mb-6'
                animationPreset="text.slideUp"
              >
                {buttonHeading}
              </Heading>
            )}

            <Button
              as={ButtonType.LINK}
              size={ButtonSize.LG}
              color={mapColorToButtonColor(cta.color)}
              variant={mapVariantToButtonVariant(cta.variant)}
              animationPreset="button.lift"
              {...getLinkProps(cta.link)}
            >
              {cta.text}
            </Button>
          </m.div>
        )}
      </Container>
    </Section>
  );
};
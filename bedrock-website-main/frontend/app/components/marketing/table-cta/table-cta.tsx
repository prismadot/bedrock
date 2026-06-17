import React from 'react';
import { TableCtaProps, TableRow } from './types';
import { Section } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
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
import { LabelColorTypes } from '@/app/partials/label';

type TableCtaBlockProps = {
  block: TableCtaProps;
  index: number;
};

export function TableCta({ block }: TableCtaBlockProps) {
  return (
    <TableCtaComponent
      heading={block.heading}
      labelText={block.labelText}
      columns={block.columns}
      rows={block.rows}
      buttonHeading={block.buttonHeading}
      cta={block.cta}
    />
  );
}

export const TableCtaComponent = ({
  heading = '',
  labelText,
  columns,
  rows,
  buttonHeading,
  cta,
}: TableCtaProps) => {
  const getCellContent = (row: TableRow, columnIndex: number) => {
    const columnKey = `column${columnIndex + 1}` as keyof TableRow;
    return (row[columnKey] as string) || '';
  };

  return (
    <Section>
      <Container>
        <SectionHeading
          eyebrowColor={LabelColorTypes.SECONDARY}
          eyebrow={labelText}
          heading={heading}
          className={'space-y-10 mb-0'}
        />

        <div className='pt-10 pb-16'>
          {/* Desktop Table */}
          <div className='hidden md:block overflow-x-auto'>
            <table className='w-full border-collapse border-b border-gray-300 table-fixed'>
              <thead className='text-left'>
                <tr>
                  <th className='border-b border-gray-300 py-6 px-4 w-1/4'></th>
                  {columns.map((column) => (
                    <th
                      key={column.id}
                      className='border-b border-gray-300 py-6 px-4'
                    >
                      <Text size={TextSizeTypes.MEDIUM_BODY} animationPreset="text.fadeIn">{column.title}</Text>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className='align-text-top whitespace-pre-line'>
                {rows.map((row, rowIndex) => (
                  <tr key={rowIndex}>
                    <td className='border-b border-gray-300 py-6 px-4'>
                      <Text size={TextSizeTypes.MEDIUM_BODY} animationPreset="text.fadeIn">{row.label}</Text>
                    </td>
                    {columns.map((column, columnIndex) => (
                      <td
                        key={column.id}
                        className='border-b border-gray-300 py-6 px-4'
                      >
                        <Text size={TextSizeTypes.MEDIUM_BODY}
                          color={TextColorTypes.GRAY}
                          animationPreset="text.fadeIn">
                          {getCellContent(row, columnIndex)}
                        </Text>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Card Layout */}
          <div className='block md:hidden space-y-6'>
            {rows.map((row, rowIndex) => (
              <div key={rowIndex} className='border border-gray-300 overflow-hidden'>
                {/* Card Header */}
                <div className='bg-gray-50 border-b border-gray-300 py-4 px-4'>
                  <Text size={TextSizeTypes.MEDIUM_BODY} color={TextColorTypes.DARK} className='font-medium' animationPreset="text.fadeIn">
                    {row.label}
                  </Text>
                </div>

                {/* Card Content */}
                <div className='divide-y divide-gray-200'>
                  {columns.map((column, columnIndex) => (
                    <div key={column.id} className='grid grid-cols-2 gap-4 py-4 px-4'>
                      <div>
                        <Text size={TextSizeTypes.MEDIUM_BODY} className='font-medium' animationPreset="text.fadeIn">
                          {column.title}
                        </Text>
                      </div>
                      <div>
                        <Text size={TextSizeTypes.MEDIUM_BODY}
                          color={TextColorTypes.GRAY}
                          animationPreset="text.fadeIn">
                          {getCellContent(row, columnIndex)}
                        </Text>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {shouldRenderCTA(cta) && (
          <div className='section-cta'>
            <Heading as={HeadingTagTypes.H3}
              size={HeadingSizeTypes.H2}
              className='mb-6'
              animationPreset="text.slideUp">
              {buttonHeading}
            </Heading>

            <Button as={ButtonType.LINK}
              size={ButtonSize.LG}
              color={mapColorToButtonColor(cta.color)}
              variant={mapVariantToButtonVariant(cta.variant)}
              {...getLinkProps(cta.link)}
              animationPreset="button.lift">
              {cta.text}
            </Button>
          </div>
        )}
      </Container>
    </Section>
  );
};

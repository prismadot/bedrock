import React from 'react';
import { BlocksList } from './blocks-list';
import { dataAttr } from '@/sanity/lib/utils';

type BlockType = {
  _type: string;
  _key: string;
};

type BlockProps = {
  index: number;
  block: BlockType;
  pageId: string;
  pageType: string;
};

/**
 * Used by the <PageBuilder>, this component renders the component that matches the block type.
 */
export default function BlockRenderer({
  block,
  index,
  pageId,
  pageType,
}: BlockProps) {

  // Get the component from the blocks list
  const DynamicComponent = BlocksList[block._type];

  // Block component exists
  if (DynamicComponent) {
    return (
      <div
        key={block._key}
        data-sanity={dataAttr({
          id: pageId,
          type: pageType,
          path: `pageBuilder[_key=="${block._key}"]`,
        }).toString()}
      >
        <DynamicComponent key={block._key} block={block} index={index} />
      </div>
    );
  }

  // Block component doesn't exist yet
  return (
    <div
      key={block._key}
      className='w-full text-center p-20 rounded'
    >
      A &ldquo;{block._type}&rdquo; block hasn&apos;t been created
    </div>
  );
}

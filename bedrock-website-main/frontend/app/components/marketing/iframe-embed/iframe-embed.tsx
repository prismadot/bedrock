import React from 'react';
import { Container } from '@/app/partials/container';

interface IframeEmbedBlock {
  _type: 'iframeEmbed';
  _key: string;
  src?: string;
  width?: string;
  height?: string;
}

interface IframeEmbedProps {
  block: IframeEmbedBlock;
  index: number;
}

export function IframeEmbed({ block }: IframeEmbedProps) {
  if (!block.src) {
    return null;
  }

  return (
    <Container>
      <div className="w-full overflow-hidden rounded-lg border border-gray-200 bg-gray-50">
        <iframe
          title="Embedded content"
          src={block.src}
          width={block.width ?? '100%'}
          height={block.height ?? '400px'}
          className="block w-full border-0"
        />
      </div>
    </Container>
  );
}

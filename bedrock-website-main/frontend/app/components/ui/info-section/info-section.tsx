import { type PortableTextBlock } from "next-sanity";

import { PortableText } from "@/app/components/content/portable-text";
import { InfoSection } from "@/sanity.types";
import {
  Heading,
} from '@/app/partials/heading';
import { Text } from "@/app/partials/text";
import { renderPortableTextInline } from "@/app/lib/portable-text-utils";

type InfoProps = {
  block: InfoSection;
  index: number;
};

export default function CTA({ block }: InfoProps) {
  return (
    <div className="container my-12">
      <div className="max-w-3xl">
        <Heading className="text-2xl md:text-3xl lg:text-4xl font-bold" animationPreset="text.slideUp">
          {block?.heading}
        </Heading>
        {block?.subheading && (
          <Text className="block mt-4 mb-8 uppercase" animationPreset="text.fadeIn">
            {renderPortableTextInline(block.subheading as PortableTextBlock[])}
          </Text>
        )}
        <div className="mt-4">
          {block?.content?.length && (
            <PortableText
              className=""
              value={block.content as PortableTextBlock[]}
            />
          )}
        </div>
      </div>
    </div>
  );
}

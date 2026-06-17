import React, { Suspense } from "react";

import { ResolvedLink } from "@/app/components/shared/resolved-link";
import { CallToAction } from "@/sanity.types";
import { Heading } from "@/app/partials/heading/heading";
import { Text } from "@/app/partials/text/text";
import { HeadingSizeTypes } from "@/app/partials/heading";
import { TextSizeTypes } from "@/app/partials/text/types";

type CtaProps = {
  block: CallToAction;
  index: number;
};

export const Cta: React.FC<CtaProps> = ({ block }: CtaProps) => {
  return (
    <div className="container my-12">
      <div className="border border-gray-100 rounded-2xl max-w-3xl">
        <div className="px-12 py-12 flex flex-col gap-6">
          <div className="max-w-xl flex flex-col gap-3">
            <Heading size={HeadingSizeTypes.H2}>
              {block.heading}
            </Heading>
            <Text size={TextSizeTypes.LARGE_BODY}>{block.text}</Text>
          </div>

          <Suspense fallback={null}>
            <div className="flex items-center gap-x-6 lg:mt-0 lg:flex-shrink-0">
              <ResolvedLink
                link={block.link as any}
                className="rounded-full flex gap-2 mr-6 items-center bg-black hover:bg-blue focus:bg-blue py-3 px-6 text-white transition-colors duration-200"
              >
                {block.buttonText}
              </ResolvedLink>
            </div>
          </Suspense>
        </div>
      </div>
    </div>
  );
}
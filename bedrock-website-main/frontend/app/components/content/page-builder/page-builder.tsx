"use client";
import { SanityDocument } from "next-sanity";
import { useOptimistic } from "next-sanity/hooks";

import { GetPageQueryResult } from "@/sanity.types";
import { dataAttr } from "@/sanity/lib/utils";
import { studioUrl } from "@/sanity/lib/api";
import { BlockRenderer } from "@/app/components/content/block-renderer";
import { Container } from "@/app/partials/container";
import { Heading, HeadingTagTypes, HeadingSizeTypes } from "@/app/partials/heading";
import { Text, TextSizeTypes } from "@/app/partials/text";
import { Button, ButtonColor, ButtonType } from "@/app/partials/button";

type PageBuilderPageProps = {
  page: GetPageQueryResult;
};

type PageBuilderSection = {
  _key: string;
  _type: string;
};

type PageData = {
  _id: string;
  _type: string;
  pageBuilder?: PageBuilderSection[];
};

/**
 * The PageBuilder component is used to render the blocks from the `pageBuilder` field in the Page type in your Sanity Studio.
 */

function renderSections(
  pageBuilderSections: PageBuilderSection[],
  page: GetPageQueryResult,
) {
  if (!page) {
    return null;
  }
  return (
    <div
      data-sanity={dataAttr({
        id: page._id,
        type: page._type,
        path: `pageBuilder`,
      }).toString()}
    >
      {pageBuilderSections?.map((block: any, index: number) => (
        <BlockRenderer
          key={block._key}
          index={index}
          block={block}
          pageId={page._id}
          pageType={page._type}
        />
      )) || []}
    </div>
  );
}

function renderEmptyState(page: GetPageQueryResult) {
  if (!page) {
    return null;
  }
  return (
    <Container>
      <Heading
        as={HeadingTagTypes.H1}
        size={HeadingSizeTypes.H1}
        className=""
      >
        This page has no content!
      </Heading>
      <Text size={TextSizeTypes.BODY} className="mt-2">
        Open the page in Sanity Studio to add content.
      </Text>
      <div className="mt-10 flex">
        <Button as={ButtonType.LINK}
          color={ButtonColor.PRIMARY}
          href={`${studioUrl}/structure/intent/edit/template=page;type=page;path=pageBuilder;id=${page._id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="mr-6"
          animationPreset="button.lift">
          Add content to this page
        </Button>
      </div>
    </Container>
  );
}

export default function PageBuilder({ page }: PageBuilderPageProps) {
  const pageBuilderSections = useOptimistic<
    PageBuilderSection[] | undefined,
    SanityDocument<PageData>
  >(page?.pageBuilder || [], (currentSections, action) => {
    // The action contains updated document data from Sanity
    // when someone makes an edit in the Studio

    // If the edit was to a different document, ignore it
    if (action.id !== page?._id) {
      return currentSections;
    }

    // If there are sections in the updated document, use them
    if (action.document.pageBuilder) {
      // Reconcile References. https://www.sanity.io/docs/enabling-drag-and-drop#ffe728eea8c1
      return action.document.pageBuilder?.map(
        (section) =>
          currentSections?.find((s) => s._key === section?._key) || section,
      ) || [];
    }

    // Otherwise keep the current sections
    return currentSections;
  });

  if (!page) {
    return renderEmptyState(page);
  }

  return pageBuilderSections && pageBuilderSections.length > 0
    ? renderSections(pageBuilderSections, page)
    : renderEmptyState(page);
}
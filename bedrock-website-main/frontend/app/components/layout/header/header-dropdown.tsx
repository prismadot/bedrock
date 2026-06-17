"use client";

import Link from "next/link";
import { Text } from "@/app/partials/text";
import { linkResolver } from "@/sanity/lib/utils";
import { LinkType } from "@/app/types/navigation";
import { getExternalLinkAttributes } from "@/app/utils/url-builder";

interface LinkData {
  text: string;
  linkType: LinkType | string;
  href?: string;
  openInNewTab?: boolean;
  page?: string;
  resource?: string;
  solution?: string;
  solutionCategory?: string;
  parameters?: string;
}

interface DropdownSection {
  title?: string;
  hasTitleLink?: boolean;
  titleLink?: LinkData;
  links: LinkData[];
}

interface HeaderDropdownProps {
  sections: DropdownSection[];
  columns: number;
  onClose: () => void;
}

export function HeaderDropdown({ sections, columns, onClose }: HeaderDropdownProps) {
  const getItemUrl = (link: LinkData) => {
    // Use the centralized linkResolver to handle all link types including parameters
    return linkResolver(link as any) || '/';
  };

  const getLinkProps = (link: LinkData) => {
    const url = getItemUrl(link);

    return {
      href: url,
      ...getExternalLinkAttributes(url, link.openInNewTab)
    };
  };

  // Calculate grid classes based on number of columns
  const getGridClass = () => {
    switch (columns) {
      case 1:
        return 'grid-cols-1';
      case 2:
        return 'grid-cols-2';
      case 3:
        return 'grid-cols-3';
      case 4:
        return 'grid-cols-4';
      default:
        return 'grid-cols-1';
    }
  };

  // Calculate width based on number of columns
  const getWidthClass = () => {
    switch (columns) {
      case 1:
        return 'w-64';
      case 2:
        return 'w-96';
      case 3:
        return 'w-[44rem]';
      case 4:
        return 'w-[56rem]';
      default:
        return 'w-64';
    }
  };

  // Calculate position based on number of columns
  const getPositionClass = () => {
    return columns >= 3
      ? 'left-1/2 -translate-x-1/2'
      : 'left-0';
  };

  return (
    <div className={`absolute ${getPositionClass()} top-full mt-2 z-50`}>
      <div className={`${getWidthClass()} bg-gradient-to-b from-accent-blue to-brand-tertiary shadow-lg p-6`}>
        <div className={`grid ${getGridClass()} gap-6`}>
          {sections.map((section, sectionIndex) => (
            <div key={sectionIndex} className="space-y-3">
              {section.title && (
                section.hasTitleLink && section.titleLink ? (
                  <Link
                    {...getLinkProps(section.titleLink)}
                    onClick={onClose}
                    className="block border-b border-gray-100 pb-2 transition-colors duration-200"
                  >
                    <Text>{section.title}</Text>
                  </Link>
                ) : (
                  <Text className="border-b border-gray-100 pb-2" animationPreset="text.fadeIn">
                    {section.title}
                  </Text>
                )
              )}
              <ul className={section.title ? 'space-y-2' : 'space-y-2 -mt-3'}>
                {section.links.map((link, linkIndex) => (
                  <li key={linkIndex}>
                    <Link
                      {...getLinkProps(link)}
                      onClick={onClose}
                      className="block transition-colors duration-200"
                    >
                      {link.text}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
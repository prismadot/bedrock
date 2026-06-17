"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { Heading, HeadingSizeTypes, HeadingTagTypes } from "@/app/partials/heading";
import { Text, TextTagTypes } from "@/app/partials/text";
import { linkResolver } from "@/sanity/lib/utils";
import { LinkType } from "@/app/types/navigation";
import { getExternalLinkAttributes } from "@/app/utils/url-builder";
import { HeaderCTA } from "./header-cta";
import { QueryLink } from "@/app/components/marketing/callout-section/types";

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

interface NavigationItem {
  title: string;
  hasTitleLink?: boolean;
  titleLink?: LinkData;
  hasDropdown: boolean;
  link?: LinkData;
  columns?: number;
  dropdownSections?: DropdownSection[];
}

interface HeaderCTA {
  buttonText: string;
  buttonLink: QueryLink | null;
  color: 'primary' | 'accent' | 'light';
  variant: 'solid' | 'outline' | 'transparent';
  priority: number;
}

interface HeaderMobileNavProps {
  navigation: NavigationItem[];
  ctaButtons?: HeaderCTA[];
  onClose: () => void;
}

export function HeaderMobileNav({ navigation, ctaButtons, onClose }: HeaderMobileNavProps) {
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const pathname = usePathname();

  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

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

  return (
    <div className="fixed left-0 right-0 w-full top-16 bg-brand-tertiary shadow-lg z-50 lg:hidden h-[calc(100vh-4rem)]">
      <div className="py-4 overflow-y-auto h-full">
        <ul className="space-y-1">
          {navigation.map((item, index) => (
            <li key={index}>
              {item.hasDropdown && item.dropdownSections ? (
                <div>
                  {/* Main menu item with toggle */}
                  {item.hasTitleLink && item.titleLink ? (
                    <div className="flex items-center">
                      <Link
                        {...getLinkProps(item.titleLink)}
                        onClick={onClose}
                        className="flex-1 px-4 py-3 transition-colors duration-200"
                      >
                        <Text as={TextTagTypes.SPAN} animationPreset="text.fadeIn">{item.title}</Text>
                      </Link>
                      <button
                        onClick={() => toggleExpanded(index)}
                        className="px-4 py-3 transition-colors duration-200"
                      >
                        <ChevronDownIcon className={`h-4 w-4 transition-transform duration-200 ${expandedItems.has(index) ? 'rotate-180' : ''
                          }`} />
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => toggleExpanded(index)}
                      className="flex items-center justify-between w-full px-4 py-3 text-left transition-colors duration-200"
                    >
                      <Text as={TextTagTypes.SPAN} animationPreset="text.fadeIn">{item.title}</Text>
                      <ChevronDownIcon className={`h-4 w-4 transition-transform duration-200 ${expandedItems.has(index) ? 'rotate-180' : ''
                        }`} />
                    </button>
                  )}

                  {/* Dropdown content */}
                  {expandedItems.has(index) && (
                    <div className="border-t border-gray-100">
                      {item.dropdownSections.map((section, sectionIndex) => (
                        <div key={sectionIndex} className="px-4 py-3">
                          {section.title && (
                            section.hasTitleLink && section.titleLink ? (
                              <Link
                                {...getLinkProps(section.titleLink)}
                                onClick={onClose}
                                className="block mb-2 transition-colors duration-200"
                              >
                                <Heading size={HeadingSizeTypes.H6} as={HeadingTagTypes.H3} animationPreset="text.slideUp">
                                  {section.title}
                                </Heading>
                              </Link>
                            ) : (
                              <Heading size={HeadingSizeTypes.H6} as={HeadingTagTypes.H3} className="mb-2" animationPreset="text.slideUp">
                                {section.title}
                              </Heading>
                            )
                          )}
                          <ul className={section.title ? 'space-y-1' : 'space-y-1 -mt-1'}>
                            {section.links.map((link, linkIndex) => (
                              <li key={linkIndex}>
                                <Link
                                  {...getLinkProps(link)}
                                  onClick={onClose}
                                  className="block px-2 py-2 rounded transition-colors duration-200"
                                >
                                  {link.text}
                                </Link>
                              </li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : item.link ? (
                <Link
                  {...getLinkProps(item.link)}
                  onClick={onClose}
                  className="block px-4 py-3 transition-colors duration-200"
                >
                  {item.title}
                </Link>
              ) : (
                <Text as={TextTagTypes.SPAN} className="block px-4 py-3" animationPreset="text.fadeIn">
                  {item.title}
                </Text>
              )}
            </li>
          ))}
        </ul>

        {/* CTAs at bottom of mobile dropdown */}
        {ctaButtons && ctaButtons.length > 0 && (
          <div className="border-t border-white/20 mt-4 pt-4 px-4">
            <div className="flex flex-col space-y-3">
              {ctaButtons
                .sort((a, b) => a.priority - b.priority)
                .map((cta, index) => (
                  <HeaderCTA
                    key={index}
                    enabled={true}
                    buttonText={cta.buttonText}
                    buttonLink={cta.buttonLink}
                    className="w-full"
                    color={cta.color}
                    variant={cta.variant}
                  />
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
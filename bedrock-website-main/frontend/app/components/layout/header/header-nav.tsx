"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDownIcon } from "@heroicons/react/24/outline";
import { HeaderDropdown } from "./header-dropdown";
import { HeaderMobileNav } from "./header-mobile-nav";
import { Text, TextTagTypes } from "@/app/partials/text";
import { linkResolver } from "@/sanity/lib/utils";
import { LinkType } from "@/app/types/navigation";
import { getExternalLinkAttributes } from "@/app/utils/url-builder";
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

interface HeaderNavProps {
  navigation: NavigationItem[];
  ctaButtons?: HeaderCTA[];
  className?: string;
}

export function HeaderNav({ navigation, ctaButtons, className = "" }: HeaderNavProps) {
  const [activeDropdown, setActiveDropdown] = useState<number | null>(null);
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const navRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const pathname = usePathname();

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (navRef.current && !navRef.current.contains(event.target as Node)) {
        setActiveDropdown(null);
      }
    }

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleMouseEnter = (index: number) => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    setActiveDropdown(index);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 150); // Small delay to prevent flicker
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

  // Check if a navigation item is active
  const isItemActive = (item: NavigationItem): boolean => {
    // Check if the main link matches
    if (item.link) {
      const url = getItemUrl(item.link);
      if (url === pathname) return true;
    }

    // Check if titleLink matches (for dropdown items)
    if (item.hasTitleLink && item.titleLink) {
      const url = getItemUrl(item.titleLink);
      if (url === pathname) return true;
    }

    // Check if any dropdown section links match
    if (item.hasDropdown && item.dropdownSections) {
      for (const section of item.dropdownSections) {
        // Check section title link
        if (section.hasTitleLink && section.titleLink) {
          const url = getItemUrl(section.titleLink);
          if (url === pathname) return true;
        }

        // Check all links in the section
        for (const link of section.links) {
          const url = getItemUrl(link);
          if (url === pathname) return true;
        }
      }
    }

    return false;
  };

  return (
    <div ref={navRef} className={`relative ${className}`}>
      {/* Desktop Navigation */}
      <nav className="hidden lg:block header-nav">
        <ul className="flex items-center space-x-8">
          {navigation.map((item, index) => {
            const isActive = isItemActive(item);
            return (
              <li key={index} className="relative min-w-fit">
                {item.hasDropdown && item.dropdownSections ? (
                  <div
                    className="relative"
                    onMouseEnter={() => handleMouseEnter(index)}
                    onMouseLeave={handleMouseLeave}
                  >
                    {item.hasTitleLink && item.titleLink ? (
                      <Link
                        {...getLinkProps(item.titleLink)}
                        className={`relative flex items-center transition-all duration-200 group pb-1 border-b-2 ${isActive
                          ? 'border-brand-primary'
                          : 'border-transparent hover:border-brand-primary'
                          }`}
                      >
                        {item.title}
                        <ChevronDownIcon className={`ml-1 h-4 w-4 transition-transform duration-200 ${activeDropdown === index ? 'rotate-180' : ''
                          }`} />
                      </Link>
                    ) : (
                      <button className={`relative flex items-center transition-all duration-200 group pb-1 border-b-2 ${isActive
                        ? 'border-brand-primary'
                        : 'border-transparent hover:border-brand-primary'
                        }`}>
                        {item.title}
                        <ChevronDownIcon className={`ml-1 h-4 w-4 transition-transform duration-200 ${activeDropdown === index ? 'rotate-180' : ''
                          }`} />
                      </button>
                    )}

                    {activeDropdown === index && (
                      <HeaderDropdown
                        sections={item.dropdownSections}
                        columns={item.columns || 1}
                        onClose={() => setActiveDropdown(null)}
                      />
                    )}
                  </div>
                ) : item.link ? (
                  <Link
                    {...getLinkProps(item.link)}
                    className={`relative flex items-center transition-all duration-200 pb-1 border-b-2 ${isActive
                      ? 'border-brand-primary'
                      : 'border-transparent hover:border-brand-primary'
                      }`}
                  >
                    {item.title}
                  </Link>
                ) : (
                  <Text as={TextTagTypes.SPAN} className={`relative flex items-center pb-1 border-b-2 ${isActive
                    ? 'border-brand-primary'
                    : 'border-transparent'
                    }`} animationPreset="text.fadeIn">
                    {item.title}
                  </Text>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Mobile Navigation Toggle */}
      <div className="flex justify-end lg:hidden">
        <button
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="flex items-center justify-center w-10 h-10 transition-colors duration-200"
          aria-label="Toggle mobile menu"
        >
          <div className="space-y-1.5">
            <div className={`w-6 h-0.5 bg-current transform transition-transform duration-300 ${isMobileOpen ? 'rotate-45 translate-y-2' : ''
              }`} />
            <div className={`w-6 h-0.5 bg-current transition-opacity duration-300 ${isMobileOpen ? 'opacity-0' : ''
              }`} />
            <div className={`w-6 h-0.5 bg-current transform transition-transform duration-300 ${isMobileOpen ? '-rotate-45 -translate-y-2' : ''
              }`} />
          </div>
        </button>

        {/* Mobile Navigation Menu */}
        {isMobileOpen && (
          <HeaderMobileNav
            navigation={navigation}
            ctaButtons={ctaButtons}
            onClose={() => setIsMobileOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
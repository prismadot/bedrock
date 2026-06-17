import {
  ButtonColor,
  ButtonVariant,
} from "@/app/partials/button/types";
import { Link } from "@/sanity.types";
import { linkResolver } from "@/sanity/lib/utils";
import { ExtendedLink } from "@/app/types/link";
import { QueryLink } from "@/app/components/marketing/callout-section/types";

// Re-export Link type for convenience
export type { Link };

// Interface for CTA data from Sanity
export interface CTAData {
  enabled: boolean;
  text: string;
  link: Link;
  color: "primary" | "accent" | "light";
  variant: "solid" | "outline" | "transparent";
}

/**
 * Maps CTA color values from Sanity to Button component color enums
 */
export function mapColorToButtonColor(color: string): ButtonColor {
  switch (color) {
    case "accent":
      return ButtonColor.ACCENT;
    case "light":
      return ButtonColor.LIGHT;
    case "primary":
    default:
      return ButtonColor.PRIMARY;
  }
}

/**
 * Maps CTA variant values from Sanity to Button component variant enums
 */
export function mapVariantToButtonVariant(variant: string): ButtonVariant {
  switch (variant) {
    case "outline":
      return ButtonVariant.OUTLINE;
    case "transparent":
      return ButtonVariant.TRANSPARENT;
    case "solid":
    default:
      return ButtonVariant.SOLID;
  }
}

/**
 * Gets link properties for Next.js Link component using the existing linkResolver
 * Handles external links with proper target and rel attributes
 */
export function getLinkProps(link: Link | ExtendedLink | QueryLink) {
  const url = linkResolver(link);
  const isExternal = link?.linkType === "href" && link.href?.startsWith("http");

  // Fallback to home if linkResolver returns null
  const href = url || "/";

  return {
    href,
    ...(isExternal &&
      link.openInNewTab && {
        target: "_blank",
        rel: "noopener noreferrer",
      }),
  };
}

/**
 * Type guard to check if a CTA should be rendered
 * Uses the existing linkResolver for robust link validation
 */
export function shouldRenderCTA(cta?: CTAData | null): cta is CTAData {
  if (!cta?.enabled || !cta?.text || !cta?.link) {
    return false;
  }

  // Use the existing linkResolver for validation
  // If it returns null, the link is invalid
  const resolvedUrl = linkResolver(cta.link);

  if (!resolvedUrl) {
    return false;
  }

  return true;
}

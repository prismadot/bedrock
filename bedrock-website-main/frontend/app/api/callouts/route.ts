import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";

// Link projection for the standard link type
const linkProjection = `{
  text,
  linkType,
  href,
  page->{
    _id,
    "slug": slug.current,
    title
  },
  resource->{
    _id,
    _type,
    "slug": slug.current,
    title
  },
  solution->{
    _id,
    "slug": slug.current,
    title,
    "categorySlug": category->slug.current
  },
  solutionCategory->{
    _id,
    "slug": slug.current,
    title
  },
  email,
  parameters,
  openInNewTab
}`;

interface LinkData {
  text?: string;
  linkType?: string;
  href?: string;
  page?: { _id: string; slug: string; title: string };
  resource?: { _id: string; _type: string; slug: string; title: string };
  solution?: { _id: string; slug: string; title: string; categorySlug: string };
  solutionCategory?: { _id: string; slug: string; title: string };
  email?: string;
  parameters?: string;
  openInNewTab?: boolean;
}

interface CalloutData {
  _id: string;
  title: string;
  description: string;
  cta?: LinkData | null;
  secondaryCta?: LinkData | null;
  // Legacy fields for backward compatibility
  ctaText?: string;
  ctaUrl?: string;
  priority?: number | null;
  targetIntentId?: string | null;
  targetIntentName?: string | null;
  analytics?: {
    trackingId?: string;
    conversionGoal?: string;
  } | null;
}

// Helper function to resolve link URL
function resolveLinkUrl(link: LinkData | null | undefined): string {
  if (!link) return "/";

  const params = link.parameters || "";

  switch (link.linkType) {
    case "href":
      return link.href || "/";
    case "page":
      if (link.page?.slug) {
        return link.page.slug === "/" ? "/" : `/${link.page.slug}${params}`;
      }
      return "/";
    case "resource":
      if (link.resource?.slug) {
        return `/resources/${link.resource.slug}`;
      }
      return "/resources";
    case "solution":
      if (link.solution?.slug && link.solution?.categorySlug) {
        return `/solutions/${link.solution.categorySlug}/${link.solution.slug}`;
      }
      return "/solutions";
    case "solutionCategory":
      if (link.solutionCategory?.slug) {
        return `/solutions/${link.solutionCategory.slug}${params}`;
      }
      return "/solutions";
    case "email":
      return link.email ? `mailto:${link.email}` : "/";
    case "blog":
      return "/blog";
    case "news":
      return "/news";
    case "webinar":
      return "/webinars";
    case "event":
      return "/events";
    case "caseStudy":
      return "/case-studies";
    case "resourceCategory":
      return `/resources${params}`;
    default:
      return link.href || "/";
  }
}

// GROQ queries
const calloutsByIntentQuery = `
  *[_type == "callout" && isActive == true && targetIntent->intentId == $intentId] | order(priority desc) {
    _id,
    title,
    description,
    cta ${linkProjection},
    secondaryCta ${linkProjection},
    // Legacy fields for backward compatibility
    ctaText,
    ctaUrl,
    "secondaryCtaLegacy": secondaryCta,
    priority,
    "targetIntentId": targetIntent->intentId,
    "targetIntentName": targetIntent->name,
    analytics
  }
`;

const fallbackCalloutsQuery = `
  *[_type == "callout" && isActive == true && fallbackCallout == true] | order(priority desc) {
    _id,
    title,
    description,
    cta ${linkProjection},
    secondaryCta ${linkProjection},
    // Legacy fields for backward compatibility
    ctaText,
    ctaUrl,
    "secondaryCtaLegacy": secondaryCta,
    priority,
    analytics
  }
`;

export async function GET(request: NextRequest) {
  console.log("\n" + "=".repeat(50));
  console.log("📢 NEW CALLOUTS REQUEST STARTED");
  console.log("=".repeat(50));

  try {
    const { searchParams } = new URL(request.url);
    const intentId = searchParams.get("intentId");
    const maxResults = parseInt(searchParams.get("maxResults") || "1", 10);

    console.log("📝 REQUEST DETAILS");
    console.log("Intent ID:", intentId);
    console.log("Max Results:", maxResults);

    let callouts: CalloutData[] = [];

    if (intentId) {
      // Get intent-specific callouts
      console.log(`🎯 Fetching callouts for intent: ${intentId}`);

      callouts = await client.fetch(calloutsByIntentQuery, { intentId });
      console.log(
        `📢 Found ${callouts.length} callouts for intent: ${intentId}`
      );
    }

    // If no intent-specific callouts found, get fallback callouts
    if (callouts.length === 0) {
      console.log("📢 No intent callouts found, fetching fallback callouts");

      callouts = await client.fetch(fallbackCalloutsQuery);
      console.log(`📢 Found ${callouts.length} fallback callouts`);
    }

    // Limit results
    const limitedCallouts = callouts.slice(0, maxResults);

    // Transform callouts to normalize link data for frontend
    const transformedCallouts = limitedCallouts.map((callout: any) => {
      // Resolve primary CTA - prefer new link type, fallback to legacy fields
      let ctaText = "";
      let ctaUrl = "/";

      if (callout.cta?.text) {
        // New link type
        ctaText = callout.cta.text;
        ctaUrl = resolveLinkUrl(callout.cta);
      } else if (callout.ctaText) {
        // Legacy fields
        ctaText = callout.ctaText;
        ctaUrl = callout.ctaUrl || "/";
      }

      // Resolve secondary CTA - prefer new link type, fallback to legacy
      let secondaryCta = undefined;

      if (callout.secondaryCta?.text) {
        // New link type
        secondaryCta = {
          text: callout.secondaryCta.text,
          url: resolveLinkUrl(callout.secondaryCta),
        };
      } else if (callout.secondaryCtaLegacy?.text) {
        // Legacy inline object
        secondaryCta = {
          text: callout.secondaryCtaLegacy.text,
          url: callout.secondaryCtaLegacy.url || "/",
        };
      }

      return {
        _id: callout._id,
        title: callout.title,
        description: callout.description,
        ctaText,
        ctaUrl,
        secondaryCta,
        priority: callout.priority,
        targetIntentId: callout.targetIntentId,
        targetIntentName: callout.targetIntentName,
        analytics: callout.analytics,
      };
    });

    console.log("\n🎉 CALLOUTS FETCH COMPLETED");
    console.log("Final callouts count:", transformedCallouts.length);
    console.log("Callouts:", JSON.stringify(transformedCallouts, null, 2));
    console.log("=".repeat(50));

    return NextResponse.json({
      callouts: transformedCallouts,
      intentId,
      totalFound: callouts.length,
      returned: transformedCallouts.length,
    });
  } catch (error) {
    console.log("\n💥 CALLOUTS FETCH FAILED");
    console.error("Full error details:", error);
    console.log("=".repeat(50));

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch callouts",
      },
      { status: 500 }
    );
  }
}

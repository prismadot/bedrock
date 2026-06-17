import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";

interface PopupData {
  _id: string;
  title: string;
  description: string;
  actionText: string;
  actionUrl: string;
  timing: {
    delay: number;
    duration: number;
  };
  cooldown: {
    minutes: number;
    globalCooldown: boolean;
  };
  priority: number;
  targeting: {
    maxShows: number;
    sessionLimit: number;
    intentConfidenceMin: number;
  };
  analytics?: {
    trackingId?: string;
    conversionGoal?: string;
    campaignName?: string;
  };
  design: {
    emoji?: string;
    style: string;
  };
  targetIntentId?: string;
  targetIntentName?: string;
}

// GROQ queries
const popupsByIntentQuery = `
  *[_type == "intentPopup" && isActive == true && targetIntent->intentId == $intentId] | order(priority desc) {
    _id,
    title,
    description,
    actionText,
    actionUrl,
    timing,
    cooldown,
    priority,
    targeting,
    analytics,
    design,
    "targetIntentId": targetIntent->intentId,
    "targetIntentName": targetIntent->name
  }
`;

export async function GET(request: NextRequest) {
  console.log("\n" + "=".repeat(50));
  console.log("🔔 NEW POPUPS REQUEST STARTED");
  console.log("=".repeat(50));

  try {
    const { searchParams } = new URL(request.url);
    const intentId = searchParams.get("intentId");
    const intentConfidence = parseFloat(
      searchParams.get("intentConfidence") || "0"
    );
    const maxResults = parseInt(searchParams.get("maxResults") || "10", 10);

    console.log("📝 REQUEST DETAILS");
    console.log("Intent ID:", intentId);
    console.log("Intent Confidence:", intentConfidence);
    console.log("Max Results:", maxResults);

    if (!intentId) {
      return NextResponse.json({
        popups: [],
        message: "No intent ID provided",
      });
    }

    // Get intent-specific popups
    console.log(`🎯 Fetching popups for intent: ${intentId}`);

    const popups: PopupData[] = await client.fetch(popupsByIntentQuery, {
      intentId,
    });
    console.log(`🔔 Found ${popups.length} popups for intent: ${intentId}`);

    // Filter by confidence threshold
    const qualifiedPopups = popups.filter((popup) => {
      const minConfidence = popup.targeting?.intentConfidenceMin || 0.7;
      const qualifies = intentConfidence >= minConfidence;

      if (!qualifies) {
        console.log(
          `⚠️ Popup ${popup._id} requires confidence ${minConfidence}, got ${intentConfidence}`
        );
      }

      return qualifies;
    });

    console.log(
      `✅ ${qualifiedPopups.length} popups qualify based on confidence threshold`
    );

    // Limit results
    const limitedPopups = qualifiedPopups.slice(0, maxResults);

    // Add computed properties for easier client-side handling
    const enrichedPopups = limitedPopups.map((popup) => ({
      ...popup,
      // Generate tracking ID if not provided
      analytics: {
        ...popup.analytics,
        trackingId:
          popup.analytics?.trackingId ||
          `${popup.targetIntentId}_${popup._id.slice(-8)}`,
      },
      // Combine emoji with title for display
      displayTitle: popup.design?.emoji
        ? `${popup.design.emoji} ${popup.title}`
        : popup.title,
      // Convert cooldown to milliseconds for client
      cooldownMs: (popup.cooldown?.minutes || 10) * 60 * 1000,
    }));

    console.log("\n🎉 POPUPS FETCH COMPLETED");
    console.log("Final popups count:", enrichedPopups.length);
    console.log("Popups:", JSON.stringify(enrichedPopups, null, 2));
    console.log("=".repeat(50));

    return NextResponse.json({
      popups: enrichedPopups,
      intentId,
      intentConfidence,
      totalFound: popups.length,
      qualified: qualifiedPopups.length,
      returned: enrichedPopups.length,
    });
  } catch (error) {
    console.log("\n💥 POPUPS FETCH FAILED");
    console.error("Full error details:", error);
    console.log("=".repeat(50));

    return NextResponse.json(
      {
        error:
          error instanceof Error ? error.message : "Failed to fetch popups",
      },
      { status: 500 }
    );
  }
}

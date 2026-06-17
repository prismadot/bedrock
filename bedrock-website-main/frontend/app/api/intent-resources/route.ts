import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";

interface ResourceResult {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  date?: string;
  author?: {
    firstName: string;
    lastName: string;
  };
  _score?: number;
}

interface IntentData {
  _id: string;
  intentId: string;
  name: string;
  trainingText: string;
}

// Query to get intent details from Sanity
const intentQuery = `
  *[_type == "intent" && intentId == $intentId][0] {
    _id,
    intentId,
    name,
    trainingText
  }
`;

// Fallback query for recent resources
const recentResourcesQuery = `
  *[
    _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] && 
    _id != $skip && 
    defined(slug.current)
  ] | order(publishedAt desc)[0...$limit] {
    _id,
    _type,
    title,
    "slug": slug.current,
    excerpt,
    publishedAt,
    author-> {
      firstName,
      lastName
    },
    isGated
  }
`;

async function getIntentBasedResources(
  intentId: string,
  skip: string,
  limit: number
): Promise<{ resources: ResourceResult[]; intentName: string }> {
  console.log(`🎯 Getting intent data for: ${intentId}`);

  try {
    // Get intent details from Sanity
    const intentData: IntentData = await client.fetch(intentQuery, {
      intentId,
    });

    if (!intentData) {
      console.log(`⚠️ Intent not found in Sanity: ${intentId}`);
      return { resources: [], intentName: "" };
    }

    console.log(`✅ Found intent: ${intentData.name}`);
    console.log(
      `🔍 Using training text: "${intentData.trainingText.slice(0, 100)}..."`
    );

    // Use the training text as the search query
    const response = await fetch(
      `${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/api/search`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: intentData.trainingText }),
      }
    );

    if (!response.ok) {
      throw new Error(`Search API failed: ${response.statusText}`);
    }

    const data = await response.json();
    const results = data.results || [];

    // Filter out current resource and limit results
    const filteredResults = results
      .filter((resource: any) => resource._id !== skip)
      .slice(0, limit);

    console.log(
      `✅ Found ${filteredResults.length} intent-based resources for ${intentData.name}`
    );

    return {
      resources: filteredResults,
      intentName: intentData.name,
    };
  } catch (error) {
    console.error(`Error fetching intent-based resources for ${intentId}:`, error);
    return { resources: [], intentName: "" };
  }
}

async function getRecentResources(
  skip: string,
  limit: number
): Promise<ResourceResult[]> {
  console.log(`📄 Fetching ${limit} recent resources (excluding ${skip})`);

  try {
    const resources = await client.fetch(recentResourcesQuery, { skip, limit });
    console.log(`✅ Found ${resources.length} recent resources`);
    return resources;
  } catch (error) {
    console.error("Error fetching recent resources:", error);
    return [];
  }
}

export async function GET(request: NextRequest) {
  console.log("\n" + "=".repeat(50));
  console.log("📚 NEW INTENT RESOURCES REQUEST");
  console.log("=".repeat(50));

  try {
    const { searchParams } = new URL(request.url);
    const intentId = searchParams.get("intentId");
    const skip = searchParams.get("skip") || "";
    const limit = parseInt(searchParams.get("limit") || "2", 10);

    console.log("📝 REQUEST DETAILS");
    console.log("Intent ID:", intentId);
    console.log("Skip Resource:", skip);
    console.log("Limit:", limit);

    let resources: ResourceResult[] = [];
    let isPersonalized = false;
    let intentName = "";

    if (intentId) {
      // Get intent-based resources using Sanity intent data
      const result = await getIntentBasedResources(intentId, skip, limit);
      resources = result.resources;
      intentName = result.intentName;

      if (resources.length > 0) {
        isPersonalized = true;
      }
    }

    // Fallback to recent resources if no intent-based resources found
    if (resources.length === 0) {
      console.log("📄 No intent resources found, falling back to recent resources");
      resources = await getRecentResources(skip, limit);
    }

    const response = {
      resources: resources,
      isPersonalized,
      intentId: intentId || null,
      intentName,
      totalReturned: resources.length,
      heading: isPersonalized
        ? "Recommended for You"
        : `Recent Resources (${resources.length})`,
      subheading: isPersonalized
        ? `Based on your interest in ${intentName.toLowerCase()}`
        : null,
    };

    console.log("\n🎉 INTENT RESOURCES REQUEST COMPLETED");
    console.log("Response:", JSON.stringify(response, null, 2));
    console.log("=".repeat(50));

    return NextResponse.json(response);
  } catch (error) {
    console.log("\n💥 INTENT RESOURCES REQUEST FAILED");
    console.error("Error:", error);
    console.log("=".repeat(50));

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch intent resources",
      },
      { status: 500 }
    );
  }
}

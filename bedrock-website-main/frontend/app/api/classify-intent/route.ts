import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { z } from "zod";
import { isDevelopment } from "@/app/lib/env-utils";
import {
  rateLimit,
  addRateLimitHeaders,
  RATE_LIMITS,
} from "@/app/lib/rate-limiter";
import { Monitoring } from "@/app/lib/monitoring";

// Types for the API responses
type IntentEmbeddingResponse = {
  score: number;
  value: {
    documentId: string;
    type: string;
  };
};

type IntentResult = {
  _id: string;
  intentId: string;
  name: string;
  description: string;
};

type ClassificationResult = {
  intentId: string | null;
  confidence: number;
  shouldApply: boolean;
  intentName?: string;
  description?: string;
  allResults?: Array<{
    intentId: string;
    name: string;
    confidence: number;
  }>;
};

const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET!;
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN!;
const INTENT_INDEX_NAME = "intent-classification-index";
const CONFIDENCE_THRESHOLD = 0.7; // Only apply intent if confidence >= 80%

// Input validation schema
const ClassifyIntentSchema = z.object({
  query: z
    .string()
    .min(1, "Query cannot be empty")
    .max(500, "Query too long (max 500 characters)")
    .trim(),
});

// Function to get intent classification from embeddings
const classifyIntent = async (
  query: string
): Promise<{ documentIds: string[]; scores: number[] }> => {
  console.log("\n🎯 STARTING INTENT CLASSIFICATION");
  console.log("Query:", query);

  const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/vX/embeddings-index/query/${SANITY_DATASET}/${INTENT_INDEX_NAME}`;

  const requestBody = {
    query,
    maxResults: 6, // Get all intents for debugging
  };

  console.log("🚀 INTENT EMBEDDINGS REQUEST");
  if (isDevelopment()) {
    console.log("URL:", embeddingsUrl);
    console.log("Body:", JSON.stringify(requestBody, null, 2));
  }

  const response = await fetch(embeddingsUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${SANITY_TOKEN}`,
      Accept: "application/json",
    },
    body: JSON.stringify(requestBody),
  });

  if (!response.ok) {
    const errorText = await response.text();
    console.log("❌ INTENT CLASSIFICATION ERROR:");
    if (isDevelopment()) {
      console.log("Error body:", errorText);
    }
    throw new Error(`Intent classification failed: ${response.status}`);
  }

  const data = (await response.json()) as IntentEmbeddingResponse[];

  console.log("✅ INTENT EMBEDDINGS SUCCESS");
  console.log("Results count:", data?.length || 0);
  if (isDevelopment()) {
    console.log("Results:", JSON.stringify(data, null, 2));
  }

  const documentIds = data
    .map((item) => item?.value?.documentId)
    .filter(Boolean);
  const scores = data.map((item) => item?.score || 0);

  console.log("📝 INTENT DOCUMENT IDS:", documentIds);
  console.log("📊 INTENT SCORES:", scores);

  return { documentIds, scores };
};

// Function to get intent details from Sanity
const getIntentDetails = async (ids: string[]): Promise<IntentResult[]> => {
  if (ids.length === 0) {
    console.log("⚠️ No intent document IDs to fetch");
    return [];
  }

  console.log("\n📚 FETCHING INTENT DETAILS");
  console.log("Intent IDs to fetch:", ids);

  const groqQuery = `*[_id in $ids] {
    _id,
    intentId,
    name,
    description
  }`;

  try {
    const intents = await client.fetch<IntentResult[]>(groqQuery, { ids });

    console.log("✅ INTENT DETAILS FETCHED");
    if (isDevelopment()) {
      console.log("Intents:", JSON.stringify(intents, null, 2));
    }

    // Preserve the order from embeddings results (by confidence score)
    const intentMap = new Map<string, IntentResult>();
    intents.forEach((intent) => intentMap.set(intent._id, intent));

    const orderedIntents = ids
      .map((id) => intentMap.get(id))
      .filter(Boolean) as IntentResult[];

    return orderedIntents;
  } catch (error) {
    console.log("❌ INTENT DETAILS FETCH ERROR:");
    console.error(error);
    throw error;
  }
};

export async function POST(request: NextRequest) {
  console.log("\n" + "=".repeat(60));
  console.log("🎯 NEW INTENT CLASSIFICATION REQUEST");
  console.log("=".repeat(60));

  // Apply rate limiting
  const { response: rateLimitResponse, remaining } = rateLimit(
    request,
    RATE_LIMITS.INTENT_CLASSIFY
  );
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const body = await request.json();

    // Validate input
    const validationResult = ClassifyIntentSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Input validation failed:", validationResult.error.errors);
      return NextResponse.json(
        {
          error: "Invalid query format. Please check your input and try again.",
        },
        { status: 400 }
      );
    }

    const { query } = validationResult.data;

    console.log("📝 REQUEST DETAILS");
    console.log("Query:", query);

    // Get intent classification from embeddings with monitoring
    const { documentIds, scores } = await Monitoring.trackIntentClassification(
      query,
      () => classifyIntent(query)
    );

    // Get full intent details
    const intents = await getIntentDetails(documentIds);

    // Prepare classification result
    const result: ClassificationResult = {
      intentId: null,
      confidence: 0,
      shouldApply: false,
      allResults: [],
    };

    if (intents.length > 0 && scores.length > 0) {
      // Get the top intent and its confidence score
      const topIntent = intents[0];
      const confidence = scores[0];

      result.intentId = topIntent.intentId;
      result.confidence = confidence;
      result.shouldApply = confidence >= CONFIDENCE_THRESHOLD;
      result.intentName = topIntent.name;
      result.description = topIntent.description;

      // Add all results for debugging with proper confidence scores
      result.allResults = intents.slice(0, 3).map((intent, index) => ({
        intentId: intent.intentId,
        name: intent.name,
        confidence: scores[index] || 0,
      }));
    }

    console.log("\n🎉 INTENT CLASSIFICATION COMPLETED");
    if (isDevelopment()) {
      console.log("Result:", JSON.stringify(result, null, 2));
    }
    console.log("=".repeat(60));

    const response = NextResponse.json(result);

    // Add rate limit headers to successful response
    return addRateLimitHeaders(
      response,
      RATE_LIMITS.INTENT_CLASSIFY,
      remaining
    );
  } catch (error) {
    console.log("\n💥 INTENT CLASSIFICATION FAILED");
    if (isDevelopment()) {
      console.error("Full error details:", error);
    } else {
      console.error("Intent classification error occurred");
    }
    console.log("=".repeat(60));

    return NextResponse.json(
      {
        error:
          "Classification service temporarily unavailable. Please try again later.",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { isDevelopment } from "@/app/lib/env-utils";
import {
  rateLimit,
  addRateLimitHeaders,
  RATE_LIMITS,
} from "@/app/lib/rate-limiter";
import { Monitoring } from "@/app/lib/monitoring";
import { client } from "@/sanity/lib/client";
import {
  contentWithSummariesQuery,
  summaryTemplatesQuery,
  summaryTriggersQuery,
  responseTypesQuery,
  triggersByResponseTypeQuery,
  templatesByResponseTypeQuery,
} from "@/sanity/lib/summary-queries";
import type {
  ResponseType,
  SummaryTemplate,
  SummaryTrigger,
  SummaryResponse,
  CachedSummary,
  TemplatePlaceholders,
} from "@/app/types/summary.types";

const summaryCache = new Map<string, CachedSummary>();
const CACHE_TTL = 15 * 60 * 1000; // 15 minutes in milliseconds

// Generate cache key from query and result IDs
function getCacheKey(query: string, resultIds?: string[]): string {
  const ids = resultIds?.slice(0, 3).join(",") || "";
  return `${query.toLowerCase()}:${ids}`;
}

// Clean expired cache entries
function cleanExpiredCache() {
  const now = Date.now();
  for (const [key, cached] of summaryCache.entries()) {
    if (now - cached.timestamp > CACHE_TTL) {
      summaryCache.delete(key);
    }
  }
}

// Check if cached entry is still valid
function isCacheValid(cached: CachedSummary): boolean {
  return Date.now() - cached.timestamp < CACHE_TTL;
}

type SearchResult = {
  _id: string;
  title: string;
  excerpt?: string | null;
  _type?: string;
};

// Input validation schema
const SummaryRequestSchema = z.object({
  query: z
    .string()
    .min(1, "Query cannot be empty")
    .max(500, "Query too long (max 500 characters)")
    .trim(),
  searchResults: z
    .array(
      z.object({
        _id: z.string(),
        title: z.string(),
        excerpt: z.string().nullable().optional(),
        _type: z.string().optional(),
        date: z.string().optional(),
        slug: z.string().optional(),
        _score: z.number().optional(),
      })
    )
    .optional(),
});

// Compiled pattern cache to avoid recompiling regex
const patternCache = new Map<string, RegExp>();

function getCompiledPattern(pattern: string): RegExp {
  let compiled = patternCache.get(pattern);
  if (!compiled) {
    try {
      compiled = new RegExp(pattern, "i");
      patternCache.set(pattern, compiled);
    } catch (e) {
      console.error("Invalid regex pattern:", pattern, e);
      compiled = new RegExp(""); // Return empty pattern on error
    }
  }
  return compiled;
}

// Dynamic summary confidence calculation using response types from Sanity
async function calculateSummaryConfidence(
  query: string,
  responseTypes?: ResponseType[]
): Promise<{
  confidence: number;
  type: string | null;
  responseTypeData: ResponseType | null;
  debugCandidates?: Array<{
    key: string;
    label: string;
    confidence: number;
    matchedPatterns: string[];
    skippedReason?: string;
  }>;
}> {
  // If no response types provided, fetch them
  if (!responseTypes) {
    responseTypes = await client.fetch(responseTypesQuery);
  }

  let maxConfidence = 0;
  let matchedType: string | null = null;
  let matchedResponseType: ResponseType | null = null;
  
  // Debug tracking (development only)
  const debugCandidates: Array<{
    key: string;
    label: string;
    confidence: number;
    matchedPatterns: string[];
    skippedReason?: string;
  }> = [];

  // Check each response type
  for (const responseType of responseTypes || []) {
    // Check minimum query length
    if (query.length < (responseType.minimumQueryLength || 3)) {
      continue;
    }

    let typeConfidence = 0;
    let patternMatches = 0;
    let totalWeight = 0;
    const matchedPatterns: string[] = [];

    // Check negative patterns first - if any match, skip this type
    if (responseType.negativePatterns) {
      const hasNegativeMatch = responseType.negativePatterns.some((np: any) => {
        const pattern = getCompiledPattern(np.pattern);
        return pattern.test(query);
      });
      if (hasNegativeMatch) {
        debugCandidates.push({
          key: responseType.key,
          label: responseType.label,
          confidence: 0,
          matchedPatterns: [],
          skippedReason: "Negative pattern matched"
        });
        continue;
      }
    }

    // Check positive patterns
    if (responseType.patterns) {
      for (const patternObj of responseType.patterns) {
        const pattern = getCompiledPattern(patternObj.pattern);
        if (pattern.test(query)) {
          patternMatches++;
          typeConfidence += patternObj.weight || 0.8;
          totalWeight += patternObj.weight || 0.8;
          matchedPatterns.push(patternObj.pattern);
        }
      }
    }

    // Calculate average confidence for this type
    if (patternMatches > 0) {
      const avgConfidence = typeConfidence / patternMatches;
      
      // Apply priority multiplier (slight boost for higher priority)
      const priorityBoost = 1 + (responseType.priority - 50) * 0.002;
      const finalConfidence = avgConfidence * priorityBoost;

      // Add to debug candidates
      debugCandidates.push({
        key: responseType.key,
        label: responseType.label,
        confidence: finalConfidence,
        matchedPatterns
      });

      if (finalConfidence > maxConfidence) {
        maxConfidence = finalConfidence;
        matchedType = responseType.key;
        matchedResponseType = responseType;
      }
    } else {
      // No patterns matched
      debugCandidates.push({
        key: responseType.key,
        label: responseType.label,
        confidence: 0,
        matchedPatterns: [],
        skippedReason: "No patterns matched"
      });
    }
  }

  // Add fallback for question marks if no other match
  if (!matchedType && query.includes("?")) {
    maxConfidence = 0.7;
    // Find general type as fallback
    const generalType = responseTypes?.find((rt: any) => rt.key === "general");
    if (generalType) {
      matchedType = "general";
      matchedResponseType = generalType;
    }
  }

  return { 
    confidence: maxConfidence, 
    type: matchedType,
    responseTypeData: matchedResponseType,
    ...(isDevelopment() && {
      debugCandidates: debugCandidates.sort((a, b) => b.confidence - a.confidence)
    })
  };
}

// Helper function to merge multiple summaries
function mergeSummaries(summaries: string[], query: string): string {
  const intro = `Based on your search for "${query}", here's a comprehensive overview:`;

  // Take key points from each summary
  const keyPoints = summaries
    .slice(0, 3)
    .map((summary, index) => {
      // Extract first sentence or up to 100 chars
      const firstSentence =
        summary.match(/^[^.!?]+[.!?]/)?.[0] ||
        summary.substring(0, 100) + "...";
      return firstSentence;
    })
    .join(" ");

  return `${intro} ${keyPoints}`;
}

// Helper function to fill template placeholders
function fillTemplate(template: string, data: Partial<TemplatePlaceholders> & Record<string, any>): string {
  return template.replace(/\{\{(\w+)\}\}/g, (match, key) => {
    const value = data[key];
    return value !== undefined ? String(value) : match;
  });
}

// Generate basic summary fallback
function generateBasicSummary(
  query: string,
  searchResults?: SearchResult[],
  summaryType?: string | null
): string {
  if (!searchResults || searchResults.length === 0) {
    return `I couldn't find specific information about "${query}" in our documentation. Please try rephrasing your question or browse our resources for more information.`;
  }

  const topResults = searchResults.slice(0, 3);
  const resultTitles = topResults.map((r) => r.title).join(", ");

  switch (summaryType) {
    case "product":
      return `Based on your search for "${query}", I found relevant information in: ${resultTitles}. These resources cover our product features, pricing, and implementation details.`;

    case "technical":
      return `For technical information about "${query}", check out: ${resultTitles}. These documents provide implementation guides and technical specifications.`;

    case "comparison":
      return `To compare options related to "${query}", review: ${resultTitles}. These resources highlight key differences and help you make informed decisions.`;

    case "general":
    default:
      return `Here's what I found about "${query}": ${resultTitles}. These resources should help answer your question.`;
  }
}

// Enhanced generate summary function using Sanity data
async function generateSummary(
  query: string,
  searchResults?: SearchResult[],
  summaryType?: string | null,
  responseTypeData?: ResponseType | null
): Promise<string> {
  // 1. Try to get AI summaries from search results
  if (searchResults && searchResults.length > 0) {
    const resultIds = searchResults.map((r) => r._id);
    const contentWithSummaries = await client.fetch(contentWithSummariesQuery, {
      ids: resultIds,
    });

    if (contentWithSummaries.length > 0) {
      // Merge multiple summaries intelligently
      const summaries = contentWithSummaries
        .map((item: any) => item.aiSummary)
        .filter(Boolean);

      if (summaries.length === 1) {
        return summaries[0];
      } else if (summaries.length > 1) {
        return mergeSummaries(summaries, query);
      }
    }
  }

  // 2. Check for matching templates
  const templates = await client.fetch<SummaryTemplate[]>(summaryTemplatesQuery);

  for (const template of templates) {
    // Check if template matches response type (legacy check - responseType is a reference)
    // This would need to be populated with the actual response type to check the key
    // For now, we'll skip this check as it requires a join query

    const pattern = new RegExp(template.queryPattern, "i");
    if (pattern.test(query)) {
      let finalTemplate = template.template;

      // Apply template inheritance
      // Note: inheritsFrom is a reference, would need to be populated to access the parent template
      // For now, skip inheritance as it requires a join query

      // Apply conditional sections
      if (template.conditionalSections) {
        for (const section of template.conditionalSections) {
          let shouldInclude = false;

          switch (section.condition) {
            case "resultCountGreater":
              shouldInclude = (searchResults?.length || 0) > parseInt(section.value || "0");
              break;
            case "resultCountLess":
              shouldInclude = (searchResults?.length || 0) < parseInt(section.value || "999");
              break;
            case "queryContains":
              shouldInclude = query.toLowerCase().includes(section.value?.toLowerCase() || "");
              break;
            case "resultTypeIs":
              shouldInclude = summaryType === section.value;
              break;
          }

          if (shouldInclude) {
            finalTemplate += "\n" + section.template;
          }
        }
      }

      return fillTemplate(finalTemplate, {
        query,
        results: searchResults?.map((r) => r.title).join(", ") || "",
        topResult: searchResults?.[0]?.title || "",
        resultCount: searchResults?.length || 0,
        timestamp: new Date().toISOString(),
        resultTypes: [...new Set(searchResults?.map(r => r._type))].join(", ") || ""
      });
    }
  }

  // 3. Use default template from response type if available
  if (responseTypeData?.defaultTemplate) {
    return fillTemplate(responseTypeData.defaultTemplate, {
      query,
      results: searchResults?.map((r) => r.title).join(", ") || "",
      topResult: searchResults?.[0]?.title || "",
      resultCount: searchResults?.length || 0,
      timestamp: new Date().toISOString(),
      resultTypes: [...new Set(searchResults?.map(r => r._type))].join(", ") || ""
    });
  }

  // 4. Fallback to basic summary
  return generateBasicSummary(query, searchResults, summaryType);
}

// Default next steps fallback
function getDefaultNextSteps(
  summaryType: string | null
): Array<{ text: string; link: string }> {
  const defaultSteps = [
    { text: "View all resources", link: "/resources" },
    { text: "Contact sales", link: "/contact" },
  ];

  switch (summaryType) {
    case "product":
      return [
        { text: "View pricing", link: "/pricing" },
        { text: "Request demo", link: "/demo" },
        { text: "See features", link: "/features" },
      ];

    case "technical":
      return [
        { text: "View documentation", link: "/docs" },
        { text: "Get support", link: "/support" },
        { text: "API reference", link: "/api-docs" },
      ];

    case "comparison":
      return [
        { text: "Compare plans", link: "/pricing" },
        { text: "See case studies", link: "/resources?type=caseStudy" },
        { text: "Talk to sales", link: "/contact" },
      ];

    default:
      return defaultSteps;
  }
}

// Enhanced next steps using Sanity data
async function getNextSteps(
  summaryType: string | null,
  query?: string
): Promise<Array<{ text: string; link: string }>> {
  // Fetch matching triggers
  const triggers = await client.fetch<SummaryTrigger[]>(summaryTriggersQuery);

  // Find all triggers that match the pattern
  const patternMatchingTriggers = triggers.filter((trigger) => {
    const pattern = new RegExp(trigger.pattern, "i");
    return pattern.test(query || "");
  });

  // Sort by: 1) type match (exact match first), 2) has nextSteps
  const sortedTriggers = patternMatchingTriggers.sort((a, b) => {
    const aTypeMatch = a.summaryType === summaryType ? 1 : 0;
    const bTypeMatch = b.summaryType === summaryType ? 1 : 0;
    if (aTypeMatch !== bTypeMatch) return bTypeMatch - aTypeMatch;

    // Prefer triggers with nextSteps defined
    const aHasSteps = a.nextSteps && a.nextSteps.length > 0 ? 1 : 0;
    const bHasSteps = b.nextSteps && b.nextSteps.length > 0 ? 1 : 0;
    return bHasSteps - aHasSteps;
  });

  // Use the best matching trigger (pattern match is primary, type match is secondary)
  const matchingTrigger = sortedTriggers[0];

  if (matchingTrigger && matchingTrigger.nextSteps && matchingTrigger.nextSteps.length > 0) {
    return matchingTrigger.nextSteps.map((step: any) => {
      let link = "/";
      const params = step.parameters || "";

      switch (step.linkType) {
        case "href":
          // External URL
          link = step.href || "/";
          break;
        case "page":
          // Internal page reference
          if (step.page?.slug) {
            link = step.page.slug === "/" ? "/" : `/${step.page.slug}${params}`;
          }
          break;
        case "resource":
          // Resource reference
          if (step.resource?.slug) {
            link = `/resources/${step.resource.slug}`;
          }
          break;
        case "solution":
          // Solution reference (needs category)
          if (step.solution?.slug && step.solution?.categorySlug) {
            link = `/solutions/${step.solution.categorySlug}/${step.solution.slug}`;
          }
          break;
        case "solutionCategory":
          // Solution category reference
          if (step.solutionCategory?.slug) {
            link = `/solutions/${step.solutionCategory.slug}${params}`;
          }
          break;
        case "email":
          // Email link
          link = step.email ? `mailto:${step.email}` : "/";
          break;
        case "blog":
          link = "/blog";
          break;
        case "news":
          link = "/news";
          break;
        case "webinar":
          link = "/webinars";
          break;
        case "event":
          link = "/events";
          break;
        case "caseStudy":
          link = "/case-studies";
          break;
        case "resourceCategory":
          link = `/resources${params}`;
          break;
        case "external":
          // Legacy external URL type
          link = step.url || "/";
          break;
        default:
          // Fallback for unknown types
          link = step.url || step.href || "/";
      }

      return {
        text: step.text,
        link,
      };
    });
  }

  // Fallback to default next steps
  return getDefaultNextSteps(summaryType);
}

export async function POST(request: NextRequest) {
  console.log("\n" + "=".repeat(60));
  console.log("📝 NEW SUMMARY REQUEST STARTED");
  console.log("=".repeat(60));

  // Apply rate limiting
  const { response: rateLimitResponse, remaining } = rateLimit(
    request,
    RATE_LIMITS.SEARCH
  );
  if (rateLimitResponse) {
    return rateLimitResponse;
  }

  try {
    const startTime = Date.now();
    console.log("📥 PARSING REQUEST BODY");
    const body = await request.json();
    console.log("✅ Body parsed successfully");

    // Validate input
    console.log("🔍 VALIDATING INPUT");
    const validationResult = SummaryRequestSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Input validation failed:", validationResult.error.errors);
      return NextResponse.json(
        {
          error:
            "Invalid summary request. Please check your input and try again.",
        },
        { status: 400 }
      );
    }

    const { query, searchResults } = validationResult.data;

    console.log("📝 REQUEST DETAILS");
    console.log("Query:", query);
    console.log("Search results count:", searchResults?.length || 0);

    // Check cache first
    const cacheKey = getCacheKey(
      query,
      searchResults?.map((r) => r._id)
    );
    const cached = summaryCache.get(cacheKey);

    if (cached && isCacheValid(cached)) {
      console.log("📦 CACHE HIT - Returning cached summary");
      
      // Add debug info to cached response in development
      if (isDevelopment() && cached.data.debug) {
        cached.data.debug.processing.cacheHit = true;
        cached.data.debug.processing.processingTime = Date.now() - startTime;
      }
      
      const apiResponse = NextResponse.json(cached.data);
      return addRateLimitHeaders(apiResponse, RATE_LIMITS.SEARCH, remaining);
    }

    // Clean expired entries periodically
    if (summaryCache.size > 100) {
      cleanExpiredCache();
    }

    // Calculate confidence and determine summary type
    const { confidence, type: summaryType, responseTypeData, debugCandidates } = await calculateSummaryConfidence(query);

    console.log("🎯 SUMMARY ANALYSIS");
    console.log("Confidence:", confidence);
    console.log("Type:", summaryType);
    console.log("Response Type Key:", responseTypeData?.key || "none");

    // Determine if we should show a summary
    const shouldDisplay: boolean =
      confidence >= 0.7 && searchResults && searchResults.length > 0 || false;

    let summaryText = "";
    if (shouldDisplay) {
      console.log("📝 GENERATING SUMMARY");
      try {
        // Generate summary with monitoring
        summaryText = await generateSummary(query, searchResults, summaryType, responseTypeData);
        console.log("✅ Summary generated successfully");
      } catch (genError) {
        console.error("❌ Summary generation failed:", genError);
        // Fallback to direct generation without monitoring
        summaryText = await generateSummary(query, searchResults, summaryType, responseTypeData);
      }
    }

    // Get next steps
    const nextSteps = shouldDisplay
      ? await getNextSteps(summaryType, query)
      : undefined;

    const response: SummaryResponse = {
      summary: {
        text: summaryText,
        confidence,
        type: summaryType,
        shouldDisplay,
      },
      nextSteps,
      // Add debug information in development
      ...(isDevelopment() && {
        debug: {
          responseType: {
            selected: summaryType,
            confidence,
            responseTypeKey: responseTypeData?.key || null,
            responseTypeLabel: responseTypeData?.label || null,
            allCandidates: debugCandidates || []
          },
          template: {
            selected: null, // Will be populated with selected template info
            confidence: shouldDisplay ? 0.8 : 0, // Template confidence if matched
            matchedPattern: null,
            triggeredConditions: [],
            skippedConditions: []
          },
          triggers: {
            evaluated: [],
            selected: null
          },
          placeholders: {
            query,
            topResult: searchResults?.[0]?.title || null,
            resultCount: searchResults?.length || 0,
            resultTypes: [...new Set(searchResults?.map(r => r._type))].join(", ") || null
          },
          processing: {
            cacheHit: false,
            processingTime: Date.now() - startTime,
            shouldDisplay,
            fallbackUsed: !shouldDisplay
          }
        }
      })
    };

    // Cache the response if it should be displayed
    if (shouldDisplay) {
      summaryCache.set(cacheKey, {
        data: response,
        timestamp: Date.now(),
      });
      console.log("💾 CACHED SUMMARY for future requests");
    }

    console.log("\n🎉 SUMMARY COMPLETED SUCCESSFULLY");
    console.log("Should display:", shouldDisplay);
    console.log("Summary type:", summaryType);
    console.log("Cache size:", summaryCache.size);
    console.log("=".repeat(60));

    const apiResponse = NextResponse.json(response);

    // Add rate limit headers to successful response
    return addRateLimitHeaders(apiResponse, RATE_LIMITS.SEARCH, remaining);
  } catch (error) {
    console.log("\n💥 SUMMARY REQUEST FAILED");
    console.error("Full error details:", error);
    if (error instanceof Error) {
      console.error("Error message:", error.message);
      console.error("Error stack:", error.stack);
    }
    console.log("=".repeat(60));

    return NextResponse.json(
      {
        error:
          "Summary service temporarily unavailable. Please try again later.",
      },
      { status: 500 }
    );
  }
}

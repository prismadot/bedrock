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
import { findMatchingArchivePages } from "@/app/config/archive-pages";

// Types for the API responses
type EmbeddingIndexResponse = {
  score: number;
  value: {
    documentId: string;
    type: string;
  };
};

type SearchResult = {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  date?: string;
  articleType?: string; // For articles: "blog" or "news"
  metaTitle?: string;
  metaDescription?: string;
  categorySlug?: string; // For solutions: category slug
  _score?: number;
};

const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET!;
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN!;

// Use the same API version as CLI
const API_VERSION = "vX";

// Search configuration
const SEARCH_CONFIG = {
  MIN_RELEVANCE_SCORE: 0.6, // 60% minimum relevance (fallback)
  MAX_RESULTS: 10, // Maximum results to return
  EXACT_TITLE_BOOST: 1.25, // 25% boost for exact title matches
  PARTIAL_TITLE_BOOST: 1.15, // 15% boost for partial title matches
  META_MATCH_BOOST: 1.1, // 10% boost for meta description matches
  OVERVIEW_PAGE_BOOST: 1.08, // 8% boost for solutionCategory/page/solution types
  DATE_TIE_THRESHOLD: 0.01, // 1% score difference for date tie-breaking
  RECENT_DATE_THRESHOLD: 90, // 90 days considered "recent"
};

// Input validation schema
const SearchSchema = z.object({
  query: z
    .string()
    .min(1, "Query cannot be empty")
    .max(500, "Query too long (max 500 characters)")
    .trim(),
});

// Dynamic threshold calculation based on query characteristics
function calculateDynamicThreshold(query: string): {
  threshold: number;
  queryType: string;
} {
  const words = query.trim().split(/\s+/);
  const queryLower = query.toLowerCase();
  
  // Single word queries - lowered to 75% to allow semantic matches
  if (words.length === 1) {
    return { threshold: 0.75, queryType: 'single-term' };
  }
  
  // Question queries (what, how, where, why, when, who, give me, show me, tell me, can i, does)
  if (/^(what|how|where|why|when|who|give me|show me|tell me|can i|does)/i.test(queryLower)) {
    return { threshold: 0.75, queryType: 'question' };
  }
  
  // Comparison queries
  if (/\b(vs|versus|compared to|comparison|alternative)\b/i.test(queryLower)) {
    return { threshold: 0.70, queryType: 'comparison' };
  }
  
  // Pricing/commercial queries
  if (/\b(pricing|cost|price|buy|purchase|plan|tier)\b/i.test(queryLower)) {
    return { threshold: 0.75, queryType: 'commercial' };
  }
  
  // Default for multi-word queries
  return { threshold: 0.70, queryType: 'general' };
}

// Only log config in development
if (isDevelopment()) {
  console.log("=== SANITY CONFIG DEBUG ===");
  console.log("Dataset:", SANITY_DATASET);
  console.log("API Version:", API_VERSION);
  console.log("Token configured:", !!SANITY_TOKEN);
  console.log("============================");
}

// Function to get embedding results from Sanity
const getEmbeddingResults = async (
  query: string
): Promise<{ documentIds: string[]; scores: number[] }> => {
  console.log("\n🔍 STARTING EMBEDDINGS QUERY");

  const targetIndexName = "main-content-index";

  // Build query URL with consistent API version
  const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/${API_VERSION}/embeddings-index/query/${SANITY_DATASET}/${targetIndexName}`;

  const requestBody = {
    query,
    maxResults: 10,
    // Remove empty filter object - let it use default
  };

  console.log("🚀 MAKING EMBEDDINGS QUERY");
  if (isDevelopment()) {
    console.log("Query URL:", embeddingsUrl);
    console.log("Request body:", JSON.stringify(requestBody, null, 2));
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

  console.log("📊 EMBEDDINGS QUERY RESPONSE");
  console.log("Status:", response.status);
  console.log("Status Text:", response.statusText);

  if (!response.ok) {
    const errorText = await response.text();
    console.log("❌ EMBEDDINGS QUERY ERROR:");
    if (isDevelopment()) {
      console.log("Error body:", errorText);
    }

    throw new Error(
      `Embeddings API error: ${response.status} ${response.statusText}`
    );
  }

  const data = (await response.json()) as EmbeddingIndexResponse[];

  console.log("✅ EMBEDDINGS QUERY SUCCESS");
  console.log("Results count:", data?.length || 0);
  if (isDevelopment()) {
    console.log("Raw response:", JSON.stringify(data, null, 2));
  }

  if (!Array.isArray(data)) {
    console.log("⚠️ Unexpected response format - not an array");
    return { documentIds: [], scores: [] };
  }

  // Extract document IDs and preserve scores for potential ranking
  const documentIds = data
    .map((item) => item?.value?.documentId)
    .filter(Boolean);
  const scores = data.map((item) => item?.score || 0);

  console.log("📝 EXTRACTED DOCUMENT IDS:", documentIds);
  console.log("📊 SCORES:", scores);

  return { documentIds, scores };
};

// Function to get full document data from Sanity
const getDocuments = async (ids: string[]): Promise<SearchResult[]> => {
  if (ids.length === 0) {
    console.log("⚠️ No document IDs to fetch");
    return [];
  }

  console.log("\n📚 FETCHING DOCUMENTS FROM SANITY");
  console.log("Document IDs to fetch:", ids);

  const groqQuery = `*[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      _type == "solution" => title,
      _type == "solutionCategory" => title,
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => title
    ),
    "slug": slug.current,
    "excerpt": select(
      _type == "page" => coalesce(metadata.description, subheading),
      _type == "solution" => description,
      _type == "solutionCategory" => "",
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => excerpt
    ),
    "metaTitle": metadata.title,
    "metaDescription": metadata.description,
    "date": select(
      _type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] => publishedAt,
      _type in ["page", "solution", "solutionCategory"] => _updatedAt
    ),
    "articleType": select(
      _type == "article" => articleType,
      null
    ),
    "categorySlug": select(
      _type == "solution" => category->slug.current,
      null
    )
  }`;

  try {
    const documents = await client.fetch<SearchResult[]>(groqQuery, { ids });

    console.log("✅ DOCUMENTS FETCHED");
    console.log("Documents count:", documents.length);

    // Preserve the order from embeddings results
    const documentMap = new Map<string, SearchResult>();
    documents.forEach((doc) => documentMap.set(doc._id, doc));

    const orderedDocuments = ids
      .map((id) => documentMap.get(id))
      .filter(Boolean) as SearchResult[];

    console.log("📋 FINAL ORDERED RESULTS");
    console.log("Final results count:", orderedDocuments.length);

    return orderedDocuments;
  } catch (error) {
    console.log("❌ GROQ QUERY ERROR:");
    console.error(error);
    throw error;
  }
};

// Enhanced ranking algorithm with boosting and filtering
const applyEnhancedRanking = (
  documents: SearchResult[],
  scores: number[],
  query: string,
  dynamicThreshold: number
): SearchResult[] => {
  console.log("\n🎯 APPLYING ENHANCED RANKING");

  const queryLower = query.toLowerCase().trim();
  const words = query.trim().split(/\s+/);
  const isSingleTerm = words.length === 1;

  // Apply scores and boosting
  const enhancedResults = documents.map((doc, index) => {
    let score = scores[index] || 0;
    const titleLower = (doc.title || "").toLowerCase();
    const metaTitleLower = (doc.metaTitle || "").toLowerCase();
    const metaDescLower = (doc.metaDescription || "").toLowerCase();
    const excerptLower = (doc.excerpt || "").toLowerCase();

    let boostReason = "";

    // Boost overview pages (solutionCategory, page, solution) for single-term queries
    // These pages often contain integration showcases and overviews that match search intent
    if (isSingleTerm && ["solutionCategory", "page", "solution"].includes(doc._type)) {
      score *= SEARCH_CONFIG.OVERVIEW_PAGE_BOOST;
      boostReason = "overview_page_boost";
    }

    // Exact title match (highest boost)
    if (titleLower === queryLower || metaTitleLower === queryLower) {
      score *= SEARCH_CONFIG.EXACT_TITLE_BOOST;
      boostReason = "exact_title_match";
    }
    // Partial title match
    else if (
      titleLower.includes(queryLower) ||
      metaTitleLower.includes(queryLower)
    ) {
      score *= SEARCH_CONFIG.PARTIAL_TITLE_BOOST;
      boostReason = "partial_title_match";
    }
    // Meta description match
    else if (metaDescLower.includes(queryLower)) {
      score *= SEARCH_CONFIG.META_MATCH_BOOST;
      boostReason = "meta_description_match";
    }

    if (isDevelopment() && boostReason) {
      console.log(
        `📈 Boost applied to "${doc.title}": ${boostReason} (${(score * 100).toFixed(1)}%)`
      );
    }

    return {
      ...doc,
      _score: Math.min(1.0, score), // Cap at 100%
    };
  });

  // Filter by dynamic threshold instead of static one
  const filteredResults = enhancedResults.filter(
    (doc) => doc._score >= dynamicThreshold
  );

  console.log(
    `🔍 Filtered ${enhancedResults.length} -> ${filteredResults.length} results (min ${(dynamicThreshold * 100).toFixed(0)}%)`
  );

  // Sort with intelligent tie-breaking
  const sortedResults = filteredResults.sort((a, b) => {
    const scoreDiff = Math.abs(a._score - b._score);

    // If scores are very close, use date as tie-breaker
    if (scoreDiff <= SEARCH_CONFIG.DATE_TIE_THRESHOLD) {
      const dateA = new Date(a.date || 0);
      const dateB = new Date(b.date || 0);

      // Check if either is recent content
      const now = Date.now();
      const daysOldA = (now - dateA.getTime()) / (1000 * 60 * 60 * 24);
      const daysOldB = (now - dateB.getTime()) / (1000 * 60 * 60 * 24);

      if (
        daysOldA < SEARCH_CONFIG.RECENT_DATE_THRESHOLD ||
        daysOldB < SEARCH_CONFIG.RECENT_DATE_THRESHOLD
      ) {
        if (isDevelopment()) {
          console.log(`📅 Date tie-breaker applied: ${a.title} vs ${b.title}`);
        }
        return dateB.getTime() - dateA.getTime(); // Newer first
      }
    }

    // Otherwise sort by score
    return b._score - a._score;
  });

  // Limit final results
  const finalResults = sortedResults.slice(0, SEARCH_CONFIG.MAX_RESULTS);

  if (isDevelopment()) {
    console.log("🏆 Final ranking:");
    finalResults.forEach((doc, index) => {
      console.log(
        `  ${index + 1}. ${doc.title} (${(doc._score * 100).toFixed(1)}%) - ${doc._type}`
      );
    });
  }

  return finalResults;
};

export async function POST(request: NextRequest) {
  console.log("\n" + "=".repeat(60));
  console.log("🔍 NEW SEARCH REQUEST STARTED");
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
    const body = await request.json();

    // Validate input
    const validationResult = SearchSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Input validation failed:", validationResult.error.errors);
      return NextResponse.json(
        {
          error: "Invalid search query. Please check your input and try again.",
        },
        { status: 400 }
      );
    }

    const { query } = validationResult.data;

    console.log("📝 REQUEST DETAILS");
    console.log("Search query:", query);

    // Calculate dynamic threshold based on query characteristics
    const { threshold, queryType } = calculateDynamicThreshold(query);
    
    console.log(`🎯 Query analysis: type="${queryType}", threshold=${(threshold * 100).toFixed(0)}%`);

    // Get document IDs from embeddings index with monitoring
    const { documentIds, scores } = await Monitoring.trackSearch(query, () =>
      getEmbeddingResults(query)
    );

    // Get full document data
    const documents = await getDocuments(documentIds);

    // Add scores and apply enhanced ranking with dynamic threshold
    const resultsWithScores = applyEnhancedRanking(documents, scores, query, threshold);

    // Inject virtual archive page results
    const archivePages = findMatchingArchivePages(query);
    const archiveResults: SearchResult[] = archivePages.map((page) => ({
      _id: page._id,
      _type: page._type,
      title: page.title,
      slug: page.slug,
      excerpt: page.excerpt,
      _score: 0.95, // High score for keyword matches
    }));

    // Merge archive pages with CMS results (archive pages first)
    const mergedResults = [...archiveResults, ...resultsWithScores];

    // Remove duplicates by slug
    const deduplicatedResults = mergedResults.reduce((acc, result) => {
      if (!acc.find((r) => r.slug === result.slug)) {
        acc.push(result);
      }
      return acc;
    }, [] as SearchResult[]);

    // Check if results meet quality standards
    const bestScore = deduplicatedResults[0]?._score || 0;
    const absoluteMinimum = threshold * 0.9; // 90% of threshold as absolute minimum

    // If no results or best result is below absolute minimum, return no-results response
    if (deduplicatedResults.length === 0 || bestScore < absoluteMinimum) {
      console.log(`🚫 No relevant results found. Best score: ${(bestScore * 100).toFixed(1)}%, minimum: ${(absoluteMinimum * 100).toFixed(1)}%`);
      console.log("=".repeat(60));

      const suggestedAction = queryType === 'question' ? 
        'Try browsing our resources section' : 
        queryType === 'single-term' ?
        'Try a more specific search term' :
        'Try adjusting your search terms';

      const response = NextResponse.json({
        results: [],
        query: query,
        totalResults: 0,
        noRelevantResults: true,
        suggestedAction,
        metadata: {
          queryType,
          threshold,
          bestScore,
          absoluteMinimum
        }
      });

      return addRateLimitHeaders(response, RATE_LIMITS.SEARCH, remaining);
    }

    console.log("\n🎉 SEARCH COMPLETED SUCCESSFULLY");
    console.log("Final response count:", deduplicatedResults.length);
    console.log(`Best result score: ${(bestScore * 100).toFixed(1)}%`);
    console.log("=".repeat(60));

    const response = NextResponse.json({
      results: deduplicatedResults,
      query: query,
      totalResults: deduplicatedResults.length,
      metadata: isDevelopment() ? {
        queryType,
        threshold,
        bestScore
      } : undefined
    });

    // Add rate limit headers to successful response
    return addRateLimitHeaders(response, RATE_LIMITS.SEARCH, remaining);
  } catch (error) {
    console.log("\n💥 SEARCH REQUEST FAILED");
    if (isDevelopment()) {
      console.error("Full error details:", error);
    } else {
      console.error("Search request error occurred");
    }
    console.log("=".repeat(60));

    return NextResponse.json(
      {
        error:
          "Search service temporarily unavailable. Please try again later.",
      },
      { status: 500 }
    );
  }
}

import { NextRequest, NextResponse } from "next/server";
import { client } from "@/sanity/lib/client";
import { z } from "zod";

interface ResourceResult {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  publishedAt?: string;
  author?: {
    firstName: string;
    lastName: string;
  };
  isGated?: boolean;
  tags?: string[];
  _score?: number;
}

interface EmbeddingIndexResponse {
  score: number;
  value: {
    documentId: string;
    type: string;
  };
}

const SANITY_PROJECT_ID = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID!;
const SANITY_DATASET = process.env.NEXT_PUBLIC_SANITY_DATASET!;
const SANITY_TOKEN = process.env.SANITY_API_EMBEDDINGS_TOKEN!;
const API_VERSION = "vX";

// Input validation schema
const RelatedResourcesSchema = z.object({
  resourceId: z.string().min(1, "Resource ID is required"),
  title: z.string().min(1, "Title is required"),
  excerpt: z.string().optional(),
  tags: z.array(z.string()).optional(),
  limit: z.number().min(1).max(10).optional().default(5),
});

// Query to get current resource details
const currentResourceQuery = `
  *[_id == $resourceId][0] {
    _id,
    _type,
    title,
    excerpt,
    tags,
    publishedAt
  }
`;

// Query to get full resource details by IDs
const resourcesByIdsQuery = `
  *[_id in $ids] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      title
    ),
    "slug": slug.current,
    "excerpt": select(
      _type == "page" => subheading,
      excerpt
    ),
    publishedAt,
    author-> {
      firstName,
      lastName
    },
    isGated,
    tags
  }
`;

// Fallback query for recent resources
const fallbackResourcesQuery = `
  *[
    (_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] || _type == "page") &&
    _id != $resourceId &&
    defined(slug.current)
  ] | order(publishedAt desc, _updatedAt desc)[0...$limit] {
    _id,
    _type,
    "title": select(
      _type == "page" => name,
      title
    ),
    "slug": slug.current,
    "excerpt": select(
      _type == "page" => subheading,
      excerpt
    ),
    publishedAt,
    author-> {
      firstName,
      lastName
    },
    isGated,
    tags
  }
`;

async function getSemanticallySimilarResources(
  title: string,
  excerpt: string | undefined,
  resourceId: string,
  limit: number
): Promise<{ resources: ResourceResult[]; scores: number[] }> {
  try {
    // Build search query from title and excerpt
    const searchQuery = [title, excerpt].filter(Boolean).join(" ");

    console.log(
      `🔍 Searching for resources similar to: "${searchQuery.slice(0, 100)}..."`
    );

    const embeddingsUrl = `https://${SANITY_PROJECT_ID}.api.sanity.io/${API_VERSION}/embeddings-index/query/${SANITY_DATASET}/main-content-index`;

    const response = await fetch(embeddingsUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${SANITY_TOKEN}`,
        Accept: "application/json",
      },
      body: JSON.stringify({
        query: searchQuery,
        maxResults: limit + 5, // Get extra results to filter out current resource
      }),
    });

    if (!response.ok) {
      console.error(
        `Embeddings API error: ${response.status} ${response.statusText}`
      );
      return { resources: [], scores: [] };
    }

    const embeddingResults =
      (await response.json()) as EmbeddingIndexResponse[];
    console.log(`✅ Found ${embeddingResults.length} embedding matches`);

    // Filter out current resource and extract document IDs
    const filteredResults = embeddingResults
      .filter((result) => result.value.documentId !== resourceId)
      .slice(0, limit);

    const documentIds = filteredResults.map(
      (result) => result.value.documentId
    );
    const scores = filteredResults.map((result) => result.score);

    if (documentIds.length === 0) {
      console.log("⚠️ No similar resources found after filtering");
      return { resources: [], scores: [] };
    }

    // Get full resource details
    const resources = await client.fetch(resourcesByIdsQuery, {
      ids: documentIds,
    });

    // Preserve order from embeddings results
    const resourceMap = new Map<string, ResourceResult>();
    resources.forEach((resource: ResourceResult) =>
      resourceMap.set(resource._id, resource)
    );

    const orderedResources = documentIds
      .map((id) => resourceMap.get(id))
      .filter(Boolean) as ResourceResult[];

    console.log(`✅ Retrieved ${orderedResources.length} related resources`);
    return { resources: orderedResources, scores };
  } catch (error) {
    console.error("Error getting semantically similar resources:", error);
    return { resources: [], scores: [] };
  }
}

async function getTagBasedSimilarResources(
  tags: string[] | undefined,
  resourceId: string,
  limit: number
): Promise<ResourceResult[]> {
  if (!tags || tags.length === 0) {
    return [];
  }

  try {
    console.log(
      `🏷️ Searching for resources with similar tags: ${tags.join(", ")}`
    );

    const tagBasedQuery = `
      *[
        (_type in ["article", "collateral", "caseStudy", "whitepaper", "ebook", "webinar", "event"] || _type == "page") &&
        _id != $resourceId &&
        defined(slug.current) &&
        count(tags[@ in $tags]) > 0
      ] | order(count(tags[@ in $tags]) desc, publishedAt desc)[0...$limit] {
        _id,
        _type,
        "title": select(
          _type == "page" => name,
          title
        ),
        "slug": slug.current,
        "excerpt": select(
          _type == "page" => subheading,
          excerpt
        ),
        publishedAt,
        author-> {
          firstName,
          lastName
        },
        isGated,
        tags
      }
    `;

    const resources = await client.fetch(tagBasedQuery, {
      resourceId,
      tags,
      limit,
    });

    console.log(`✅ Found ${resources.length} tag-based similar resources`);
    return resources;
  } catch (error) {
    console.error("Error getting tag-based similar resources:", error);
    return [];
  }
}

async function getFallbackResources(
  resourceId: string,
  limit: number
): Promise<ResourceResult[]> {
  try {
    console.log(`📄 Getting ${limit} fallback resources`);

    const resources = await client.fetch(fallbackResourcesQuery, {
      resourceId,
      limit,
    });

    console.log(`✅ Found ${resources.length} fallback resources`);
    return resources;
  } catch (error) {
    console.error("Error getting fallback resources:", error);
    return [];
  }
}

export async function POST(request: NextRequest) {
  console.log("\n" + "=".repeat(60));
  console.log("🔗 NEW RELATED RESOURCES REQUEST");
  console.log("=".repeat(60));

  try {
    const body = await request.json();

    // Validate input
    const validationResult = RelatedResourcesSchema.safeParse(body);
    if (!validationResult.success) {
      console.log("❌ Input validation failed:", validationResult.error.errors);
      return NextResponse.json(
        {
          error: "Invalid input",
          details: validationResult.error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        },
        { status: 400 }
      );
    }

    const { resourceId, title, excerpt, tags, limit } = validationResult.data;

    console.log("📝 REQUEST DETAILS");
    console.log("Resource ID:", resourceId);
    console.log("Title:", title);
    console.log("Excerpt:", excerpt?.slice(0, 50) + "..." || "N/A");
    console.log("Tags:", tags || "N/A");
    console.log("Limit:", limit);

    let finalResources: ResourceResult[] = [];
    let method = "fallback";

    // Try semantic search first
    const { resources: semanticResources, scores } =
      await getSemanticallySimilarResources(title, excerpt, resourceId, limit);

    if (semanticResources.length >= Math.ceil(limit * 0.6)) {
      // If we have good semantic matches, use them
      finalResources = semanticResources.slice(0, limit);
      method = "semantic";
    } else {
      // Try tag-based matching
      const tagResources = await getTagBasedSimilarResources(
        tags,
        resourceId,
        limit
      );

      if (tagResources.length > 0) {
        // Combine semantic and tag-based results, avoiding duplicates
        const combinedResources = [...semanticResources];
        const existingIds = new Set(semanticResources.map((r) => r._id));

        for (const tagResource of tagResources) {
          if (
            !existingIds.has(tagResource._id) &&
            combinedResources.length < limit
          ) {
            combinedResources.push(tagResource);
          }
        }

        finalResources = combinedResources.slice(0, limit);
        method = semanticResources.length > 0 ? "semantic+tags" : "tags";
      }
    }

    // Fallback to recent resources if we don't have enough
    if (finalResources.length < limit) {
      const fallbackResources = await getFallbackResources(resourceId, limit);
      const existingIds = new Set(finalResources.map((r) => r._id));

      for (const fallbackResource of fallbackResources) {
        if (
          !existingIds.has(fallbackResource._id) &&
          finalResources.length < limit
        ) {
          finalResources.push(fallbackResource);
        }
      }

      method =
        finalResources.length === fallbackResources.length
          ? "fallback"
          : `${method}+fallback`;
    }

    // Add scores for semantic results
    const resourcesWithScores = finalResources.map((resource, index) => ({
      ...resource,
      _score:
        method.includes("semantic") && scores[index]
          ? scores[index]
          : undefined,
    }));

    const response = {
      resources: resourcesWithScores,
      totalReturned: resourcesWithScores.length,
      method,
      resourceId,
    };

    console.log("\n🎉 RELATED RESOURCES REQUEST COMPLETED");
    console.log("Method used:", method);
    console.log("Resources returned:", resourcesWithScores.length);
    console.log("=".repeat(60));

    return NextResponse.json(response);
  } catch (error) {
    console.log("\n💥 RELATED RESOURCES REQUEST FAILED");
    console.error("Error:", error);
    console.log("=".repeat(60));

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Failed to fetch related resources",
      },
      { status: 500 }
    );
  }
}

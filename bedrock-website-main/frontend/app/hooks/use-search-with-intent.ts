import { useState, useCallback } from "react";
import { setUserIntent } from "@/app/lib/intent-tracking";
import { API_ENDPOINTS } from '@/app/lib/api-endpoints';
import { findMatchingArchivePages } from '@/app/config/archive-pages';

interface SearchResult {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  date?: string;
  _score?: number;
}

interface IntentClassification {
  intentId: string | null;
  confidence: number;
  shouldApply: boolean;
  intentName?: string;
  description?: string;
}

interface SearchWithIntentResult {
  results: SearchResult[];
  query: string;
  totalResults: number;
  intent?: IntentClassification;
}

export const useSearchWithIntent = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const searchWithIntent = useCallback(
    async (query: string): Promise<SearchWithIntentResult> => {
      if (!query.trim()) {
        throw new Error("Query is required");
      }

      setIsLoading(true);
      setError(null);

      try {
        // Run both searches in parallel for better performance
        const [searchResponse, intentResponse] = await Promise.all([
          // Your existing content search
          fetch(API_ENDPOINTS.SEARCH, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query }),
          }),
          // New intent classification
          fetch(API_ENDPOINTS.CLASSIFY_INTENT, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ query }),
          }),
        ]);

        if (!searchResponse.ok) {
          throw new Error(`Search failed: ${searchResponse.statusText}`);
        }

        if (!intentResponse.ok) {
          console.warn(
            "Intent classification failed, continuing with search results"
          );
        }

        const searchData = await searchResponse.json();
        let intentData: IntentClassification | undefined;

        if (intentResponse.ok) {
          intentData = await intentResponse.json();

          // Automatically set intent if confidence is high enough
          if (
            intentData &&
            intentData.shouldApply &&
            intentData.intentId &&
            intentData.intentName
          ) {
            const success = setUserIntent(
              intentData.intentId,
              intentData.intentName,
              intentData.confidence,
              query
            );

            if (success) {
              console.log(
                `🎯 User intent automatically set to: ${intentData.intentId}`
              );
            }
          }
        }

        // Inject virtual archive page results
        const archivePages = findMatchingArchivePages(query);
        const archiveResults: SearchResult[] = archivePages.map((page) => ({
          _id: page._id,
          _type: page._type,
          title: page.title,
          slug: page.slug,
          excerpt: page.excerpt,
          _score: 0.95, // High score for exact keyword matches
        }));

        // Merge archive pages with CMS results
        // Archive pages go first if they match, then CMS results
        const mergedResults = [
          ...archiveResults,
          ...(searchData.results || []),
        ];

        // Remove duplicates (if a page exists in both CMS and archive config)
        const deduplicatedResults = mergedResults.reduce((acc, result) => {
          if (!acc.find((r: SearchResult) => r.slug === result.slug)) {
            acc.push(result);
          }
          return acc;
        }, [] as SearchResult[]);

        return {
          results: deduplicatedResults,
          query: searchData.query || query,
          totalResults: deduplicatedResults.length,
          intent: intentData,
        };
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : "Search failed";
        setError(errorMessage);
        throw err;
      } finally {
        setIsLoading(false);
      }
    },
    []
  );

  return {
    searchWithIntent,
    isLoading,
    error,
  };
};

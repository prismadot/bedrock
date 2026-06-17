"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { API_ENDPOINTS } from "@/app/lib/api-endpoints";
import { isDevelopment } from "@/app/lib/env-utils";

// Configuration constants
const DEFAULT_DEBOUNCE_MS = 300;
const INTENT_FEEDBACK_DURATION_MS = 3000;
const MAX_SUMMARY_RESULTS = 5;
const MAX_INTENT_HISTORY = 10;
const SESSION_DURATION_MS = 24 * 60 * 60 * 1000; // 24 hours

type SearchResult = {
  _id: string;
  _type: string;
  title: string;
  slug: string;
  excerpt?: string;
  date?: string;
  _score?: number;
  metaTitle?: string;
  metaDescription?: string;
  articleType?: string;
  categorySlug?: string; // For solutions: category slug
};

type IntentClassification = {
  intentId: string | null;
  confidence: number;
  shouldApply: boolean;
  intentName?: string;
  description?: string;
};

type SummaryData = {
  summary: {
    text: string;
    confidence: number;
    type: "product" | "technical" | "comparison" | "general" | null;
    shouldDisplay: boolean;
  };
  nextSteps?: Array<{
    text: string;
    link: string;
  }>;
  // Debug information (development only)
  debug?: {
    responseType: {
      selected: string | null;
      confidence: number;
      responseTypeKey: string | null;
      responseTypeLabel: string | null;
      allCandidates: Array<{
        key: string;
        label: string;
        confidence: number;
        matchedPatterns: string[];
        skippedReason?: string;
      }>;
    };
    template: {
      selected: string | null;
      confidence: number;
      matchedPattern: string | null;
      triggeredConditions: string[];
      skippedConditions: string[];
    };
    triggers: {
      evaluated: string[];
      selected: string | null;
    };
    placeholders: {
      query: string;
      topResult: string | null;
      resultCount: number;
      resultTypes: string | null;
    };
    processing: {
      cacheHit: boolean;
      processingTime: number;
      shouldDisplay: boolean;
      fallbackUsed: boolean;
    };
  };
};

type SearchResponse = {
  results: SearchResult[];
  query: string;
  totalResults: number;
  error?: string;
  noRelevantResults?: boolean;
  suggestedAction?: string;
  metadata?: {
    queryType: string;
    threshold: number;
    bestScore: number;
    absoluteMinimum?: number;
  };
};

interface UseAIAssistantOptions {
  debounceMs?: number;
  showIntentFeedback?: boolean;
}

interface UseAIAssistantReturn {
  query: string;
  setQuery: (query: string) => void;
  results: SearchResult[];
  isLoading: boolean;
  error: string | null;
  currentIntent: IntentClassification | null;
  summaryData: SummaryData | null;
  showIntentFeedback: boolean;
  setShowIntentFeedback: (show: boolean) => void;
  clearResults: () => void;
  searchResponse: SearchResponse | null;
}

export function useAIAssistant(
  options: UseAIAssistantOptions = {}
): UseAIAssistantReturn {
  const {
    debounceMs = DEFAULT_DEBOUNCE_MS,
    showIntentFeedback: enableIntentFeedback = false,
  } = options;

  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentIntent, setCurrentIntent] =
    useState<IntentClassification | null>(null);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [showIntentFeedback, setShowIntentFeedback] = useState(false);
  const [searchResponse, setSearchResponse] = useState<SearchResponse | null>(null);

  const intentFeedbackTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Debounce the query
  useEffect(() => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      setDebouncedQuery(query);
    }, debounceMs);

    return () => {
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
      }
    };
  }, [query, debounceMs]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (intentFeedbackTimeoutRef.current) {
        clearTimeout(intentFeedbackTimeoutRef.current);
        intentFeedbackTimeoutRef.current = null;
      }
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
        abortControllerRef.current = null;
      }
      if (debounceTimeoutRef.current) {
        clearTimeout(debounceTimeoutRef.current);
        debounceTimeoutRef.current = null;
      }
    };
  }, []);

  // Perform search and intent classification
  useEffect(() => {
    async function performSearchWithIntent() {
      if (!debouncedQuery.trim()) {
        setResults([]);
        setError(null);
        setCurrentIntent(null);
        setSummaryData(null);
        setSearchResponse(null);
        return;
      }

      // Cancel any existing request
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      // Create new abort controller for this request
      abortControllerRef.current = new AbortController();
      const signal = abortControllerRef.current.signal;

      setIsLoading(true);
      setError(null);

      try {
        // First, perform the search
        const searchResponse = await fetch(API_ENDPOINTS.SEARCH, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ query: debouncedQuery }),
          signal,
        });

        // Handle search results
        if (!searchResponse.ok) {
          throw new Error(`Search failed: ${searchResponse.statusText}`);
        }

        const searchData: SearchResponse = await searchResponse.json();
        if (searchData.error) {
          throw new Error(searchData.error);
        }

        // Store the complete search response
        setSearchResponse(searchData);
        setResults(searchData.results || []);

        // Now run intent classification and summary generation in parallel
        // Both can use the search results
        const [intentResponse, summaryResponse] = await Promise.all([
          fetch(API_ENDPOINTS.CLASSIFY_INTENT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ query: debouncedQuery }),
            signal,
          }),
          fetch(API_ENDPOINTS.SUMMARY, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              query: debouncedQuery,
              searchResults: searchData.results?.slice(0, MAX_SUMMARY_RESULTS), // Send top results
            }),
            signal,
          }),
        ]);

        // Handle intent classification (don't fail search if this fails)
        if (intentResponse.ok) {
          const intentData: IntentClassification = await intentResponse.json();
          setCurrentIntent(intentData);

          // Set intent in localStorage if confidence is high enough and feedback is enabled
          if (
            enableIntentFeedback &&
            intentData.shouldApply &&
            intentData.intentId &&
            intentData.intentName
          ) {
            try {
              const { setUserIntent } = await import(
                "@/app/lib/intent-tracking"
              );
              const success = setUserIntent(
                intentData.intentId,
                intentData.intentName,
                intentData.confidence,
                debouncedQuery
              );

              if (success) {
                console.log(
                  `🎯 Intent set: ${intentData.intentId} (${(intentData.confidence * 100).toFixed(1)}%)`
                );
                setShowIntentFeedback(true);
                // Clear any existing timeout
                if (intentFeedbackTimeoutRef.current) {
                  clearTimeout(intentFeedbackTimeoutRef.current);
                }
                // Hide feedback after 3 seconds
                intentFeedbackTimeoutRef.current = setTimeout(() => {
                  setShowIntentFeedback(false);
                  intentFeedbackTimeoutRef.current = null;
                }, INTENT_FEEDBACK_DURATION_MS);
              }
            } catch (error) {
              console.warn("Could not set user intent:", error);
            }
          }
        } else {
          console.warn(
            "Intent classification failed, continuing with search results"
          );
          setCurrentIntent(null);
        }

        // Handle summary generation (don't fail search if this fails)
        if (summaryResponse.ok) {
          const summaryResponseData: SummaryData = await summaryResponse.json();

          // Debug logging in development
          if (isDevelopment() && summaryResponseData.debug) {
            console.group("🔍 SUMMARY SYSTEM DEBUG");
            console.log(
              "📊 Response Type Analysis:",
              summaryResponseData.debug.responseType
            );
            console.log(
              "📝 Template Processing:",
              summaryResponseData.debug.template
            );
            console.log(
              "🎯 Triggers Evaluated:",
              summaryResponseData.debug.triggers
            );
            console.log(
              "🔧 Placeholders Used:",
              summaryResponseData.debug.placeholders
            );
            console.log(
              "⚡ Processing Stats:",
              summaryResponseData.debug.processing
            );
            console.groupEnd();
          }

          setSummaryData(summaryResponseData);
          console.log(
            "📝 Summary generated:",
            summaryResponseData.summary.shouldDisplay
          );
        } else {
          console.warn(
            "Summary generation failed, continuing with search results"
          );
          setSummaryData(null);
        }
      } catch (err) {
        // Ignore aborted requests (when user types quickly)
        if (err instanceof Error && err.name === "AbortError") {
          console.log("Search request cancelled");
          return;
        }

        console.error("Search error:", err);
        setError(err instanceof Error ? err.message : "Search failed");
        setResults([]);
        setCurrentIntent(null);
        setSummaryData(null);
        setSearchResponse(null);
      } finally {
        setIsLoading(false);
        // Clear abort controller after request completes
        abortControllerRef.current = null;
      }
    }

    performSearchWithIntent();
  }, [debouncedQuery, enableIntentFeedback]);

  const clearResults = useCallback(() => {
    setResults([]);
    setError(null);
    setCurrentIntent(null);
    setSummaryData(null);
    setSearchResponse(null);
    setQuery("");
  }, []);

  return {
    query,
    setQuery,
    results,
    isLoading,
    error,
    currentIntent,
    summaryData,
    showIntentFeedback,
    setShowIntentFeedback,
    clearResults,
    searchResponse,
  };
}

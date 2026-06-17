// @ts-nocheck
"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { SparklesIcon } from "@heroicons/react/24/outline";
import { useAIAssistant } from '@/app/hooks/use-ai-assistant';
import { Heading, HeadingSizeTypes, HeadingTagTypes } from "@/app/partials/heading";
import { Text, TextSizeTypes } from "@/app/partials/text";
import { Button, ButtonColor, ButtonVariant, ButtonType } from "@/app/partials/button";
import { TextInput, InputSizes, InputTypes, LabelPositions } from "@/app/partials/text-input";
import { isDevelopment } from "@/app/lib/env-utils";
import { formatDate } from "@/lib/utils";
import {
    buildResourceUrl,
    buildBlogUrl,
    buildNewsUrl,
    buildWebinarUrl,
    buildEventUrl,
    buildCaseStudyUrl,
    buildPageUrl,
    buildSolutionUrl,
    buildSolutionCategoryUrl
} from "@/app/utils/url-builder";

// Score thresholds for visual indicators
const SCORE_THRESHOLD_HIGH = 0.8;
const SCORE_THRESHOLD_MEDIUM = 0.6;

// UI constants
const MAX_RESULTS_HEIGHT = '60vh';

type SearchResult = {
    _id: string;
    _type: string;
    title: string;
    slug: string;
    excerpt?: string;
    date?: string;
    _score?: number;
    articleType?: string; // For articles: "blog" or "news"
    metaTitle?: string;
    metaDescription?: string;
    categorySlug?: string; // For solutions: category slug
};

interface AIAssistantProps {
    placeholder?: string;
}

export function AIAssistant({ placeholder = "What can I help you with?" }: AIAssistantProps) {
    const {
        query,
        setQuery,
        results,
        isLoading,
        error,
        currentIntent,
        summaryData,
        showIntentFeedback,
        searchResponse,
    } = useAIAssistant({ showIntentFeedback: true });

    const [isResultsOpen, setIsResultsOpen] = useState(false);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const searchRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);

    // Show results when query has content
    useEffect(() => {
        if (query.trim()) {
            setIsResultsOpen(true);
        } else {
            setIsResultsOpen(false);
            setSelectedIndex(-1);
        }
    }, [query]);

    // Close dropdown when clicking outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
                setIsResultsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    // Handle keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (!query.trim() || results.length === 0) return;

        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                setSelectedIndex(prev => prev < results.length - 1 ? prev + 1 : 0);
                break;
            case 'ArrowUp':
                e.preventDefault();
                setSelectedIndex(prev => prev > 0 ? prev - 1 : results.length - 1);
                break;
            case 'Enter':
                e.preventDefault();
                if (selectedIndex >= 0 && selectedIndex < results.length) {
                    window.location.href = getResultUrl(results[selectedIndex]);
                    handleResultClick();
                }
                break;
            case 'Escape':
                e.preventDefault();
                setIsResultsOpen(false);
                setQuery("");
                inputRef.current?.blur();
                break;
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        setSelectedIndex(-1);
    };

    const handleResultClick = () => {
        setIsResultsOpen(false);
        setQuery("");
    };

    const getResultUrl = (result: SearchResult) => {
        switch (result._type) {
            case "article":
                // Route articles based on their articleType
                if (result.articleType === "news") {
                    return buildNewsUrl(result.slug);
                } else if (result.articleType === "blog") {
                    return buildBlogUrl(result.slug);
                } else {
                    // Fallback to blog for articles without articleType
                    return buildBlogUrl(result.slug);
                }

            case "webinar":
                return buildWebinarUrl(result.slug);

            case "event":
                return buildEventUrl(result.slug);

            case "caseStudy":
                return buildCaseStudyUrl(result.slug);

            case "collateral":
            case "whitepaper":
            case "ebook":
                // These are typically resources
                return buildResourceUrl(result.slug);

            case "page":
                return buildPageUrl(result.slug === "/" ? "/" : result.slug);

            case "solution":
                // Solutions need both category and solution slugs
                if (result.categorySlug) {
                    return buildSolutionUrl(result.categorySlug, result.slug);
                } else {
                    console.warn(`Solution ${result.slug} missing category slug, falling back to page`);
                    return buildPageUrl(result.slug);
                }

            case "solutionCategory":
                return buildSolutionCategoryUrl(result.slug);

            default:
                // Fallback to resources for unknown types
                console.warn(`Unknown content type: ${result._type}, falling back to resources`);
                return buildResourceUrl(result.slug);
        }
    };

    const getResultTypeLabel = (result: SearchResult) => {
        if (result._type === 'article') {
            if (result.articleType === 'news') {
                return 'News';
            } else if (result.articleType === 'blog') {
                return 'Blog';
            } else {
                return 'Article';
            }
        }

        const typeLabels: Record<string, string> = {
            'collateral': 'Collateral',
            'caseStudy': 'Case Study',
            'whitepaper': 'Whitepaper',
            'ebook': 'eBook',
            'webinar': 'Webinar',
            'event': 'Event',
            'page': 'Page',
            'solution': 'Solution',
            'solutionCategory': 'Solution Category'
        };
        return typeLabels[result._type] || result._type.charAt(0).toUpperCase() + result._type.slice(1);
    };

    return (
        <div className="bg-brand-tertiary shadow-sm">
            <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-4">
                <div ref={searchRef} className="relative">
                    {/* AI Assistant Input */}
                    <div className="relative">
                        <SparklesIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-brand-primary z-10" />
                        <div className="ai-assistant-input">
                            <TextInput
                                ref={inputRef}
                                id="ai-assistant-search"
                                type={InputTypes.TEXT}
                                placeholder={placeholder}
                                value={query}
                                onChange={handleInputChange}
                                onKeyDown={handleKeyDown}
                                label=" "
                                labelPosition={LabelPositions.FLOATING}
                                size={InputSizes.MD}
                                className="pl-12 pr-4 bg-gray-50 hover:bg-white focus:ring-accent-lime"
                                aria-label="AI Assistant"
                                aria-expanded={isResultsOpen}
                                aria-controls={isResultsOpen ? "ai-results" : undefined}
                            />
                        </div>

                        {/* Loading Indicator */}
                        {isLoading && (
                            <div className="absolute right-4 top-1/2 transform -translate-y-1/2">
                                <div className="w-5 h-5 border-2 border-accent-lime border-t-transparent rounded-full animate-spin"></div>
                            </div>
                        )}
                    </div>

                    {/* AI Results Dropdown */}
                    {isResultsOpen && query.trim() && (
                        <div
                            id="ai-results"
                            className="absolute top-full left-0 right-0 mt-2 bg-white border border-gray-200
                                    rounded-lg shadow-xl overflow-y-auto"
                            style={{ maxHeight: MAX_RESULTS_HEIGHT }}
                        >
                            {/* Intent Classification (Debug + User Feedback) */}
                            {currentIntent && (
                                <>
                                    {/* User-facing intent feedback */}
                                    {isDevelopment() && showIntentFeedback && currentIntent?.shouldApply && (
                                        <div className="p-4 bg-accent-mist/10 border-b border-gray-100">
                                            <div className="flex items-center text-sm text-semantic-success">
                                                <svg className="w-4 h-4 mr-2" fill="currentColor" viewBox="0 0 20 20">
                                                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                                                </svg>
                                                <span>
                                                    We&apos;re showing results for: <strong>{currentIntent?.intentName}</strong>
                                                </span>
                                            </div>
                                        </div>
                                    )}

                                    {/* Development debug info */}
                                    {isDevelopment() && (
                                        <div className="p-3 bg-blue-50 border-b border-blue-100">
                                            <div className="text-xs text-blue-700">
                                                <div>Intent: {currentIntent?.intentName || 'None'}</div>
                                                <div>Confidence: {(currentIntent?.confidence * 100).toFixed(1)}%
                                                    {currentIntent?.shouldApply ? ' ✅' : ' (too low)'}
                                                </div>
                                            </div>
                                        </div>
                                    )}
                                </>
                            )}

                            {/* AI Summary */}
                            {isDevelopment() && summaryData?.summary?.shouldDisplay && (
                                <div className="p-6 bg-gradient-to-br from-accent-mist/5 to-accent-lime/5 border-b">
                                    <div className="space-y-4">
                                        <div className="flex items-start space-x-3">
                                            <div className="flex-1">
                                                <Text size={TextSizeTypes.MEDIUM_BODY} className="text-gray-700" animationPreset="text.fadeIn">
                                                    {summaryData?.summary.text}
                                                </Text>
                                            </div>
                                        </div>

                                        {summaryData?.nextSteps && summaryData?.nextSteps?.length > 0 && (
                                            <div className="flex gap-2 flex-wrap pt-2">
                                                {summaryData?.nextSteps?.map((step, index) => (
                                                    <Button key={index}
                                                        as={ButtonType.LINK}
                                                        href={step.link}
                                                        color={ButtonColor.PRIMARY}
                                                        variant={ButtonVariant.SOLID}
                                                        onClick={handleResultClick}
                                                        className="text-sm"
                                                        animationPreset="button.lift">
                                                        {step.text}
                                                    </Button>
                                                )
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Summary System Debug Info */}
                            {isDevelopment() && summaryData?.debug && (
                                <div className="p-3 bg-purple-50 border-b border-purple-100">
                                    <div className="text-xs text-purple-700 space-y-1">
                                        <div className="font-semibold text-purple-800 mb-2">Summary System Debug</div>

                                        {/* Response Type Info */}
                                        <div>
                                            <strong>Response Type:</strong> {summaryData?.debug?.responseType.selected || 'None'}
                                            ({(summaryData?.debug?.responseType?.confidence * 100).toFixed(1)}%)
                                            {summaryData.summary.shouldDisplay ? ' ✅' : ' (below threshold)'}
                                        </div>

                                        {/* Template Info */}
                                        {summaryData.debug.template.selected && (
                                            <div>
                                                <strong>Template:</strong> {summaryData.debug.template.selected}
                                                ({(summaryData.debug.template.confidence * 100).toFixed(1)}%)
                                            </div>
                                        )}

                                        {/* Processing Stats */}
                                        <div className="flex gap-4 text-xs">
                                            <span>
                                                ⚡ {summaryData.debug.processing.processingTime}ms
                                            </span>
                                            {summaryData.debug.processing.cacheHit && (
                                                <span>📦 Cache Hit</span>
                                            )}
                                            {summaryData.debug.processing.fallbackUsed && (
                                                <span>🔄 Fallback Used</span>
                                            )}
                                        </div>

                                        {/* Triggered Conditions */}
                                        {summaryData.debug.template.triggeredConditions.length > 0 && (
                                            <div>
                                                <strong>Conditions:</strong> {summaryData.debug.template.triggeredConditions.join(', ')}
                                            </div>
                                        )}

                                        {/* All Candidates (collapsed by default) */}
                                        {summaryData.debug.responseType.allCandidates.length > 1 && (
                                            <details className="mt-2">
                                                <summary className="cursor-pointer text-purple-600 hover:text-purple-800">
                                                    All Response Types ({summaryData.debug.responseType.allCandidates.length})
                                                </summary>
                                                <div className="mt-1 pl-4 space-y-1">
                                                    {summaryData.debug.responseType.allCandidates.map((candidate, index) => (
                                                        <div key={candidate.key} className="text-xs">
                                                            <span className={candidate.confidence > 0 ? 'text-green-700' : 'text-gray-500'}>
                                                                {index + 1}. {candidate.label}
                                                                ({(candidate.confidence * 100).toFixed(1)}%)
                                                                {candidate.skippedReason && ` - ${candidate.skippedReason}`}
                                                            </span>
                                                            {candidate.matchedPatterns.length > 0 && (
                                                                <div className="text-xs text-gray-600 ml-4">
                                                                    Patterns: {candidate.matchedPatterns.join(', ')}
                                                                </div>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </details>
                                        )}
                                    </div>
                                </div>
                            )}

                            {error ? (
                                <div className="p-4 text-sm text-semantic-error">
                                    {error}
                                </div>
                            ) : searchResponse?.noRelevantResults ? (
                                <div className="p-8 text-center">
                                    {/* <div className="text-gray-400 mb-2">
                                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div> */}
                                    <Text className="text-gray-600 font-medium" animationPreset="text.fadeIn">
                                        No relevant results found
                                    </Text>
                                    <Text className="text-sm text-gray-500 mt-1" animationPreset="text.fadeIn">
                                        {searchResponse?.suggestedAction || 'Try adjusting your search terms'}
                                    </Text>
                                    {isDevelopment() && searchResponse?.metadata && (
                                        <div className="mt-4 text-xs text-gray-400 font-mono">
                                            <div>Query type: {searchResponse.metadata.queryType}</div>
                                            <div>Threshold: {(searchResponse.metadata.threshold * 100).toFixed(0)}%</div>
                                            <div>Best score: {(searchResponse.metadata.bestScore * 100).toFixed(0)}%</div>
                                        </div>
                                    )}
                                </div>
                            ) : results.length > 0 ? (
                                <>
                                    {/* Results Summary */}
                                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-100">
                                        <div className="flex items-center justify-between text-sm text-gray-600">
                                            <span className="font-medium">
                                                {results.length} {results.length === 1 ? 'result' : 'results'} found
                                            </span>
                                            {isDevelopment() && (
                                                <div className="font-mono text-xs text-right">
                                                    <div>Top: {results[0]?._score ? (results[0]._score * 100).toFixed(1) + '%' : 'N/A'}</div>
                                                    {searchResponse?.metadata && (
                                                        <div className="text-brand-primary">
                                                            {searchResponse.metadata.queryType} ({(searchResponse.metadata.threshold * 100).toFixed(0)}% min)
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </div>

                                    {/* Results List */}
                                    <ul>
                                        {results.map((result, index) => (
                                            <li
                                                key={result._id}
                                                role="option"
                                                aria-selected={index === selectedIndex}
                                            >
                                                <Link
                                                    href={getResultUrl(result)}
                                                    onClick={handleResultClick}
                                                    className={`block px-4 py-3 hover:bg-gray-50 transition-colors
                                                            ${index === selectedIndex ? 'bg-accent-mist/10' : ''}
                                                            ${index !== results.length - 1 ? 'border-b border-gray-100' : ''}`}
                                                >
                                                    <div className="flex items-start justify-between">
                                                        <div className="flex-1 min-w-0">
                                                            <Heading as={HeadingTagTypes.H4} size={HeadingSizeTypes.H6} className="text-gray-900 truncate" animationPreset="text.fadeIn">
                                                                {result.title || 'Untitled'}
                                                            </Heading>
                                                            {result.excerpt && (
                                                                <Text className="mt-1 text-sm text-gray-600 line-clamp-2" animationPreset="text.fadeIn">
                                                                    {result.excerpt}
                                                                </Text>
                                                            )}
                                                            <div className="mt-2 flex items-center gap-3 text-xs text-gray-500">
                                                                <span>{getResultTypeLabel(result)}</span>
                                                                {result.date && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span>{formatDate(result.date)}</span>
                                                                    </>
                                                                )}
                                                                {isDevelopment() && (
                                                                    <>
                                                                        <span>•</span>
                                                                        <span className="font-mono">ID: {result._id.slice(-8)}</span>
                                                                    </>
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* Score Badge */}
                                                        {isDevelopment() && result._score && (
                                                            <div className="ml-4 flex-shrink-0">
                                                                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                                                                                ${result._score > SCORE_THRESHOLD_HIGH ? 'bg-green-100 text-green-800' :
                                                                        result._score > SCORE_THRESHOLD_MEDIUM ? 'bg-yellow-100 text-yellow-800' :
                                                                            'bg-gray-100 text-gray-800'}`}>
                                                                    {(result._score * 100).toFixed(0)}%
                                                                </span>
                                                            </div>
                                                        )}
                                                    </div>
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </>
                            ) : !isLoading && (
                                <div className="p-8 text-center">
                                    <div className="text-gray-400 mb-2">
                                        <svg className="w-12 h-12 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                                                d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                        </svg>
                                    </div>
                                    <Text className="text-gray-600" animationPreset="text.fadeIn">
                                        No results found for &quot;{query}&quot;
                                    </Text>
                                    <Text className="text-sm text-gray-500 mt-1" animationPreset="text.fadeIn">
                                        Try adjusting your search terms
                                    </Text>
                                    {isDevelopment() && currentIntent && (
                                        <Text className="text-xs text-brand-primary mt-2" animationPreset="text.fadeIn">
                                            Intent detected: {currentIntent.intentName || currentIntent.intentId || 'None'}
                                        </Text>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div >
    );
}
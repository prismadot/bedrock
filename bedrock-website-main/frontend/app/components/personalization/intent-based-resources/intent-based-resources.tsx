'use client';

import { useState, useEffect } from 'react';
import Link from "next/link";
import { DateComponent } from "@/app/partials/date";
import { Avatar } from "@/app/partials/avatar";
import { createDataAttribute } from "next-sanity";
import { API_ENDPOINTS, buildApiUrl } from '@/app/lib/api-endpoints';
import { Heading, HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { Text, TextSizeTypes, TextTagTypes } from '@/app/partials/text';
import { isDevelopment } from '@/app/lib/env-utils';

interface ResourceData {
    _id: string;
    _type?: string;
    title: string;
    slug: string;
    excerpt?: string;
    date?: string;
    author?: {
        firstName: string;
        lastName: string;
    };
    resourceType?: string;
    isGated?: boolean;
    _score?: number;
}

interface IntentResourcesResponse {
    resources: ResourceData[];
    isPersonalized: boolean;
    intentId: string | null;
    intentName: string;
    totalReturned: number;
    heading: string;
    subheading: string | null;
}

interface IntentResourcesProps {
    skip: string;
    limit?: number;
    fallbackResources?: ResourceData[];
}

const Resource = ({ resource }: { resource: ResourceData }) => {
    const { _id, title, slug, excerpt, date, author, resourceType, isGated } = resource;

    const attr = _id ? createDataAttribute({
        id: _id,
        type: resourceType || "resource",
        path: "title",
    }) : () => ({});

    return (
        <article
            data-sanity={attr()}
            key={_id}
            className="border rounded-sm p-6 flex flex-col justify-between transition-colors relative"
        >
            <Link
                className="hover:text-brand underline transition-colors"
                href={`/resources/${slug}`}
            >
                <Text as={TextTagTypes.SPAN} className="absolute inset-0 z-10" animationPreset="text.fadeIn" />
            </Link>
            <div>
                <div className="flex items-center gap-2 mb-2">
                    <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="uppercase" animationPreset="text.fadeIn">
                        {resourceType?.replace('-', ' ') || 'Resource'}
                    </Text>
                    {isGated && (
                        <Text as={TextTagTypes.SPAN} size={TextSizeTypes.XSMALL_BODY} className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full" animationPreset="text.fadeIn">
                            🔒 Gated
                        </Text>
                    )}
                </div>
                <Heading className="text-2xl font-bold mb-4 leading-tight" animationPreset="text.slideUp">{title}</Heading>

                <Text className="line-clamp-3 max-w-[70ch]" animationPreset="text.fadeIn">
                    {excerpt}
                </Text>
            </div>
            <div className="flex items-center justify-between mt-6 pt-4 border-t">
                {author && author.firstName && author.lastName && (
                    <div className="flex items-center">
                        <Avatar person={author} small={true} />
                    </div>
                )}
                {date && (
                    <time className="font-mono" dateTime={date}>
                        <DateComponent dateString={date} />
                    </time>
                )}
            </div>
        </article>
    );
};

export function IntentBasedResources({ skip, limit = 2, fallbackResources }: IntentResourcesProps) {
    // Ensure fallbackResources is always an array
    const safeResources = fallbackResources || [];

    const [data, setData] = useState<IntentResourcesResponse>({
        resources: safeResources,
        isPersonalized: false,
        intentId: null,
        intentName: '',
        totalReturned: safeResources.length,
        heading: `Recent Resources (${safeResources.length})`,
        subheading: null
    });
    const [loading, setLoading] = useState(true);
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        async function loadIntentResources() {
            try {
                // Get user intent from localStorage
                let userIntent = null;
                try {
                    const stored = localStorage.getItem('bedrock_user_intent');
                    if (stored) {
                        const intentData = JSON.parse(stored);
                        userIntent = intentData.currentIntent;
                    }
                } catch (error) {
                    console.error('Error reading user intent:', error);
                }

                // Build API URL
                const params: Record<string, string | number> = {
                    skip: skip,
                    limit: limit
                };

                if (userIntent?.intentId) {
                    params.intentId = userIntent.intentId;
                }

                const apiUrl = buildApiUrl(API_ENDPOINTS.INTENT_RESOURCES, params);

                // Fetch resources from API
                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error(`Failed to fetch intent resources: ${response.statusText}`);
                }

                const intentResourcesData: IntentResourcesResponse = await response.json();

                setData(intentResourcesData);
            } catch (error) {
                console.error('Error loading intent resources:', error);
                // Keep fallback data if API fails
            } finally {
                setLoading(false);
            }
        }

        loadIntentResources();
    }, [mounted, skip, limit]);

    // Show loading state during hydration
    if (!mounted) {
        return (
            <div>
                <div className="flex items-center gap-3 mb-2">
                    <Heading size={HeadingSizeTypes.H3} as={HeadingTagTypes.H3} className="" animationPreset="text.slideUp">
                        Recent Resources ({safeResources.length})
                    </Heading>
                </div>
                <div className="pt-6 space-y-6">
                    {safeResources.map((resource) => (
                        <Resource key={resource._id} resource={resource} />
                    ))}
                </div>
            </div>
        );
    }

    return (
        <div>
            {/* Header */}
            <div className="flex items-center gap-3 mb-2">
                <Heading size={HeadingSizeTypes.H3} as={HeadingTagTypes.H3} className="" animationPreset="text.slideUp">
                    {data.heading}
                </Heading>
                {data.isPersonalized && (
                    <span className="px-3 py-1 bg-blue-100 text-blue-700 rounded-full">
                        Personalized
                    </span>
                )}
            </div>

            {/* Subheading */}
            {data.subheading && (
                <Text className="mt-2" animationPreset="text.fadeIn">
                    {data.subheading}
                </Text>
            )}

            {/* Loading State */}
            {loading && (
                <div className="pt-6 space-y-6">
                    {Array.from({ length: limit }).map((_, index) => (
                        <div key={index} className="animate-pulse">
                            <div className="border rounded-sm p-6">
                                <div className="h-6 rounded w-3/4 mb-4"></div>
                                <div className="h-4 rounded w-full mb-2"></div>
                                <div className="h-4 rounded w-2/3"></div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Resources */}
            {!loading && (
                <div className="pt-6 space-y-6">
                    {data.resources.map((resource) => (
                        <Resource key={resource._id} resource={resource} />
                    ))}
                </div>
            )}

            {/* Debug Info (Development Only) */}
            {isDevelopment() && (
                <div className="mt-4 p-3 rounded text-xs">
                    <div>Intent ID: {data.intentId || 'None'}</div>
                    <div>Personalized: {data.isPersonalized ? 'Yes' : 'No'}</div>
                    <div>Resources Returned: {data.totalReturned}</div>
                </div>
            )}
        </div>
    );
}
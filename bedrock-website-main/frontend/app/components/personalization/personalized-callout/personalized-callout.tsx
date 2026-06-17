'use client';

import { useState, useEffect } from 'react';
import { API_ENDPOINTS, buildApiUrl } from '@/app/lib/api-endpoints';
import { Monitoring } from '@/app/lib/monitoring';
import {
    Heading,
    HeadingSizeTypes,
    HeadingTagTypes,
} from '@/app/partials/heading';
import { Section, SectionSizeTypes } from '@/app/partials/section';
import { Container } from '@/app/partials/container';
import { Button, ButtonSize, ButtonType, ButtonColor, ButtonVariant } from '@/app/partials/button';
import { getLinkProps } from '@/app/lib/cta-utils';
import { isDevelopment } from '@/app/lib/env-utils';
import type { QueryLink } from '@/app/components/marketing/callout-section/types';

interface CalloutData {
    _id: string;
    title: string;
    description: string;
    ctaText: string;
    ctaUrl: string;
    secondaryCta?: {
        text: string;
        url: string;
    };
    priority: number;
    targetIntentId?: string;
    targetIntentName?: string;
    analytics?: {
        trackingId?: string;
        conversionGoal?: string;
    };
}

interface CalloutsApiResponse {
    callouts: CalloutData[];
    intentId?: string;
    totalFound: number;
    returned: number;
}

interface UniversalCallout {
    heading?: string | null;
    buttonText?: string | null;
    buttonLink?: QueryLink | null;
}

interface PersonalizedCalloutProps {
    /**
     * Fallback callout to display if no personalized callouts are found
     */
    fallbackCallout?: UniversalCallout;
    /**
     * Maximum number of personalized callouts to fetch
     */
    maxCallouts?: number;
    /**
     * Additional CSS classes
     */
    className?: string;
}

export function PersonalizedCallout({
    fallbackCallout,
    maxCallouts = 1,
    className = '',
}: PersonalizedCalloutProps) {
    const [callouts, setCallouts] = useState<CalloutData[]>([]);
    const [loading, setLoading] = useState(true);
    const [userIntent, setUserIntent] = useState<any>(null);
    const [hasPersonalizedCallouts, setHasPersonalizedCallouts] = useState(false);

    useEffect(() => {
        async function loadCallouts() {
            try {
                // Get user intent from localStorage
                let intent = null;
                if (typeof window !== 'undefined') {
                    try {
                        const stored = localStorage.getItem('bedrock_user_intent');
                        if (stored) {
                            const data = JSON.parse(stored);
                            intent = data.currentIntent;
                            setUserIntent(intent);
                        }
                    } catch (error) {
                        console.error('Error reading user intent:', error);
                    }
                }

                // Build API URL
                const params: Record<string, string | number> = {
                    maxResults: maxCallouts
                };
                if (intent?.intentId) {
                    params.intentId = intent.intentId;
                }

                const apiUrl = buildApiUrl(API_ENDPOINTS.CALLOUTS, params);

                // Fetch callouts from API
                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error(`Failed to fetch callouts: ${response.statusText}`);
                }

                const data: CalloutsApiResponse = await response.json();

                // Check if we got personalized callouts (not fallback ones)
                const isPersonalized = data.callouts.length > 0 && data.intentId !== undefined;
                setHasPersonalizedCallouts(isPersonalized);

                // Track personalization hit when callouts are loaded
                if (data.callouts.length > 0) {
                    Monitoring.trackPersonalizationHit('personalized_callout', data.intentId);
                }

                setCallouts(data.callouts);
            } catch (error) {
                console.error('Error loading callouts:', error);
                setCallouts([]);
                setHasPersonalizedCallouts(false);
            } finally {
                setLoading(false);
            }
        }

        loadCallouts();
    }, [maxCallouts]);

    const handleCTAClick = (callout: CalloutData, isSecondary = false) => {
        const action = isSecondary ? 'secondary_cta' : 'primary_cta';

        // Send to analytics service
        if (typeof window !== 'undefined' && (window as any).gtag) {
            (window as any).gtag('event', 'personalized_callout_click', {
                callout_id: callout._id,
                action_type: action,
                intent_id: userIntent?.intentId,
                conversion_goal: callout.analytics?.conversionGoal,
                is_personalized: hasPersonalizedCallouts,
            });
        }
    };

    // Show loading state - match the exact style of CalloutSection
    if (loading) {
        return (
            <Section size={SectionSizeTypes.LARGE} className={`bg-brand-primary relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen ${className}`}>
                <Container>
                    <div className='text-center py-4 space-y-9 animate-pulse'>
                        <div className="h-10 bg-white/20 rounded w-3/4 mx-auto"></div>
                        <div className="h-12 bg-white/20 rounded w-48 mx-auto"></div>
                    </div>
                </Container>
            </Section>
        );
    }

    // If we have personalized callouts, render them with the EXACT same style as CalloutSection
    if (callouts.length > 0) {
        const callout = callouts[0]; // Take the first (highest priority) callout

        return (
            <Section size={SectionSizeTypes.LARGE} className={`bg-brand-primary relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen ${className}`}>
                <Container>
                    <div className='text-center py-4 space-y-6'>
                        <Heading
                            as={HeadingTagTypes.H2}
                            size={HeadingSizeTypes.H2}
                            className='text-gradient'
                            animationPreset="text.slideUp"
                        >
                            {callout.title}
                        </Heading>

                        {/* Description */}
                        {callout.description && (
                            <p className="text-white/90 text-lg max-w-2xl mx-auto">
                                {callout.description}
                            </p>
                        )}

                        {/* Two CTAs side by side */}
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-3">
                            {/* Primary CTA */}
                            <Button
                                as={ButtonType.LINK}
                                size={ButtonSize.LG}
                                color={ButtonColor.LIGHT}
                                variant={ButtonVariant.SOLID}
                                href={callout.ctaUrl}
                                onClick={() => handleCTAClick(callout)}
                                animationPreset="button.lift"
                            >
                                {callout.ctaText}
                            </Button>

                            {/* Secondary CTA */}
                            {callout.secondaryCta && (
                                <Button
                                    as={ButtonType.LINK}
                                    size={ButtonSize.LG}
                                    color={ButtonColor.LIGHT}
                                    variant={ButtonVariant.OUTLINE}
                                    href={callout.secondaryCta.url}
                                    onClick={() => handleCTAClick(callout, true)}
                                    animationPreset="button.lift"
                                >
                                    {callout.secondaryCta.text}
                                </Button>
                            )}
                        </div>

                        {/* Debug info in development */}
                        {isDevelopment() && (
                            <div className="text-xs text-white/60 mt-4 space-y-1">
                                <div>Showing: Personalized Callout</div>
                                <div>Callout ID: {callout._id}</div>
                                {callout.targetIntentId && (
                                    <div>Target Intent: {callout.targetIntentId}</div>
                                )}
                                {userIntent && (
                                    <div>User Intent: {userIntent.intentId} ({(userIntent.confidence * 100).toFixed(1)}%)</div>
                                )}
                            </div>
                        )}
                    </div>
                </Container>
            </Section>
        );
    }

    // Fall back to universal callout if no personalized callouts
    if (fallbackCallout?.heading && fallbackCallout?.buttonText && fallbackCallout?.buttonLink) {
        return (
            <Section size={SectionSizeTypes.LARGE} className={`bg-brand-primary relative left-1/2 right-1/2 -ml-[50vw] -mr-[50vw] w-screen ${className}`}>
                <Container>
                    <div className='text-center py-4 space-y-9'>
                        <Heading
                            as={HeadingTagTypes.H2}
                            size={HeadingSizeTypes.H2}
                            className='text-gradient'
                            animationPreset="text.slideUp"
                        >
                            {fallbackCallout.heading}
                        </Heading>

                        <Button
                            as={ButtonType.LINK}
                            size={ButtonSize.LG}
                            color={ButtonColor.LIGHT}
                            variant={ButtonVariant.SOLID}
                            {...getLinkProps(fallbackCallout.buttonLink)}
                            animationPreset="button.lift"
                        >
                            {fallbackCallout.buttonText}
                        </Button>

                        {/* Debug info in development */}
                        {isDevelopment() && (
                            <div className="text-xs text-white/60 mt-4">
                                <div>Showing: Fallback Universal Callout</div>
                                {userIntent && (
                                    <div>User Intent: {userIntent.intentId} ({(userIntent.confidence * 100).toFixed(1)}%)</div>
                                )}
                            </div>
                        )}
                    </div>
                </Container>
            </Section>
        );
    }

    // No callout to show
    return null;
}

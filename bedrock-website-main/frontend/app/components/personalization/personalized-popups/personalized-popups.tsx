'use client';

import { useEffect, useState, useRef } from 'react';
import { toast } from 'sonner';
import { API_ENDPOINTS, buildApiUrl } from '@/app/lib/api-endpoints';

interface PopupData {
    _id: string;
    title: string;
    description: string;
    actionText: string;
    actionUrl: string;
    timing: {
        delay: number;
        duration: number;
    };
    cooldown: {
        minutes: number;
        globalCooldown: boolean;
    };
    priority: number;
    targeting: {
        maxShows: number;
        sessionLimit: number;
        intentConfidenceMin: number;
    };
    analytics?: {
        trackingId?: string;
        conversionGoal?: string;
        campaignName?: string;
    };
    design: {
        emoji?: string;
        style: string;
    };
    targetIntentId?: string;
    targetIntentName?: string;
    displayTitle: string;
    cooldownMs: number;
}

interface PopupsApiResponse {
    popups: PopupData[];
    intentId: string;
    intentConfidence: number;
    totalFound: number;
    qualified: number;
    returned: number;
}

const SHOWN_POPUPS_KEY = 'bedrock_shown_popups';
const POPUP_SESSION_KEY = 'bedrock_popup_session';

export function PersonalizedPopups() {
    const [mounted, setMounted] = useState(false);
    const timeoutsRef = useRef<Map<string, NodeJS.Timeout>>(new Map());

    useEffect(() => {
        setMounted(true);
    }, []);

    useEffect(() => {
        if (!mounted) return;

        // Capture ref value at the start of the effect
        const timeouts = timeoutsRef.current;

        const initializePopups = async () => {
            try {
                // Clear any existing timeouts first
                timeouts.forEach(timeout => clearTimeout(timeout));
                timeouts.clear();

                // Get user intent from localStorage
                const { getCurrentUserIntent } = await import('@/app/lib/intent-tracking');
                const currentIntent = getCurrentUserIntent();

                if (!currentIntent) {
                    // console.log('👤 No user intent detected, skipping personalized popups');
                    return;
                }

                // console.log(`🎯 User intent detected: ${currentIntent.intentId} (${(currentIntent.confidence * 100).toFixed(1)}%)`);

                // Fetch popups from Sanity via API
                const apiUrl = buildApiUrl(API_ENDPOINTS.POPUPS, {
                    intentId: currentIntent.intentId,
                    intentConfidence: currentIntent.confidence,
                    maxResults: 10
                });
                // console.log(`🔔 Fetching popups from: ${apiUrl}`);

                const response = await fetch(apiUrl);
                if (!response.ok) {
                    throw new Error(`Failed to fetch popups: ${response.statusText}`);
                }

                const data: PopupsApiResponse = await response.json();
                // console.log(`🔔 Received ${data.returned} qualified popups:`, data);

                if (data.popups.length === 0) {
                    // console.log('📝 No popups found for this intent');
                    return;
                }

                // Get tracking data
                const shownPopups = getShownPopups();
                const sessionData = getSessionData();
                const now = Date.now();

                // Schedule each popup
                data.popups.forEach(popup => {
                    const popupKey = `${currentIntent.intentId}_${popup._id}`;
                    const lastShown = shownPopups[popupKey];
                    const sessionShows = sessionData[popupKey] || 0;

                    // Check various limits
                    const checks = {
                        cooldownPassed: !lastShown || (now - lastShown) >= popup.cooldownMs,
                        underSessionLimit: sessionShows < popup.targeting.sessionLimit,
                        underMaxShows: getPopupShowCount(popupKey) < popup.targeting.maxShows,
                        confidenceOk: currentIntent.confidence >= popup.targeting.intentConfidenceMin,
                    };

                    // console.log(`🔍 Popup ${popup._id} checks:`, checks);

                    // Skip if any check fails
                    if (!Object.values(checks).every(Boolean)) {
                        // console.log(`⏭️ Skipping popup ${popup._id} due to failed checks`);
                        return;
                    }

                    // Schedule the popup
                    const timeout = setTimeout(() => {
                        showPersonalizedPopup(popup, currentIntent.intentId);
                        markPopupAsShown(popupKey);
                        incrementSessionCount(popupKey);
                        // Remove from active timeouts after execution
                        timeouts.delete(popupKey);
                    }, popup.timing.delay * 1000);

                    timeouts.set(popupKey, timeout);
                    // console.log(`⏱️ Scheduled popup "${popup.title}" for ${popup.timing.delay}s`);
                });

            } catch (error) {
                console.error('Error initializing personalized popups:', error);
            }
        };

        initializePopups();

        // Cleanup timeouts on unmount or dependency change
        return () => {
            timeouts.forEach(timeout => clearTimeout(timeout));
            timeouts.clear();
        };
    }, [mounted]);

    return null; // This component doesn't render anything visible
}

function showPersonalizedPopup(popup: PopupData, intentId: string) {
    // Determine toast style based on popup design
    const toastOptions: any = {
        description: popup.description,
        duration: popup.timing.duration * 1000,
        action: {
            label: popup.actionText,
            onClick: () => {
                // Track the click
                // console.log(`📊 Popup clicked: ${intentId}_${popup._id}`);

                // Navigate to the URL
                window.open(popup.actionUrl, '_blank');

                // Track analytics
                trackPopupInteraction(popup, intentId, 'click');
            },
        },
        onDismiss: () => {
            // console.log(`❌ Popup dismissed: ${intentId}_${popup._id}`);
            trackPopupInteraction(popup, intentId, 'dismiss');
        }
    };

    // Apply design styling
    switch (popup.design.style) {
        case 'success':
            toastOptions.className = 'border-green-200';
            break;
        case 'info':
            toastOptions.className = 'border-blue-200 bg-blue-50';
            break;
        case 'warning':
            toastOptions.className = 'border-orange-200';
            break;
        default:
            // Use default Sonner styling
            break;
    }

    // Show the toast
    toast(popup.displayTitle, toastOptions);

    // console.log(`🎉 Showed personalized popup: ${popup.title} for intent: ${intentId}`);

    // Track display event
    trackPopupInteraction(popup, intentId, 'display');
}

function trackPopupInteraction(popup: PopupData, intentId: string, action: 'display' | 'click' | 'dismiss') {
    // Console logging for debugging
    console.log(`📊 Popup ${action}:`, {
        popupId: popup._id,
        intentId,
        trackingId: popup.analytics?.trackingId,
        campaignName: popup.analytics?.campaignName,
    });

    // Google Analytics tracking
    if (typeof window !== 'undefined' && (window as any).gtag) {
        (window as any).gtag('event', `popup_${action}`, {
            popup_id: popup._id,
            intent_id: intentId,
            tracking_id: popup.analytics?.trackingId,
            campaign_name: popup.analytics?.campaignName,
            conversion_goal: popup.analytics?.conversionGoal,
            popup_url: action === 'click' ? popup.actionUrl : undefined,
        });
    }

    // Custom analytics service (add your own here)
    // analytics.track(`popup_${action}`, { ... });
}

function getShownPopups(): Record<string, number> {
    if (typeof window === 'undefined') return {};

    try {
        const stored = localStorage.getItem(SHOWN_POPUPS_KEY);
        return stored ? JSON.parse(stored) : {};
    } catch (error) {
        console.error('Error reading shown popups:', error);
        return {};
    }
}

function markPopupAsShown(popupKey: string) {
    if (typeof window === 'undefined') return;

    try {
        const shownPopups = getShownPopups();
        shownPopups[popupKey] = Date.now();
        localStorage.setItem(SHOWN_POPUPS_KEY, JSON.stringify(shownPopups));
    } catch (error) {
        console.error('Error marking popup as shown:', error);
    }
}

function getSessionData(): Record<string, number> {
    if (typeof window === 'undefined') return {};

    try {
        const stored = sessionStorage.getItem(POPUP_SESSION_KEY);
        return stored ? JSON.parse(stored) : {};
    } catch (error) {
        console.error('Error reading session data:', error);
        return {};
    }
}

function incrementSessionCount(popupKey: string) {
    if (typeof window === 'undefined') return;

    try {
        const sessionData = getSessionData();
        sessionData[popupKey] = (sessionData[popupKey] || 0) + 1;
        sessionStorage.setItem(POPUP_SESSION_KEY, JSON.stringify(sessionData));
    } catch (error) {
        console.error('Error updating session count:', error);
    }
}

function getPopupShowCount(popupKey: string): number {
    // For now, use a simple localStorage counter
    // In production, you might want to use a more sophisticated tracking system
    if (typeof window === 'undefined') return 0;

    try {
        const key = `popup_count_${popupKey}`;
        const count = localStorage.getItem(key);
        return count ? parseInt(count, 10) : 0;
    } catch (error) {
        console.error('Error reading popup count:', error);
        return 0;
    }
}
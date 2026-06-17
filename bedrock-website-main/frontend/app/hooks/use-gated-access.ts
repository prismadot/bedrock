'use client';

import { useState, useEffect } from 'react';
import { API_ENDPOINTS } from '@/app/lib/api-endpoints';
import { getHubSpotTrackingCookie } from '@/app/lib/cookies';

interface UseGatedAccessOptions {
  onSuccess?: () => void;
}

interface UseGatedAccessReturn {
  hasAccess: boolean;
  isLoading: boolean;
  isSubmitting: boolean;
  error: string | null;
  successMessage: string | null;
  submitForm: (formData: Record<string, string>, form: any) => Promise<void>;
  resetStatus: () => void;
}

/**
 * Custom hook for managing gated content access
 * Handles localStorage persistence, form submission, and cross-component synchronization
 */
export function useGatedAccess(
  resourceId: string,
  isGated: boolean = false,
  options: UseGatedAccessOptions = {}
): UseGatedAccessReturn {
  const [hasAccess, setHasAccess] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    // If not gated, always has access
    if (!isGated) {
      setHasAccess(true);
      setIsLoading(false);
      return;
    }

    // Check if user has already accessed this resource
    const accessKey = `bedrock_resource_access_${resourceId}`;
    const hasStoredAccess = localStorage.getItem(accessKey);
    
    if (hasStoredAccess) {
      setHasAccess(true);
    }
    
    setIsLoading(false);

    // Listen for access granted events from other components
    const handleAccessGranted = (event: CustomEvent) => {
      if (event.detail?.resourceId === resourceId) {
        setHasAccess(true);
        setError(null);
        setSuccessMessage(null);
      }
    };

    window.addEventListener('gatedContentAccess', handleAccessGranted as EventListener);

    return () => {
      window.removeEventListener('gatedContentAccess', handleAccessGranted as EventListener);
    };
  }, [resourceId, isGated]);

  const submitForm = async (formData: Record<string, string>, form: any) => {
    if (!form?.hubspotFormId) {
      setError('Form configuration is missing');
      return;
    }

    setIsSubmitting(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const hubspotCookie = getHubSpotTrackingCookie();
      
      const submissionData = {
        formId: form.hubspotFormId,
        fields: Object.entries(formData).map(([name, value]) => ({
          name,
          value,
        })),
        context: {
          pageUri: window.location.href,
          pageName: document.title,
          ...(hubspotCookie && hubspotCookie.trim() !== '' && { hutk: hubspotCookie }),
        },
      };

      const response = await fetch(API_ENDPOINTS.HUBSPOT_SUBMIT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(submissionData),
      });

      if (response.ok) {
        // Store access in localStorage
        const accessKey = `bedrock_resource_access_${resourceId}`;
        localStorage.setItem(accessKey, new Date().toISOString());

        setSuccessMessage('Thank you! Your request has been processed successfully.');
        setError(null);

        // Brief delay before showing content for better UX
        setTimeout(() => {
          setHasAccess(true);
          options.onSuccess?.();
          
          // Dispatch custom event to sync with other components
          window.dispatchEvent(new CustomEvent('gatedContentAccess', {
            detail: { resourceId }
          }));
        }, 1500);
      } else {
        throw new Error('Failed to submit form');
      }
    } catch (error) {
      console.error('Error submitting form:', error);
      setError(
        error instanceof Error
          ? error.message.includes('Failed to submit')
            ? 'Unable to process your request. Please try again or contact support.'
            : error.message
          : 'An unexpected error occurred. Please try again.'
      );
      
      // Clear error after 5 seconds
      setTimeout(() => setError(null), 5000);
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetStatus = () => {
    setError(null);
    setSuccessMessage(null);
  };

  return {
    hasAccess,
    isLoading,
    isSubmitting,
    error,
    successMessage,
    submitForm,
    resetStatus,
  };
}
'use client';

import React, { Component, ReactNode } from 'react';
import { Heading } from '@/app/partials/heading/heading';
import { Text } from '@/app/partials/text/text';
import { HeadingSizeTypes, HeadingTagTypes } from '@/app/partials/heading';
import { TextSizeTypes } from '@/app/partials/text/types';
import { isDevelopment } from '@/app/lib/env-utils';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
  onError?: (error: Error, errorInfo: React.ErrorInfo) => void;
  featureName?: string;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // Log the error to an error reporting service
    console.error(`Error in ${this.props.featureName || 'component'}:`, error, errorInfo);

    // Call optional error handler
    if (this.props.onError) {
      this.props.onError(error, errorInfo);
    }

    // In development, you might want to log more details
    if (isDevelopment()) {
      console.group(`🚨 Error Boundary: ${this.props.featureName || 'Unknown Component'}`);
      console.error('Error:', error);
      console.error('Error Info:', errorInfo);
      console.error('Component Stack:', errorInfo.componentStack);
      console.groupEnd();
    }
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      if (this.props.fallback) {
        return this.props.fallback;
      }

      // Default fallback UI
      return (
        <div className="p-4 bg-semantic-warning border border-semantic-warning rounded-lg">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 text-semantic-warning mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
              />
            </svg>
            <div>
              <Heading as={HeadingTagTypes.H3} size={HeadingSizeTypes.H3} className="text-semantic-warning" animationPreset="text.fadeIn">
                {this.props.featureName || 'Feature'} temporarily unavailable
              </Heading>
              <Text size={TextSizeTypes.SMALL_BODY} className="text-semantic-warning mt-1" animationPreset="text.fadeIn">
                We&apos;re working to restore this feature. Please refresh the page or try again later.
              </Text>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;

// Specialized error boundaries for different features
export function PersonalizationErrorBoundary({
  children,
  onError
}: {
  children: ReactNode;
  onError?: (error: Error) => void;
}) {
  return (
    <ErrorBoundary
      featureName="Personalization"
      onError={(error, errorInfo) => {
        // Track personalization errors specifically
        console.warn('Personalization feature failed, falling back to default experience');
        onError?.(error);
      }}
      fallback={null} // Silent failure for personalization features
    >
      {children}
    </ErrorBoundary>
  );
}

export function SearchErrorBoundary({
  children,
  onError
}: {
  children: ReactNode;
  onError?: (error: Error) => void;
}) {
  return (
    <ErrorBoundary
      featureName="Search"
      onError={(error, errorInfo) => {
        console.error('Search feature failed');
        onError?.(error);
      }}
      fallback={
        <div className="p-4 border border-semantic-error rounded-lg">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 text-semantic-error mr-2"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
              />
            </svg>
            <div>
              <Heading as={HeadingTagTypes.H3} size={HeadingSizeTypes.H3} className="text-semantic-error" animationPreset="text.fadeIn">
                Search temporarily unavailable
              </Heading>
              <Text size={TextSizeTypes.SMALL_BODY} className="text-semantic-error mt-1" animationPreset="text.fadeIn">
                Please try refreshing the page or use the navigation menu.
              </Text>
            </div>
          </div>
        </div>
      }
    >
      {children}
    </ErrorBoundary>
  );
}

export function RecommendationErrorBoundary({
  children,
  fallbackContent
}: {
  children: ReactNode;
  fallbackContent?: ReactNode;
}) {
  return (
    <ErrorBoundary
      featureName="Content Recommendations"
      fallback={fallbackContent || null} // Show fallback content or nothing
    >
      {children}
    </ErrorBoundary>
  );
}
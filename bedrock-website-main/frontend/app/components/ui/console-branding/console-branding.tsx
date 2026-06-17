'use client';

import { useEffect } from 'react';
import { displayBedrockConsole } from '@/app/lib/console-branding';
import { isProduction } from '@/app/lib/env-utils';

/**
 * Client-side component that displays Bedrock branding in the browser console
 * This runs only once when the app loads
 */
export function ConsoleBranding() {
  useEffect(() => {
    // Only run in production or when NEXT_PUBLIC_SHOW_CONSOLE_BRANDING is set
    const shouldShowBranding =
      isProduction() ||
      process.env.NEXT_PUBLIC_SHOW_CONSOLE_BRANDING === 'true';

    if (shouldShowBranding && typeof window !== 'undefined') {
      // Small delay to ensure console is ready
      setTimeout(() => {
        displayBedrockConsole();
      }, 100);
    }
  }, []);

  // This component renders nothing visible
  return null;
}
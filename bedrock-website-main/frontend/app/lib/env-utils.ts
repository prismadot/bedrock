/**
 * Environment utility functions
 */

/**
 * Check if the application is running in development mode
 * This includes local development and all non-production deployments (staging, previews)
 * Uses NEXT_PUBLIC environment variables for client-side access
 * @returns true if NEXT_PUBLIC_VERCEL_ENV is not 'production' (covers development, preview, and local)
 */
export function isDevelopment(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV !== "production";
}

/**
 * Check if the application is running in production mode
 * @returns true if NEXT_PUBLIC_VERCEL_ENV is 'production'
 */
export function isProduction(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV === "production";
}

/**
 * Check if the application is running in preview mode (Vercel preview deployments)
 * @returns true if NEXT_PUBLIC_VERCEL_ENV is 'preview'
 */
export function isPreview(): boolean {
  return process.env.NEXT_PUBLIC_VERCEL_ENV === "preview";
}

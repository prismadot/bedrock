'use client';

/**
 * Client-side Lottie data fetcher that properly resolves Sanity file assets
 * Based on the pattern from the example but adapted for client-side use
 */
export async function fetchLottieData(assetRef: string): Promise<any | null> {
  if (!assetRef) return null;

  try {
    const apiUrl = `/api/lottie-asset?assetRef=${encodeURIComponent(assetRef)}`;
    const response = await fetch(apiUrl);
    
    if (!response.ok) return null;

    const result = await response.json();
    
    if (!result.success || !result.data) return null;

    return result.data;

  } catch (error) {
    console.error('Error loading Lottie animation:', error);
    return null;
  }
}

/**
 * Fallback client-side fetcher using direct URL construction
 * This is kept as a backup in case the Sanity fetch approach fails
 */
export async function fetchLottieDataDirect(assetRef: string): Promise<any | null> {
  if (!assetRef) return null;

  try {
    const [_file, id, extension] = assetRef.split('-');
    const url = `https://cdn.sanity.io/files/${process.env.NEXT_PUBLIC_SANITY_PROJECT_ID}/${process.env.NEXT_PUBLIC_SANITY_DATASET}/${id}.${extension}`;
    
    const response = await fetch(url);
    
    if (!response.ok) return null;
    
    const data = await response.json();
    
    // Validate Lottie structure
    if (!data || !data.layers || !Array.isArray(data.layers)) {
      return null;
    }

    return data;
  } catch (error) {
    console.error('Direct fetch error:', error);
    return null;
  }
}
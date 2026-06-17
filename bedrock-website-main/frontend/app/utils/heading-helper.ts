/**
 * Heading utilities
 * Helper functions for determining appropriate heading sizes
 */

import { HeadingSizeTypes } from "@/app/partials/heading";

/**
 * Determines the appropriate heading size based on title length
 * Long titles get a smaller size to maintain readability
 *
 * @param title - The heading text
 * @param defaultSize - The default heading size (defaults to H1)
 * @param characterThreshold - Character count threshold for using smaller size (defaults to 80)
 * @returns HeadingSizeTypes enum value
 */
export function getResponsiveHeadingSize(
  title: string | null | undefined,
  defaultSize: HeadingSizeTypes = HeadingSizeTypes.H1,
  characterThreshold: number = 60
): HeadingSizeTypes {
  if (!title) return defaultSize;

  const titleLength = title.length;

  // If title exceeds threshold, use one size smaller
  if (titleLength > characterThreshold) {
    // Map to one size smaller
    const sizeMap: Record<HeadingSizeTypes, HeadingSizeTypes> = {
      [HeadingSizeTypes.H1]: HeadingSizeTypes.H2,
      [HeadingSizeTypes.H2]: HeadingSizeTypes.H3,
      [HeadingSizeTypes.H3]: HeadingSizeTypes.H4,
      [HeadingSizeTypes.H4]: HeadingSizeTypes.H5,
      [HeadingSizeTypes.H5]: HeadingSizeTypes.H6,
      [HeadingSizeTypes.H6]: HeadingSizeTypes.H6, // Can't go smaller
    };

    return sizeMap[defaultSize];
  }

  return defaultSize;
}

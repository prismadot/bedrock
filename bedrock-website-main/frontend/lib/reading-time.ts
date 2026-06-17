/**
 * Calculate reading time for content
 * Based on average reading speed of 200 words per minute
 */

export interface ReadingTimeResult {
  text: string;
  minutes: number;
  time: number;
  words: number;
}

export function calculateReadingTime(
  content: string | any[],
  wordsPerMinute: number = 200
): ReadingTimeResult {
  let wordCount = 0;

  if (typeof content === 'string') {
    // Simple string content
    wordCount = countWordsInString(content);
  } else if (Array.isArray(content)) {
    // Portable Text content (Sanity block content)
    wordCount = countWordsInPortableText(content);
  }

  const minutes = Math.ceil(wordCount / wordsPerMinute);
  const displayMinutes = minutes === 0 ? 1 : minutes;

  return {
    text: `${displayMinutes} min read`,
    minutes: displayMinutes,
    time: displayMinutes * 60 * 1000, // in milliseconds
    words: wordCount,
  };
}

/**
 * Count words in a simple string
 */
function countWordsInString(text: string): number {
  if (!text || typeof text !== 'string') return 0;
  
  return text
    .trim()
    .split(/\s+/)
    .filter(word => word.length > 0).length;
}

/**
 * Count words in Portable Text (Sanity block content)
 */
function countWordsInPortableText(blocks: any[]): number {
  if (!Array.isArray(blocks)) return 0;

  let wordCount = 0;

  for (const block of blocks) {
    if (block._type === 'block' && block.children) {
      // Handle text blocks
      for (const child of block.children) {
        if (child._type === 'span' && child.text) {
          wordCount += countWordsInString(child.text);
        }
      }
    } else if (block._type === 'image') {
      // Images don't contribute to reading time
      continue;
    } else if (typeof block === 'string') {
      // Handle simple string blocks
      wordCount += countWordsInString(block);
    }
  }

  return wordCount;
}

/**
 * Get reading time text with fallback
 */
export function getReadingTimeText(
  content: string | any[],
  fallback: string = '1 min read'
): string {
  try {
    const result = calculateReadingTime(content);
    return result.text;
  } catch (error) {
    console.warn('Error calculating reading time:', error);
    return fallback;
  }
}
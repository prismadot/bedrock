/**
 * Helper function to create URL-friendly slugs from text
 * Converts text to lowercase, removes special characters, and replaces spaces with hyphens
 * 
 * @param text - The text to convert to a slug
 * @returns A URL-friendly slug string
 * 
 * @example
 * slugify("Hello World!") // "hello-world"
 * slugify("Data & Analytics") // "data-analytics"
 * slugify("Multi-Factor Authentication") // "multi-factor-authentication"
 */
export function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/\s+/g, '-') // Replace spaces with hyphens
    .replace(/--+/g, '-') // Replace multiple hyphens with single
    .trim();
}
/**
 * Joins an author's title and company into a single attribution line, e.g.
 * "CTO, Acme". Each part is optional, so the comma is only added when both are
 * present — preventing stray leading/trailing commas when a field is missing.
 */
export function formatAuthorRole(title?: string, company?: string): string {
  return [title, company].filter(Boolean).join(', ');
}

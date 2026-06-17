/**
 * Date formatting utilities
 * Provides consistent date formatting across the application
 */

import { format, parseISO } from 'date-fns';

/**
 * Format a date string or Date object to a readable format
 * @param date - ISO date string or Date object
 * @param formatString - Optional date-fns format string (defaults to 'MMM d, yyyy')
 * @returns Formatted date string
 */
export function formatDate(
  date: string | Date | null | undefined,
  formatString: string = 'MMM d, yyyy'
): string {
  if (!date) return '';

  try {
    const dateObj = typeof date === 'string' ? parseISO(date) : date;
    return format(dateObj, formatString);
  } catch (error) {
    console.error('Error formatting date:', error);
    return '';
  }
}

/**
 * Format a date to a long format (e.g., "January 15, 2024")
 */
export function formatDateLong(date: string | Date | null | undefined): string {
  return formatDate(date, 'MMMM d, yyyy');
}

/**
 * Format a date to a short format (e.g., "Jan 15, 2024")
 */
export function formatDateShort(date: string | Date | null | undefined): string {
  return formatDate(date, 'MMM d, yyyy');
}

/**
 * Format a date with time (e.g., "Jan 15, 2024 at 3:30 PM")
 */
export function formatDateTime(date: string | Date | null | undefined): string {
  return formatDate(date, 'MMM d, yyyy \'at\' h:mm a');
}

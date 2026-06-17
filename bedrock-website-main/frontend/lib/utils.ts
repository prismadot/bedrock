export function formatDate(dateString: string, includeTime = false): string {
  const date = new Date(dateString);

  const options: Intl.DateTimeFormatOptions = {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "America/Los_Angeles", // Always display dates in Pacific Time
    ...(includeTime && {
      hour: "numeric",
      minute: "2-digit",
      timeZoneName: "short",
    }),
  };

  return date.toLocaleDateString("en-US", options);
}

export function cn(...classes: (string | undefined | null | false)[]): string {
  return classes.filter(Boolean).join(" ");
}

// URL validation function for security
export const isValidDownloadUrl = (url: string): boolean => {
  try {
    const parsedUrl = new URL(url);
    // Only allow HTTPS URLs and specific trusted domains
    return (
      parsedUrl.protocol === "https:" &&
      (parsedUrl.hostname.endsWith(".sanity.io") || // Sanity CDN
        parsedUrl.hostname.endsWith(".amazonaws.com") || // AWS S3
        parsedUrl.hostname.endsWith(".cloudfront.net")) // CloudFront CDN
    );
  } catch {
    return false;
  }
};

// Helper function to create URL-friendly slugs from text
export function createSlug(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "") // Remove special characters
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/--+/g, "-") // Replace multiple hyphens with single
    .trim();
}

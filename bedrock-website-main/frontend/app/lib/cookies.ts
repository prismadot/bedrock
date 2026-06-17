/**
 * Cookie utility functions
 */

/**
 * Get a cookie value by name
 * @param name - The cookie name to retrieve
 * @returns The cookie value or null if not found
 */
export const getCookieValue = (name: string): string | null => {
  if (typeof document === 'undefined') return null;
  
  const value = `; ${document.cookie}`;
  const parts = value.split(`; ${name}=`);
  if (parts.length === 2) {
    const cookieValue = parts.pop()?.split(';').shift();
    return cookieValue && cookieValue.trim() !== '' ? cookieValue : null;
  }
  return null;
};

/**
 * Set a cookie with optional expiration and other attributes
 * @param name - Cookie name
 * @param value - Cookie value
 * @param options - Cookie options (expires, path, domain, secure, sameSite)
 */
export const setCookie = (
  name: string, 
  value: string, 
  options: {
    expires?: Date;
    maxAge?: number;
    path?: string;
    domain?: string;
    secure?: boolean;
    sameSite?: 'Strict' | 'Lax' | 'None';
  } = {}
): void => {
  if (typeof document === 'undefined') return;

  let cookieString = `${name}=${encodeURIComponent(value)}`;

  if (options.expires) {
    cookieString += `; expires=${options.expires.toUTCString()}`;
  }

  if (options.maxAge) {
    cookieString += `; max-age=${options.maxAge}`;
  }

  if (options.path) {
    cookieString += `; path=${options.path}`;
  }

  if (options.domain) {
    cookieString += `; domain=${options.domain}`;
  }

  if (options.secure) {
    cookieString += `; secure`;
  }

  if (options.sameSite) {
    cookieString += `; samesite=${options.sameSite}`;
  }

  document.cookie = cookieString;
};

/**
 * Delete a cookie by setting its expiration to the past
 * @param name - Cookie name to delete
 * @param path - Cookie path (should match the path used when setting)
 * @param domain - Cookie domain (should match the domain used when setting)
 */
export const deleteCookie = (name: string, path = '/', domain?: string): void => {
  setCookie(name, '', {
    expires: new Date(0),
    path,
    domain
  });
};

/**
 * Get the HubSpot tracking cookie (HubSpot User Token) value
 * @returns The HubSpot User Token value or null if not found
 */
export const getHubSpotTrackingCookie = (): string | null => {
  // cSpell:ignore hubspotutk
  return getCookieValue('hubspotutk');
};
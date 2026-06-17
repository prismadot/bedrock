/**
 * Simple in-memory rate limiter for API endpoints
 * 
 * This provides basic protection against abuse while maintaining good UX.
 * For production scale, consider using Redis or a dedicated rate limiting service.
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
  lastRequest: number;
}

class RateLimiter {
  private store = new Map<string, RateLimitEntry>();
  private readonly cleanupInterval: NodeJS.Timeout;

  constructor() {
    // Clean up expired entries every 5 minutes
    this.cleanupInterval = setInterval(() => {
      this.cleanup();
    }, 5 * 60 * 1000);
  }

  private cleanup() {
    const now = Date.now();
    for (const [key, entry] of this.store.entries()) {
      if (now > entry.resetTime) {
        this.store.delete(key);
      }
    }
  }

  private getClientId(request: Request): string {
    // Try to get IP from various headers (Vercel, Cloudflare, etc.)
    const forwarded = request.headers.get('x-forwarded-for');
    const realIp = request.headers.get('x-real-ip');
    const cfConnectingIp = request.headers.get('cf-connecting-ip');
    
    const ip = forwarded?.split(',')[0] || realIp || cfConnectingIp || 'unknown';
    
    // Include user agent as additional identifier
    const userAgent = request.headers.get('user-agent') || '';
    const userAgentHash = userAgent.slice(0, 50); // First 50 chars to avoid huge keys
    
    return `${ip}:${userAgentHash}`;
  }

  /**
   * Check if request should be rate limited
   * @param request The incoming request
   * @param limit Maximum requests allowed
   * @param windowMs Time window in milliseconds
   * @returns Object with isAllowed boolean and remaining count
   */
  checkLimit(
    request: Request, 
    limit: number, 
    windowMs: number
  ): { isAllowed: boolean; remaining: number; resetTime: number } {
    const clientId = this.getClientId(request);
    const now = Date.now();
    const resetTime = now + windowMs;

    const entry = this.store.get(clientId);

    if (!entry || now > entry.resetTime) {
      // First request or window expired - create new entry
      this.store.set(clientId, {
        count: 1,
        resetTime,
        lastRequest: now
      });
      
      return {
        isAllowed: true,
        remaining: limit - 1,
        resetTime
      };
    }

    // Increment counter
    entry.count++;
    entry.lastRequest = now;

    if (entry.count > limit) {
      return {
        isAllowed: false,
        remaining: 0,
        resetTime: entry.resetTime
      };
    }

    return {
      isAllowed: true,
      remaining: limit - entry.count,
      resetTime: entry.resetTime
    };
  }

  /**
   * Add rate limiting headers to response
   */
  addHeaders(
    response: Response, 
    limit: number, 
    remaining: number, 
    resetTime: number
  ): Response {
    const headers = new Headers(response.headers);
    headers.set('X-RateLimit-Limit', limit.toString());
    headers.set('X-RateLimit-Remaining', remaining.toString());
    headers.set('X-RateLimit-Reset', Math.ceil(resetTime / 1000).toString());
    
    return new Response(response.body, {
      status: response.status,
      statusText: response.statusText,
      headers
    });
  }

  destroy() {
    clearInterval(this.cleanupInterval);
    this.store.clear();
  }
}

// Global rate limiter instance
const rateLimiter = new RateLimiter();

// Rate limiting configurations for different endpoints
export const RATE_LIMITS = {
  SEARCH: { limit: 30, windowMs: 60 * 1000 }, // 30 requests per minute
  INTENT_CLASSIFY: { limit: 30, windowMs: 60 * 1000 }, // 30 requests per minute  
  HUBSPOT_SUBMIT: { limit: 5, windowMs: 60 * 1000 }, // 5 form submissions per minute
  GENERAL: { limit: 60, windowMs: 60 * 1000 } // 60 requests per minute for other endpoints
} as const;

/**
 * Rate limiting middleware for API routes
 * @param request The incoming request
 * @param config Rate limit configuration
 * @returns Response object if rate limited, null if allowed
 */
export function rateLimit(
  request: Request,
  config: { limit: number; windowMs: number }
): { response: Response | null; remaining: number } {
  const { isAllowed, remaining, resetTime } = rateLimiter.checkLimit(
    request,
    config.limit,
    config.windowMs
  );

  if (!isAllowed) {
    const response = new Response(
      JSON.stringify({
        error: 'Too many requests. Please try again later.',
        retryAfter: Math.ceil((resetTime - Date.now()) / 1000)
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'Retry-After': Math.ceil((resetTime - Date.now()) / 1000).toString(),
          'X-RateLimit-Limit': config.limit.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': Math.ceil(resetTime / 1000).toString()
        }
      }
    );

    return { response, remaining: 0 };
  }

  return { response: null, remaining };
}

/**
 * Add rate limit headers to a successful response
 */
export function addRateLimitHeaders(
  response: Response,
  config: { limit: number; windowMs: number },
  remaining: number
): Response {
  const resetTime = Date.now() + config.windowMs;
  return rateLimiter.addHeaders(response, config.limit, remaining, resetTime);
}

export default rateLimiter;
/**
 * Server-side reCAPTCHA verification utility
 *
 * Verifies CAPTCHA tokens from Google reCAPTCHA v3
 * to protect forms from spam and bot submissions.
 */

import { logger } from "@/app/utils/logger";

interface RecaptchaV3Response {
  success: boolean;
  score?: number; // v3 returns a score between 0.0 and 1.0
  action?: string;
  challenge_ts?: string;
  hostname?: string;
  'error-codes'?: string[];
}

/**
 * Verify a reCAPTCHA v3 token with Google
 * @param token The reCAPTCHA token from the client
 * @param remoteIp Optional IP address of the client
 * @returns Object with success boolean and optional error message
 */
export async function verifyCaptcha(
  token: string,
  remoteIp?: string
): Promise<{ success: boolean; error?: string; score?: number }> {
  try {
    if (!token || token.trim() === '') {
      logger.warn('reCAPTCHA verification attempted with empty token');
      return { success: false, error: 'reCAPTCHA token is required' };
    }

    const secretKey = process.env.RECAPTCHA_SECRET_KEY;

    if (!secretKey) {
      logger.error('reCAPTCHA secret key not configured');
      throw new Error('reCAPTCHA secret key not configured');
    }

    const verifyUrl = 'https://www.google.com/recaptcha/api/siteverify';

    const params = new URLSearchParams({
      secret: secretKey,
      response: token,
    });

    if (remoteIp) {
      params.append('remoteip', remoteIp);
    }

    logger.debug('Verifying reCAPTCHA v3 token');

    const response = await fetch(verifyUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params.toString(),
    });

    if (!response.ok) {
      logger.error('reCAPTCHA API returned error status', {
        status: response.status,
        statusText: response.statusText,
      });
      return { success: false, error: 'reCAPTCHA verification service error' };
    }

    const data: RecaptchaV3Response = await response.json();

    if (!data.success) {
      logger.warn('reCAPTCHA verification failed', {
        errorCodes: data['error-codes'],
      });
      return {
        success: false,
        error: 'reCAPTCHA verification failed',
      };
    }

    // v3 returns a score - we'll accept scores >= 0.5 as valid
    // You can adjust this threshold based on your needs
    const minScore = 0.5;
    const score = data.score || 0;

    if (score < minScore) {
      logger.warn('reCAPTCHA score too low', {
        score,
        minScore,
        hostname: data.hostname,
      });
      return {
        success: false,
        error: 'reCAPTCHA score too low',
        score,
      };
    }

    logger.info('reCAPTCHA verification successful', {
      score,
      hostname: data.hostname,
      action: data.action,
    });

    return { success: true, score };
  } catch (error) {
    logger.error('reCAPTCHA verification error', {
      error: error instanceof Error ? error.message : 'Unknown error',
    });
    return { success: false, error: 'reCAPTCHA verification failed' };
  }
}

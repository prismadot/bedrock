import { NextResponse } from "next/server";
import { logger } from "@/app/utils/logger";
import { z } from "zod";
import {
  rateLimit,
  addRateLimitHeaders,
  RATE_LIMITS,
} from "@/app/lib/rate-limiter";
import { verifyCaptcha } from "@/app/lib/captcha-verifier";
import { parseHubSpotError, formatErrorMessage } from "@/app/lib/hubspot-error-mapper";

// Validation schemas
const HubspotFormFieldSchema = z.object({
  name: z
    .string()
    .min(1, "Field name cannot be empty")
    .max(200, "Field name too long") // Increased to accommodate long HubSpot field names
    .regex(/^[a-zA-Z_][a-zA-Z0-9_.]*$/, "Invalid field name format"), // Allow dots for HubSpot legal consent fields
  value: z.string().max(5000, "Field value too long"), // Reasonable limit
});

const HubspotFormDataSchema = z.object({
  formId: z
    .string()
    .min(1, "Form ID cannot be empty")
    .max(100, "Form ID too long")
    .regex(/^[a-f0-9-]+$/i, "Invalid form ID format"), // UUID format
  fields: z
    .array(HubspotFormFieldSchema)
    .max(50, "Too many form fields") // Reasonable limit
    .min(1, "At least one field is required"),
  context: z
    .object({
      hutk: z.string().optional(),
      pageUri: z.string().url().optional(),
      pageName: z.string().max(500).optional(),
    })
    .optional(),
  consentText: z.string().optional(), // For legal compliance text
  captchaToken: z.string().optional(), // reCAPTCHA token from client
});

type HubspotFormData = z.infer<typeof HubspotFormDataSchema>;

export async function POST(request: Request) {
  try {
    logger.info("🚀 API Route: Received HubSpot form submission request");
    
    // Handle JSON requests only (HubSpot Forms API v3 only accepts JSON)
    logger.info("📄 API Route: Processing JSON request");
    const rawBody = await request.json();
    
    logger.info("📥 API Route: Processed request body", { rawBody });

    // Apply rate limiting
    const { response: rateLimitResponse, remaining } = rateLimit(
      request,
      RATE_LIMITS.HUBSPOT_SUBMIT
    );
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Validate input
    const validationResult = HubspotFormDataSchema.safeParse(rawBody);
    if (!validationResult.success) {
      logger.error("❌ API Route: Validation failed", {
        errors: validationResult.error.errors,
        rawBody
      });
      return NextResponse.json(
        { error: "Invalid form data. Please check your input and try again." },
        { status: 400 }
      );
    }

    logger.info("✅ API Route: Validation passed");

    const { formId, fields, context, consentText, captchaToken } = validationResult.data;
    logger.debug("Form submission data validated", {
      formId,
      fieldCount: fields.length,
      hasCaptcha: !!captchaToken,
    });

    // Verify reCAPTCHA if token is provided
    if (captchaToken) {
      logger.info("🔒 API Route: Verifying reCAPTCHA");

      // Get client IP for reCAPTCHA verification
      const getClientIP = (req: Request) => {
        const forwarded = req.headers.get('x-forwarded-for');
        if (forwarded) {
          return forwarded.split(',')[0].trim();
        }
        const realIP = req.headers.get('x-real-ip');
        if (realIP) {
          return realIP;
        }
        return process.env.NODE_ENV === 'development' ? '127.0.0.1' : undefined;
      };

      const clientIP = getClientIP(request);
      const captchaResult = await verifyCaptcha(captchaToken, clientIP);

      if (!captchaResult.success) {
        logger.warn("❌ API Route: reCAPTCHA verification failed", {
          error: captchaResult.error,
        });
        return NextResponse.json(
          { error: "reCAPTCHA verification failed. Please try again." },
          { status: 400 }
        );
      }

      logger.info("✅ API Route: reCAPTCHA verification successful");
    }


    const hubspotFormsBaseUrl = process.env.HUBSPOT_FORMS_BASE_URL;
    const hubspotPortalId = process.env.HUBSPOT_PORTAL_ID;
    const hubSpotToken = process.env.HUBSPOT_TOKEN;

    // Validate environment variables
    if (!hubspotFormsBaseUrl || !hubspotPortalId || !hubSpotToken) {
      logger.error("Missing HubSpot configuration");
      return NextResponse.json(
        { error: "Server configuration error" },
        { status: 500 }
      );
    }

    const url = `${hubspotFormsBaseUrl}${hubspotPortalId}/${formId}`;
    logger.debug("Submitting to HubSpot URL", { url });

    // Helper function to get client IP address
    const getClientIPForHubspot = (req: Request) => {
      const forwarded = req.headers.get('x-forwarded-for');
      if (forwarded) {
        return forwarded.split(',')[0].trim();
      }
      const realIP = req.headers.get('x-real-ip');
      if (realIP) {
        return realIP;
      }
      // For localhost development, use a default
      return process.env.NODE_ENV === 'development' ? '127.0.0.1' : undefined;
    };

    // Extract consent fields and transform to legal consent options
    const consentFields = fields.filter(field => 
      field.name.startsWith('LEGAL_CONSENT.subscription_type_'));
    
    const regularFields = fields.filter(field => 
      !field.name.startsWith('LEGAL_CONSENT.subscription_type_'));

    // Prepare the request body with regular fields (excluding consent)
    const requestBody: any = { fields: regularFields };

    // Add legal consent options if consent fields exist
    if (consentFields.length > 0) {
      logger.info("🔒 API Route: Processing legal consent fields", { consentFields });
      
      const communications = consentFields.map(field => {
        // Extract subscription type ID from field name like "LEGAL_CONSENT.subscription_type_245886773"
        const subscriptionTypeId = parseInt(field.name.split('_').pop() || '0');
        
        return {
          value: field.value === "true",
          subscriptionTypeId: subscriptionTypeId,
          text: consentText || "I agree to receive communications from Bedrock in accordance with our privacy policy."
        };
      });

      requestBody.legalConsentOptions = {
        consent: {
          consentToProcess: true, // Required by HubSpot
          text: consentText || "I agree to allow processing of my personal data.",
          communications: communications
        }
      };

      logger.info("✅ API Route: Added legal consent options to request", { 
        legalConsentOptions: requestBody.legalConsentOptions 
      });
    }

    // Add client IP for analytics
    const clientIP = getClientIPForHubspot(request);
    if (clientIP) {
      requestBody.context = requestBody.context || {};
      requestBody.context.ipAddress = clientIP;
    }

    if (context) {
      const cleanContext: any = requestBody.context || {};
      if (context.pageUri) cleanContext.pageUri = context.pageUri;
      if (context.pageName) cleanContext.pageName = context.pageName;
      if (context.hutk && context.hutk.trim() !== "") {
        cleanContext.hutk = context.hutk;
      }

      // Always include context if we have any data
      if (Object.keys(cleanContext).length > 0) {
        requestBody.context = cleanContext;
      }
    }

    logger.info("📤 API Route: Final request body being sent to HubSpot", { requestBody });

    // Send JSON request to HubSpot (Forms API v3 only accepts JSON)
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${hubSpotToken}`,
      },
      body: JSON.stringify(requestBody),
    });

    if (!response.ok) {
      const errorText = await response.text();
      logger.error("HubSpot API error", {
        status: response.status,
        statusText: response.statusText,
        errorText,
        sentRequestBody: requestBody
      });

      // Parse HubSpot error and convert to user-friendly message
      let hubspotErrorData;
      try {
        hubspotErrorData = JSON.parse(errorText);
      } catch {
        hubspotErrorData = errorText;
      }

      const userFriendlyError = parseHubSpotError(hubspotErrorData);
      const errorMessage = formatErrorMessage(userFriendlyError, false); // Don't include technical details in prod

      logger.error("Parsed user-friendly error", {
        originalError: errorText,
        userMessage: errorMessage,
      });

      return NextResponse.json(
        {
          error: errorMessage,
          technicalDetails: process.env.NODE_ENV === 'development' ? errorText : undefined,
          status: response.status
        },
        { status: response.status }
      );
    }

    const data = await response.json();
    logger.info("Successfully submitted form to HubSpot", { formId });

    const successResponse = NextResponse.json(data);

    // Add rate limit headers to successful response
    return addRateLimitHeaders(
      successResponse,
      RATE_LIMITS.HUBSPOT_SUBMIT,
      remaining
    );
  } catch (error) {
    logger.error("Error in HubSpot form submission", {
      error: error instanceof Error ? error.message : "Unknown error",
      stack: error instanceof Error ? error.stack : undefined,
    });

    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

/**
 * HubSpot Form Submission Error Mapper
 *
 * Converts technical HubSpot API errors into user-friendly messages.
 * Based on HubSpot Forms API v3 error responses.
 */

export interface HubSpotErrorDetails {
  message: string;
  errorType: string;
  fieldName?: string;
}

export interface HubSpotErrorResponse {
  status: string;
  message: string;
  correlationId?: string;
  errors?: HubSpotErrorDetails[];
}

export interface UserFriendlyError {
  message: string;
  technicalDetails?: string;
  suggestion?: string;
}

/**
 * Error type to user-friendly message mapping
 */
const ERROR_MESSAGES: Record<string, UserFriendlyError> = {
  BLOCKED_EMAIL: {
    message: "Please use your work email address.",
    suggestion: "Personal email domains (like gmail.com, yahoo.com, hotmail.com) are not accepted for this form.",
  },
  INVALID_EMAIL: {
    message: "Please enter a valid email address.",
    suggestion: "Make sure your email is in the format: name@company.com",
  },
  REQUIRED_FIELD: {
    message: "Please fill in all required fields.",
    suggestion: "Check for any fields marked with an asterisk (*)",
  },
  INVALID_NUMBER: {
    message: "Please enter a valid number.",
    suggestion: "This field only accepts numeric values.",
  },
  INVALID_OPTION: {
    message: "Please select a valid option.",
    suggestion: "Choose one of the available options from the list.",
  },
  NUMBER_OUT_OF_RANGE: {
    message: "The value you entered is out of range.",
    suggestion: "Please enter a value within the allowed limits.",
  },
  STRING_TOO_LONG: {
    message: "Your input is too long.",
    suggestion: "Please shorten your response to fit within the character limit.",
  },
  INVALID_METADATA: {
    message: "There was an issue with your session.",
    suggestion: "Please refresh the page and try submitting again.",
  },
  INVALID_HUTK: {
    message: "Session tracking error.",
    suggestion: "Please refresh the page and try again.",
  },
  // Generic fallback
  UNKNOWN: {
    message: "We're unable to submit your form right now.",
    suggestion: "Please try again in a few moments. If the problem persists, contact support.",
  },
};

/**
 * Parse HubSpot error response and return user-friendly message
 */
export function parseHubSpotError(errorResponse: any): UserFriendlyError {
  try {
    // Handle string responses
    if (typeof errorResponse === 'string') {
      try {
        errorResponse = JSON.parse(errorResponse);
      } catch {
        return ERROR_MESSAGES.UNKNOWN;
      }
    }

    // Check if it's a HubSpot error response
    if (errorResponse?.status === 'error' && errorResponse.errors?.length > 0) {
      const firstError = errorResponse.errors[0];
      const errorType = firstError.errorType;

      // Get user-friendly message for this error type
      const userMessage = ERROR_MESSAGES[errorType] || ERROR_MESSAGES.UNKNOWN;

      // Extract field name if available
      let enhancedMessage = userMessage.message;
      if (firstError.fieldName) {
        enhancedMessage = `${enhancedMessage} (Field: ${firstError.fieldName})`;
      }

      return {
        message: enhancedMessage,
        technicalDetails: firstError.message,
        suggestion: userMessage.suggestion,
      };
    }

    // Handle wrapped errors from our API
    if (errorResponse?.error && errorResponse?.details) {
      return parseHubSpotError(errorResponse.details);
    }

    // Fallback to generic error
    return ERROR_MESSAGES.UNKNOWN;
  } catch (error) {
    console.error('Error parsing HubSpot error:', error);
    return ERROR_MESSAGES.UNKNOWN;
  }
}

/**
 * Format error for display to user
 */
export function formatErrorMessage(error: UserFriendlyError, includeDetails: boolean = false): string {
  let message = error.message;

  if (error.suggestion) {
    message += ` ${error.suggestion}`;
  }

  if (includeDetails && error.technicalDetails) {
    message += `\n\nTechnical details: ${error.technicalDetails}`;
  }

  return message;
}

/**
 * Check if error is a specific type
 */
export function isBlockedEmailError(errorResponse: any): boolean {
  try {
    if (typeof errorResponse === 'string') {
      errorResponse = JSON.parse(errorResponse);
    }
    return errorResponse?.errors?.[0]?.errorType === 'BLOCKED_EMAIL';
  } catch {
    return false;
  }
}

/**
 * Check if error is a required field error
 */
export function isRequiredFieldError(errorResponse: any): boolean {
  try {
    if (typeof errorResponse === 'string') {
      errorResponse = JSON.parse(errorResponse);
    }
    return errorResponse?.errors?.[0]?.errorType === 'REQUIRED_FIELD';
  } catch {
    return false;
  }
}

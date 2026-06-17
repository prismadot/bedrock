import { trace, metrics, context, SpanStatusCode } from "@opentelemetry/api";

// Create tracer and meter instances
const tracer = trace.getTracer("bedrock-frontend");
const meter = metrics.getMeter("bedrock-frontend");

// Custom metrics
const intentClassificationDuration = meter.createHistogram(
  "intent_classification_duration_ms",
  {
    description: "Duration of intent classification requests",
    unit: "ms",
  }
);

const searchDuration = meter.createHistogram("search_duration_ms", {
  description: "Duration of search requests",
  unit: "ms",
});

const intentClassificationAccuracy = meter.createHistogram(
  "intent_classification_confidence",
  {
    description: "Confidence score of intent classification",
    unit: "1",
  }
);

const searchResultCount = meter.createHistogram("search_result_count", {
  description: "Number of search results returned",
  unit: "1",
});

const personalizationHits = meter.createCounter("personalization_hits_total", {
  description: "Number of personalization features triggered",
});

const apiRequestDuration = meter.createHistogram("api_request_duration_ms", {
  description: "Duration of API requests",
  unit: "ms",
});

// Monitoring utilities
export class Monitoring {
  /**
   * Track search performance and results
   */
  static async trackSearch<T>(
    query: string,
    searchFunction: () => Promise<T>
  ): Promise<T> {
    const span = tracer.startSpan("search_request", {
      attributes: {
        "search.query": query,
        "search.query_length": query.length,
      },
    });

    const startTime = Date.now();

    try {
      const result = await searchFunction();
      const duration = Date.now() - startTime;

      // Record metrics
      searchDuration.record(duration, {
        status: "success",
      });

      // If result has length property (array), record count
      if (Array.isArray(result)) {
        searchResultCount.record(result.length, {
          query_type: "semantic_search",
        });
      }

      span.setStatus({ code: SpanStatusCode.OK });
      span.setAttributes({
        "search.duration_ms": duration,
        "search.result_count": Array.isArray(result) ? result.length : 1,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      searchDuration.record(duration, {
        status: "error",
      });

      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : "Unknown error",
      });

      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Track intent classification performance
   */
  static async trackIntentClassification<T>(
    query: string,
    classificationFunction: () => Promise<T>
  ): Promise<T> {
    const span = tracer.startSpan("intent_classification", {
      attributes: {
        "intent.query": query,
        "intent.query_length": query.length,
      },
    });

    const startTime = Date.now();

    try {
      const result = await classificationFunction();
      const duration = Date.now() - startTime;

      // Record duration
      intentClassificationDuration.record(duration, {
        status: "success",
      });

      // If result has confidence, record it
      if (
        typeof result === "object" &&
        result !== null &&
        "confidence" in result
      ) {
        const confidence = (result as any).confidence;
        if (typeof confidence === "number") {
          intentClassificationAccuracy.record(confidence, {
            intent: (result as any).intent || "unknown",
          });
        }
      }

      span.setStatus({ code: SpanStatusCode.OK });
      span.setAttributes({
        "intent.duration_ms": duration,
        "intent.confidence":
          typeof result === "object" &&
          result !== null &&
          "confidence" in result
            ? (result as any).confidence
            : 0,
        "intent.classification":
          typeof result === "object" && result !== null && "intent" in result
            ? (result as any).intent
            : "unknown",
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      intentClassificationDuration.record(duration, {
        status: "error",
      });

      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : "Unknown error",
      });

      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Track personalization feature usage
   */
  static trackPersonalizationHit(feature: string, intent?: string): void {
    personalizationHits.add(1, {
      feature,
      intent: intent || "unknown",
    });

    const span = tracer.startSpan("personalization_hit", {
      attributes: {
        "personalization.feature": feature,
        "personalization.intent": intent || "unknown",
      },
    });
    span.end();
  }

  /**
   * Track API request performance
   */
  static async trackApiRequest<T>(
    endpoint: string,
    method: string,
    requestFunction: () => Promise<T>
  ): Promise<T> {
    const span = tracer.startSpan("api_request", {
      attributes: {
        "http.method": method,
        "http.url": endpoint,
      },
    });

    const startTime = Date.now();

    try {
      const result = await requestFunction();
      const duration = Date.now() - startTime;

      apiRequestDuration.record(duration, {
        endpoint,
        method,
        status: "success",
      });

      span.setStatus({ code: SpanStatusCode.OK });
      span.setAttributes({
        "http.status_code": 200,
        "http.response_time_ms": duration,
      });

      return result;
    } catch (error) {
      const duration = Date.now() - startTime;

      apiRequestDuration.record(duration, {
        endpoint,
        method,
        status: "error",
      });

      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : "Unknown error",
      });

      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Create a custom span for tracking any operation
   */
  static async withSpan<T>(
    name: string,
    attributes: Record<string, string | number | boolean>,
    operation: () => Promise<T>
  ): Promise<T> {
    const span = tracer.startSpan(name, { attributes });

    try {
      const result = await operation();
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : "Unknown error",
      });
      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Get current trace context for propagation
   */
  static getCurrentContext() {
    return context.active();
  }
}

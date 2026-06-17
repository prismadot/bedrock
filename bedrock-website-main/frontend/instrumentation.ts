import { isDevelopment } from "@/app/lib/env-utils";

// Initialize OpenTelemetry SDK
export async function register() {
  // Only initialize in development for now - add external OTEL configuration for production
  if (isDevelopment() && process.env.NEXT_RUNTIME === "nodejs") {
    try {
      const { NodeSDK } = await import("@opentelemetry/sdk-node");
      const { getNodeAutoInstrumentations } = await import(
        "@opentelemetry/auto-instrumentations-node"
      );

      const sdk = new NodeSDK({
        instrumentations: [
          getNodeAutoInstrumentations({
            // Disable problematic instrumentations
            "@opentelemetry/instrumentation-pino": { enabled: false },
            "@opentelemetry/instrumentation-winston": { enabled: false },
            "@opentelemetry/instrumentation-bunyan": { enabled: false },
          }),
        ],
      });

      sdk.start();
      console.log("OpenTelemetry initialized successfully in development");

      // Graceful shutdown
      process.on("SIGTERM", () => {
        sdk
          .shutdown()
          .then(() => console.log("OpenTelemetry terminated"))
          .catch((error) =>
            console.log("Error terminating OpenTelemetry", error)
          )
          .finally(() => process.exit(0));
      });
    } catch (error) {
      console.error("Error initializing OpenTelemetry:", error);
    }
  }
}

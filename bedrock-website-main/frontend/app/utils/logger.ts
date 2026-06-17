import { isDevelopment } from "@/app/lib/env-utils";

type LogLevel = "info" | "error" | "warn" | "debug";

interface LogMessage {
  level: LogLevel;
  message: string;
  timestamp: string;
  data?: any;
}

export const logger = {
  log: (level: LogLevel, message: string, data?: any) => {
    const logMessage: LogMessage = {
      level,
      message,
      timestamp: new Date().toISOString(),
      data,
    };

    // In development, pretty print the log
    if (isDevelopment()) {
      console.log(JSON.stringify(logMessage, null, 2));
    } else {
      // In production, you might want to send this to a logging service
      console.log(JSON.stringify(logMessage));
    }
  },

  info: (message: string, data?: any) => logger.log("info", message, data),
  error: (message: string, data?: any) => logger.log("error", message, data),
  warn: (message: string, data?: any) => logger.log("warn", message, data),
  debug: (message: string, data?: any) => logger.log("debug", message, data),
};

import posthog from "posthog-js";

// Dedicated logger for PostHog Logs. Only lines written through this object are
// exported; the app's own console output is never forwarded. Calls are no-ops
// when no PostHog token is configured, and never throw into app code.
const enabled = Boolean(import.meta.env.VITE_PUBLIC_POSTHOG_PROJECT_TOKEN?.trim());

type Attributes = Record<string, string | number | boolean>;
type Level = "info" | "warn" | "error";

function emit(level: Level, message: string, attributes?: Attributes) {
  if (!enabled) return;
  try {
    posthog.logger[level](message, attributes);
  } catch {
    // Logging must never break the app.
  }
}

export const posthogLog = {
  info: (message: string, attributes?: Attributes) => emit("info", message, attributes),
  warn: (message: string, attributes?: Attributes) => emit("warn", message, attributes),
  error: (message: string, attributes?: Attributes) => emit("error", message, attributes),
};

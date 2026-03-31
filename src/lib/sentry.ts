import * as Sentry from "@sentry/react";

export const initSentry = () => {
  const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
  
  if (!sentryDsn) {
    console.warn("Sentry DSN not configured. Error monitoring is disabled.");
    return;
  }

  Sentry.init({
    dsn: sentryDsn,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],
    tracesSampleRate: 0.1,
    replaysSessionSampleRate: 0.1,
    replaysOnErrorSampleRate: 1.0,
    environment: import.meta.env.MODE,
    
    beforeSend(event) {
      if (import.meta.env.DEV) {
        console.log("Sentry event (dev mode):", event);
        return null;
      }
      if (event.request?.headers) {
        delete event.request.headers['Authorization'];
        delete event.request.headers['Cookie'];
      }
      return event;
    },
  });
};

export const captureException = (error: Error | unknown, context?: Record<string, any>) => {
  Sentry.captureException(error, { extra: context });
};

export const captureMessage = (message: string, level: Sentry.SeverityLevel = "info") => {
  Sentry.captureMessage(message, level);
};

export const setUser = (user: { id: string; email?: string; username?: string } | null) => {
  if (user) {
    Sentry.setUser(user);
  } else {
    Sentry.setUser(null);
  }
};

/**
 * Wrap a critical async operation (payment, booking) with Sentry breadcrumbs + error capture.
 */
export const trackCriticalOperation = async <T>(
  operationName: string,
  metadata: Record<string, any>,
  fn: () => Promise<T>
): Promise<T> => {
  Sentry.addBreadcrumb({
    category: "critical-operation",
    message: `Started: ${operationName}`,
    level: "info",
    data: metadata,
  });

  try {
    const result = await fn();
    Sentry.addBreadcrumb({
      category: "critical-operation",
      message: `Completed: ${operationName}`,
      level: "info",
    });
    return result;
  } catch (error) {
    Sentry.withScope((scope) => {
      scope.setTag("operation", operationName);
      scope.setLevel("error");
      scope.setContext("operation_metadata", metadata);
      Sentry.captureException(error);
    });
    throw error;
  }
};

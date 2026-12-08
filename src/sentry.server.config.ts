import * as Sentry from "@sentry/nextjs";

Sentry.init({
  dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
  tracesSampleRate: 1,
  // Request/response bodies carry seller and buyer PII (names, emails, phone
  // numbers, message text) — keep error reports to the exception and stack trace.
  dataCollection: { httpBodies: [] },
});

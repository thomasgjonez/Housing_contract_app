import type { NextConfig } from "next";
import { withSentryConfig } from "@sentry/nextjs/config";

const nextConfig: NextConfig = {
  // TypeScript-only project: keeps Sentry's auto-generated Vercel tunnel
  // route (app/sentry-tunnel/route.*) as a typed .ts file instead of a
  // plain .js file, which otherwise fails Next's build-time type check.
  pageExtensions: ["tsx", "ts"],
  experimental: {
    serverActions: { bodySizeLimit: "20mb" },
  },
};

export default withSentryConfig(nextConfig, {
  org: process.env.SENTRY_ORG,
  project: process.env.SENTRY_PROJECT,
  silent: true,
});

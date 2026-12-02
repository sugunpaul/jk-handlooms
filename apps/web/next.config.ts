import type { NextConfig } from "next";

// Backend base URL (including /api), e.g. http://localhost:4000/api in dev or
// https://api.yourdomain.com/api in prod. Browser requests to /api/* are proxied
// there so the httpOnly session cookie stays first-party.
const apiBaseUrl = (process.env.API_BASE_URL ?? "http://localhost:4000/api").replace(/\/+$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${apiBaseUrl}/:path*` }];
  },
};

export default nextConfig;

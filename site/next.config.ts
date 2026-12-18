import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    return [
      {
        source: "/blog/why-is-india-5-hours-30-minutes-ahead-of-utc",
        destination: "/blog/why-india-is-5-hours-30-minutes-ahead-of-utc",
        statusCode: 301,
      },
      {
        source: "/&",
        destination: "/",
        permanent: true,
      },
    ];
  },
  async headers() {
    return [
      ...["/world-clock/:city", "/time-in/:country"].map((source) => ({
        source,
        headers: [{ key: "Vercel-CDN-Cache-Control", value: "s-maxage=60, stale-while-revalidate=300" }],
      })),
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "Content-Security-Policy", value: "object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
          { key: "X-Frame-Options", value: "DENY" },
        ],
      },
      {
        source: "/admin/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }],
      },
      {
        source: "/api/admin/:path*",
        headers: [{ key: "Cache-Control", value: "private, no-store, max-age=0" }],
      },
    ];
  },
};

export default nextConfig;

import type { NextConfig } from "next";
import withSerwistInit from "@serwist/next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      // Development
      {
        protocol: "http",
        hostname: "localhost",
        port: "8000",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "10.10.100.96",
        port: "8000",
        pathname: "/uploads/**",
      },
      // Production – replace with your real API domain
      {
        protocol: "https",
        hostname: "your-api-domain.com",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "http://187.53.128.244",
        pathname: "/uploads/**",
      },
    ],
  },

  async rewrites() {
    // Only for local development
    if (process.env.NODE_ENV === "development") {
      return [
        {
          source: "/api/v1/:path*",
          destination: "http://localhost:8000/api/v1/:path*",
        },
      ];
    }
    return [];
  },

  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          {
            key: "Cache-Control",
            value: "no-cache, no-store, must-revalidate",
          },
          {
            key: "Service-Worker-Allowed",
            value: "/",
          },
        ],
      },
    ];
  },
};

const withSerwist = withSerwistInit({
  swSrc: "src/pwa/service-worker/sw.ts",
  swDest: "public/sw.js",
  register: false,
  cacheOnNavigation: false,
  reloadOnOnline: false,
  disable: process.env.NODE_ENV !== "production",
});

export default withSerwist(nextConfig);
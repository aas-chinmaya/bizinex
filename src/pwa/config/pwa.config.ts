/**
 * Central PWA configuration (V1, online-first).
 * No offline/IndexedDB settings belong here.
 */
export const PWA_CONFIG = {
  serviceWorker: {
    url: "/sw.js",
    scope: "/",
  },

  cache: {
    names: {
      staticAssets: "biznex-static-v1",
      fonts: "biznex-fonts-v1",
      images: "biznex-images-v1",
    },
    limits: {
      fonts: { maxEntries: 20, maxAgeSeconds: 60 * 60 * 24 * 365 },
      images: { maxEntries: 60, maxAgeSeconds: 60 * 60 * 24 * 30 },
      staticAssets: { maxEntries: 150, maxAgeSeconds: 60 * 60 * 24 * 30 },
    },
  },

  /**
   * Same-origin paths that must NEVER be cached by the service worker.
   * Cross-origin API calls never match any cache rule anyway.
   */
  neverCachePrefixes: [
    "/api",
    "/login",
    "/logout",
    "/register",
    "/forgot-password",
    "/create-password",
    "/auth",
    "/uploads",
  ],

  backend: {
    /**
     * Full URL of a lightweight backend health endpoint, e.g.
     * https://api.example.com/health . If empty, backend checks are skipped
     * and status follows the browser online/offline hint only.
     */
    healthUrl: process.env.NEXT_PUBLIC_HEALTH_URL ?? "",
    timeoutMs: 5000,
    minIntervalMs: 5000,
    pollIntervalMs: 30000,
  },

  updates: {
    checkIntervalMs: 60 * 60 * 1000,
  },
} as const;

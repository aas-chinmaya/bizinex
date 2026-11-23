import { CacheFirst, ExpirationPlugin, StaleWhileRevalidate } from "serwist";
import type { RuntimeCaching } from "serwist";
import { PWA_CONFIG } from "../config/pwa.config";
import { matchFonts, matchImages, matchNextStatic } from "./cache-rules";

const { names, limits } = PWA_CONFIG.cache;

/**
 * Explicit runtime rules. Anything that does not match (HTML pages, API calls,
 * auth, uploads, cross-origin) goes straight to the network and is not cached.
 */
export const runtimeCaching: RuntimeCaching[] = [
  {
    matcher: matchNextStatic,
    handler: new CacheFirst({
      cacheName: names.staticAssets,
      plugins: [new ExpirationPlugin({ ...limits.staticAssets, maxAgeFrom: "last-used" })],
    }),
  },
  {
    matcher: matchFonts,
    handler: new CacheFirst({
      cacheName: names.fonts,
      plugins: [new ExpirationPlugin({ ...limits.fonts, maxAgeFrom: "last-used" })],
    }),
  },
  {
    matcher: matchImages,
    handler: new StaleWhileRevalidate({
      cacheName: names.images,
      plugins: [new ExpirationPlugin({ ...limits.images, maxAgeFrom: "last-used" })],
    }),
  },
];

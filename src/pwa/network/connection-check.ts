import { PWA_CONFIG } from "../config/pwa.config";
import { pwaLogger } from "../observability/pwa-logger";
import type { BackendResult } from "./network.types";

let inFlight: Promise<BackendResult> | null = null;
let lastCheckAt = 0;
let lastResult: BackendResult = "skipped";

/**
 * Lightweight reachability check (throttled + de-duplicated).
 * Uses no-cors: an opaque response still proves the server answered,
 * so CORS configuration can never cause a false "server unavailable".
 * No cookies/credentials are sent and nothing is cached.
 */
export function checkBackend(force = false): Promise<BackendResult> {
  const { healthUrl, timeoutMs, minIntervalMs } = PWA_CONFIG.backend;
  if (!healthUrl) return Promise.resolve("skipped");
  if (inFlight) return inFlight;
  if (!force && Date.now() - lastCheckAt < minIntervalMs) {
    return Promise.resolve(lastResult);
  }

  inFlight = (async () => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      await fetch(healthUrl, {
        method: "GET",
        mode: "no-cors",
        cache: "no-store",
        credentials: "omit",
        signal: controller.signal,
      });
      lastResult = "reachable";
    } catch (error) {
      lastResult = "unreachable";
      pwaLogger.debug(
        `Backend health check failed (${(error as Error).name})`,
        "backend-check",
      );
    } finally {
      clearTimeout(timer);
      lastCheckAt = Date.now();
      inFlight = null;
    }
    return lastResult;
  })();

  return inFlight;
}

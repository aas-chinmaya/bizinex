import { PWA_CONFIG } from "../config/pwa.config";
import { pwaLogger } from "../observability/pwa-logger";
import type { RegistrationHandlers } from "./registration.types";

let registrationPromise: Promise<ServiceWorkerRegistration | null> | null = null;

/** Registers the worker once per page load. Safe to call repeatedly. */
export function registerServiceWorker(
  handlers: RegistrationHandlers,
): Promise<ServiceWorkerRegistration | null> {
  if (registrationPromise) return registrationPromise;

  registrationPromise = (async () => {
    if (typeof window === "undefined" || !("serviceWorker" in navigator)) {
      handlers.onStatus("unsupported");
      return null;
    }
    if (process.env.NODE_ENV !== "production") {
      handlers.onStatus("disabled");
      pwaLogger.debug("Service worker disabled in development", "register");
      return null;
    }

    handlers.onStatus("registering");
    try {
      const reg = await navigator.serviceWorker.register(
        PWA_CONFIG.serviceWorker.url,
        { scope: PWA_CONFIG.serviceWorker.scope },
      );

      // A worker already waiting (e.g. update found in a previous visit)
      if (reg.waiting && navigator.serviceWorker.controller) {
        handlers.onWaiting(reg.waiting);
      }

      reg.addEventListener("updatefound", () => {
        const installing = reg.installing;
        if (!installing) return;
        installing.addEventListener("statechange", () => {
          if (
            installing.state === "installed" &&
            navigator.serviceWorker.controller
          ) {
            handlers.onWaiting(installing);
          }
          if (installing.state === "redundant") {
            pwaLogger.warn("Service worker install failed", "update");
          }
        });
      });

      handlers.onStatus("registered");
      pwaLogger.info("Service worker registered", "register");
      return reg;
    } catch (error) {
      registrationPromise = null; // allow retry on next start
      handlers.onStatus("failed");
      pwaLogger.error("Service worker registration failed", "register", error);
      return null;
    }
  })();

  return registrationPromise;
}

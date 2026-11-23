import { SKIP_WAITING_MESSAGE } from "../service-worker/sw.types";
import { pwaLogger } from "../observability/pwa-logger";

let waiting: ServiceWorker | null = null;
let reloadRequested = false;
let listening = false;

export function setWaitingWorker(worker: ServiceWorker) {
  waiting = worker;
}

/**
 * Called ONLY after the user explicitly accepts the update.
 * Reloads only this tab (other tabs keep running until their next navigation),
 * and only once, to avoid reload loops.
 */
export function applyUpdate() {
  if (!waiting) return;
  reloadRequested = true;
  try {
    waiting.postMessage({ type: SKIP_WAITING_MESSAGE });
    pwaLogger.info("Update accepted by user", "update");
  } catch (error) {
    reloadRequested = false;
    pwaLogger.error("Failed to activate update", "update", error);
  }
}

export function listenForControllerChange(): () => void {
  if (listening || !("serviceWorker" in navigator)) return () => {};
  listening = true;
  const handler = () => {
    if (!reloadRequested) return;
    reloadRequested = false;
    window.location.reload();
  };
  navigator.serviceWorker.addEventListener("controllerchange", handler);
  return () => {
    navigator.serviceWorker.removeEventListener("controllerchange", handler);
    listening = false;
  };
}

export function checkForUpdate(reg: ServiceWorkerRegistration | null) {
  reg?.update().catch((error) =>
    pwaLogger.warn("Update check failed", "update", error),
  );
}

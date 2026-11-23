import { PWA_CONFIG } from "../config/pwa.config";
import { isStandalone } from "../installation/install-manager";
import { startLifecycleManager } from "../lifecycle/lifecycle-manager";
import { checkBackend } from "../network/connection-check";
import { getBrowserOnline, startNetworkMonitor } from "../network/network-monitor";
import { pwaLogger } from "../observability/pwa-logger";
import { registerServiceWorker } from "../registration/register-sw";
import {
  applyUpdate,
  checkForUpdate,
  listenForControllerChange,
  setWaitingWorker,
} from "../updates/update-manager";
import { INITIAL_PWA_STATE, type PwaState } from "./pwa.types";

type Listener = () => void;

class PwaManager {
  private state: PwaState = INITIAL_PWA_STATE;
  private listeners = new Set<Listener>();
  private cleanups: Array<() => void> = [];
  private started = false;
  private reg: ServiceWorkerRegistration | null = null;

  /* ---- store API (useSyncExternalStore) ---- */
  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => this.listeners.delete(l);
  };
  getSnapshot = () => this.state;
  getServerSnapshot = () => INITIAL_PWA_STATE;

  private set(patch: Partial<PwaState>) {
    const next = { ...this.state, ...patch };
    if (JSON.stringify(next) === JSON.stringify(this.state)) return;
    this.state = next;
    this.listeners.forEach((l) => l());
  }

  applyUpdate = () => applyUpdate();

  dismissUpdate = () => this.set({ updateAvailable: false });

  /* ---- network ---- */
  private async refreshNetwork(force = false) {
    if (!getBrowserOnline()) {
      this.set({ network: "OFFLINE" });
      return;
    }
    if (!PWA_CONFIG.backend.healthUrl) {
      this.set({ network: "CONNECTED" });
      return;
    }
    if (this.state.network === "OFFLINE") this.set({ network: "CHECKING_BACKEND" });
    const result = await checkBackend(force);
    if (!getBrowserOnline()) return this.set({ network: "OFFLINE" });
    this.set({
      network: result === "unreachable" ? "SERVER_UNAVAILABLE" : "CONNECTED",
    });
  }

  /** Idempotent. Returns a cleanup function. */
  start = (): (() => void) => {
    if (this.started || typeof window === "undefined") return this.stop;
    this.started = true;
    pwaLogger.info("PWA initializing", "init");

    this.set({ standalone: isStandalone() });

    // Service worker + updates
    this.cleanups.push(listenForControllerChange());
    void registerServiceWorker({
      onStatus: (registration) => this.set({ registration }),
      onWaiting: (worker) => {
        setWaitingWorker(worker);
        this.set({ updateAvailable: true });
        pwaLogger.info("Update available", "update");
      },
    }).then((reg) => {
      this.reg = reg;
    });

    const updateTimer = window.setInterval(
      () => checkForUpdate(this.reg),
      PWA_CONFIG.updates.checkIntervalMs,
    );
    this.cleanups.push(() => window.clearInterval(updateTimer));

    // Network
    this.cleanups.push(
      startNetworkMonitor((online) => {
        pwaLogger.info(`Browser reported ${online ? "online" : "offline"}`, "network");
        void this.refreshNetwork(true);
      }),
    );
    const poll = window.setInterval(() => {
      if (document.visibilityState === "visible") void this.refreshNetwork();
    }, PWA_CONFIG.backend.pollIntervalMs);
    this.cleanups.push(() => window.clearInterval(poll));

    // Lifecycle (single place that rechecks on foreground)
    this.cleanups.push(
      startLifecycleManager(() => {
        void this.refreshNetwork();
        checkForUpdate(this.reg);
      }),
    );

    void this.refreshNetwork(true);
    return this.stop;
  };

  stop = () => {
    this.cleanups.forEach((c) => c());
    this.cleanups = [];
    this.started = false;
  };
}

export const pwaManager = new PwaManager();

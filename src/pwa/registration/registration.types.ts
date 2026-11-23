import type { RegistrationStatus } from "../core/pwa.types";

export interface RegistrationHandlers {
  onStatus: (status: RegistrationStatus) => void;
  onWaiting: (worker: ServiceWorker) => void;
}

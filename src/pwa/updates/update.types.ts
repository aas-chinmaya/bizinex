export interface UpdateHandle {
  /** Ask the waiting worker to activate, then reload this tab once. */
  applyUpdate: () => void;
}

import type { PrecacheEntry } from "serwist";

/** Minimal worker-scope typing (avoids adding the "webworker" lib to tsconfig). */
export interface SwScope {
  __SW_MANIFEST: (PrecacheEntry | string)[] | undefined;
  skipWaiting(): Promise<void>;
  addEventListener(
    type: "message",
    listener: (event: { data?: { type?: string } }) => void,
  ): void;
}

export const SKIP_WAITING_MESSAGE = "SKIP_WAITING";

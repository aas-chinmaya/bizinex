import { Serwist } from "serwist";
import { runtimeCaching } from "./cache-strategies";
import { SKIP_WAITING_MESSAGE, type SwScope } from "./sw.types";

declare const self: SwScope;

const serwist = new Serwist({
  precacheEntries: self.__SW_MANIFEST,
  // New worker WAITS until the user accepts the update (no forced reload).
  skipWaiting: false,
  clientsClaim: true,
  navigationPreload: true,
  runtimeCaching,
});

serwist.addEventListeners();

self.addEventListener("message", (event) => {
  if (event.data?.type === SKIP_WAITING_MESSAGE) {
    void self.skipWaiting();
  }
});
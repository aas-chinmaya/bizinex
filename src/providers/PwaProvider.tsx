
"use client";

import { ReactNode, useEffect, useSyncExternalStore } from "react";

import NetworkStatus from "@/components/pwa/NetworkStatus";
import UpdatePrompt from "@/components/pwa/UpdatePrompt";
import { pwaManager } from "@/pwa";

export default function PwaProvider({
  children,
}: {
  children: ReactNode;
}) {
  const isProduction = process.env.NODE_ENV === "production";

  const state = useSyncExternalStore(
    pwaManager.subscribe,
    pwaManager.getSnapshot,
    pwaManager.getServerSnapshot,
  );

  useEffect(() => {
    if (!isProduction) {
      return;
    }

    return pwaManager.start();
  }, [isProduction]);

  return (
    <>
      {children}

      {isProduction && (
        <>
          <NetworkStatus status={state.network} />

          <UpdatePrompt
            visible={state.updateAvailable}
            onUpdate={pwaManager.applyUpdate}
            onDismiss={pwaManager.dismissUpdate}
          />
        </>
      )}
    </>
  );
}

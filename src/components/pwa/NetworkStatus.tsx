
"use client";

import { ServerCrash, WifiOff, X } from "lucide-react";
import { useEffect, useState } from "react";
import type { NetworkStatus as Status } from "@/pwa";

export default function NetworkStatus({ status }: { status: Status }) {
  const [dismissed, setDismissed] = useState(false);

  // Reset dismissal when network status changes
  useEffect(() => {
    setDismissed(false);
  }, [status]);

  if (status !== "OFFLINE" && status !== "SERVER_UNAVAILABLE") {
    return null;
  }

  if (dismissed) return null;

  const offline = status === "OFFLINE";
  const Icon = offline ? WifiOff : ServerCrash;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-4 left-4 z-50 flex max-w-sm items-start gap-2 rounded-xl border border-red-200 bg-white px-4 py-3 pr-9 text-sm shadow-lg"
    >
      <Icon className="mt-0.5 size-4 shrink-0 text-red-600" />

      <p className="text-slate-700">
        {offline
          ? "You're offline. Changes can't be saved until your connection returns."
          : "Can't reach the Biznex server. Changes can't be saved right now."}
      </p>

      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Dismiss network warning"
        className="absolute right-2 top-2 rounded-md p-1 text-slate-400 transition hover:bg-gray-100 hover:text-slate-700"
      >
        <X className="size-4" />
      </button>
    </div>
  );
}

/** Browser online/offline hint only — NOT proof of internet/backend access. */
export function getBrowserOnline(): boolean {
  return typeof navigator === "undefined" ? true : navigator.onLine;
}

export function startNetworkMonitor(
  onChange: (online: boolean) => void,
): () => void {
  const on = () => onChange(true);
  const off = () => onChange(false);
  window.addEventListener("online", on);
  window.addEventListener("offline", off);
  return () => {
    window.removeEventListener("online", on);
    window.removeEventListener("offline", off);
  };
}

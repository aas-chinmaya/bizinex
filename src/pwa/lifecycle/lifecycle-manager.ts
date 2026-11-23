/** Fires `onForeground` when the app returns to the foreground. */
export function startLifecycleManager(onForeground: () => void): () => void {
  const onVisible = () => {
    if (document.visibilityState === "visible") onForeground();
  };
  const onPageShow = (e: PageTransitionEvent) => {
    if (e.persisted) onForeground();
  };
  document.addEventListener("visibilitychange", onVisible);
  window.addEventListener("pageshow", onPageShow);
  return () => {
    document.removeEventListener("visibilitychange", onVisible);
    window.removeEventListener("pageshow", onPageShow);
  };
}

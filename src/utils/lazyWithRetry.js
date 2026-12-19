import React from "react";

/**
 * Resilient wrapper around React.lazy() for high-traffic / rolling deployments.
 * If a code-split chunk fails to load (transient network blip or stale build hash
 * immediately after a new Firebase deploy), triggers at most one clean reload per tab.
 */
export function lazyWithRetry(importer) {
  return React.lazy(async () => {
    const storageKey = "se_chunk_retry_v1";
    try {
      const mod = await importer();
      if (typeof window !== "undefined" && window.sessionStorage) {
        window.sessionStorage.removeItem(storageKey);
      }
      return mod;
    } catch (err) {
      const hasReloaded =
        typeof window !== "undefined" &&
        window.sessionStorage &&
        window.sessionStorage.getItem(storageKey) === "1";

      if (!hasReloaded && typeof window !== "undefined") {
        if (window.sessionStorage) {
          window.sessionStorage.setItem(storageKey, "1");
        }
        window.location.reload();
        return new Promise(() => {});
      }
      throw err;
    }
  });
}

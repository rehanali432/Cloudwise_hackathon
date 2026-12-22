"use client";

import { useEffect, useState } from "react";

/**
 * Returns true on narrow mobile viewports (<640px) after hydration so chart
 * ticks can avoid overlapping labels on 390px screens without hydration mismatches.
 */
export function useCompactViewport() {
  const [isCompact, setIsCompact] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return undefined;
    const media = window.matchMedia("(max-width: 639px)");
    const sync = () => setIsCompact(media.matches);
    sync();

    if (media.addEventListener) {
      media.addEventListener("change", sync);
      return () => media.removeEventListener("change", sync);
    }
    media.addListener(sync);
    return () => media.removeListener(sync);
  }, []);

  return isCompact;
}

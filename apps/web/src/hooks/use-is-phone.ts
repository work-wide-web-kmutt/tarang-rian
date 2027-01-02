import { useSyncExternalStore } from "react";

// Tailwind's `md`, where the header and page layout switch to desktop.
const DESKTOP_QUERY = "(min-width: 48rem)";

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(DESKTOP_QUERY);
  query.addEventListener("change", onChange);

  return () => {
    query.removeEventListener("change", onChange);
  };
}

function getSnapshot(): boolean {
  return !window.matchMedia(DESKTOP_QUERY).matches;
}

export function useIsPhone(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot);
}

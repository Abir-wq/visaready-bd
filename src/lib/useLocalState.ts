"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";

// Lets every component using the same key re-render when it changes.
const listeners = new Set<() => void>();

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  window.addEventListener("storage", onChange); // changes from other tabs
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onChange);
  };
}

function readRaw(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null; // storage blocked (e.g. strict privacy mode)
  }
}

// Like useState, but the value survives a page reload (saved in the browser).
export function useLocalState<T>(key: string, initial: T) {
  const raw = useSyncExternalStore(
    subscribe,
    () => readRaw(key), // in the browser: read the saved value
    () => null // on the server: nothing saved yet, use `initial`
  );

  const value = useMemo<T>(() => {
    if (raw === null) return initial;
    try {
      return JSON.parse(raw) as T;
    } catch {
      return initial; // broken data: start fresh
    }
    // `initial` is a fallback only, so it is left out on purpose.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [raw]);

  const setValue = useCallback(
    (update: T | ((prev: T) => T)) => {
      const current = readRaw(key);
      const prev = current === null ? initial : (JSON.parse(current) as T);
      const next =
        typeof update === "function" ? (update as (p: T) => T)(prev) : update;
      try {
        window.localStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Storage full or blocked: the app still works, it just won't remember.
      }
      listeners.forEach((notify) => notify());
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [key]
  );

  return [value, setValue] as const;
}

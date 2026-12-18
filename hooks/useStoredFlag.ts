"use client";

import { useCallback, useSyncExternalStore } from "react";

/*
 * A boolean remembered in localStorage and shared by every component that reads the same key (a
 * visitor's pause choice for one ambient loop). When storage is unavailable (private browsing,
 * blocked site data) the value lives in memory for the rest of the visit.
 */

const memory = new Map<string, boolean>();
/** Keys whose last write could not be stored: their in-memory value is the truth. */
const unstored = new Set<string>();
const listeners = new Map<string, Set<() => void>>();

function readFlag(key: string): boolean {
  if (unstored.has(key)) return memory.get(key) ?? false;
  try {
    return window.localStorage.getItem(key) === "true";
  } catch {
    return memory.get(key) ?? false;
  }
}

function writeFlag(key: string, value: boolean): void {
  memory.set(key, value);
  try {
    if (value) window.localStorage.setItem(key, "true");
    else window.localStorage.removeItem(key);
    unstored.delete(key);
  } catch {
    unstored.add(key);
  }
  listeners.get(key)?.forEach((listener) => {
    listener();
  });
}

/**
 * Returns the stored flag (false until set, and always false during server rendering and
 * hydration) and a setter. Other tabs follow through the `storage` event.
 */
export function useStoredFlag(key: string): [boolean, (value: boolean) => void] {
  const subscribe = useCallback(
    (callback: () => void) => {
      const set = listeners.get(key) ?? new Set<() => void>();
      listeners.set(key, set);
      set.add(callback);
      const onStorage = (event: StorageEvent): void => {
        if (event.key === key || event.key === null) callback();
      };
      window.addEventListener("storage", onStorage);
      return () => {
        set.delete(callback);
        window.removeEventListener("storage", onStorage);
      };
    },
    [key],
  );
  const value = useSyncExternalStore(
    subscribe,
    () => readFlag(key),
    () => false,
  );
  const setValue = useCallback(
    (next: boolean) => {
      writeFlag(key, next);
    },
    [key],
  );
  return [value, setValue];
}

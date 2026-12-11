"use client";

import { useSyncExternalStore } from "react";
import { getQariList } from "@/lib/quran-helpers";

export const READING_SIZES = [
  { id: "sm", label: "Kecil", scale: 0.875 },
  { id: "md", label: "Normal", scale: 1 },
  { id: "lg", label: "Besar", scale: 1.25 },
] as const;

export const DEFAULT_QARI = "05";

function createPreference(key: string, defaultValue: string, isValid: (value: string) => boolean) {
  const eventName = `${key}-change`;
  let fallback = defaultValue;

  function get() {
    try {
      const saved = window.localStorage.getItem(key);
      return saved && isValid(saved) ? saved : defaultValue;
    } catch {
      return fallback;
    }
  }

  function subscribe(onChange: () => void) {
    function onStorage(event: StorageEvent) {
      if (event.key === key || event.key === null) onChange();
    }
    window.addEventListener("storage", onStorage);
    window.addEventListener(eventName, onChange);
    return () => {
      window.removeEventListener("storage", onStorage);
      window.removeEventListener(eventName, onChange);
    };
  }

  function set(value: string) {
    if (!isValid(value)) return;
    fallback = value;
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Keep the selection for this visit when storage is unavailable.
    }
    window.dispatchEvent(new Event(eventName));
  }

  return { get, set, subscribe, getDefault: () => defaultValue };
}

export const readingSize = createPreference(
  "nurul-quran-font-size",
  "md",
  (id) => READING_SIZES.some((size) => size.id === id),
);

export const readingQari = createPreference(
  "nurul-quran-qari",
  DEFAULT_QARI,
  (id) => getQariList().some((qari) => qari.id === id),
);

export function useReadingSize() {
  const id = useSyncExternalStore(readingSize.subscribe, readingSize.get, readingSize.getDefault);
  return READING_SIZES.find((size) => size.id === id) ?? READING_SIZES[1];
}

export function useReadingQari() {
  return useSyncExternalStore(readingQari.subscribe, readingQari.get, readingQari.getDefault);
}

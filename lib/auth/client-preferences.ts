// lib/auth/client-preferences.ts
// SSR-safe client preference readers using useSyncExternalStore to avoid
// hydration mismatches and synchronous setState inside effects.

"use client";

import { useSyncExternalStore } from "react";

export const STORAGE_PORTAL_KEY = "edvora-last-portal";
export const STORAGE_WORKSPACE_KEY = "edvora-last-workspace";
export const STORAGE_TEACHER_EMAIL_KEY = "edvora-last-teacher-email";

const EMPTY_STRING = "";

function subscribeClientStore(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }
  window.addEventListener("storage", callback);
  return () => window.removeEventListener("storage", callback);
}

/**
 * Reads a non-sensitive UX preference from localStorage safely on the client.
 */
export function useClientPreference(key: string): string {
  return useSyncExternalStore(
    subscribeClientStore,
    () => {
      try {
        return window.localStorage.getItem(key)?.trim() ?? EMPTY_STRING;
      } catch {
        return EMPTY_STRING;
      }
    },
    () => EMPTY_STRING
  );
}

/**
 * Resolves a student's active academy code from `?workspace=` URL param first,
 * falling back to the last used workspace stored in localStorage.
 */
export function useRememberedWorkspace(): string {
  return useSyncExternalStore(
    subscribeClientStore,
    () => {
      try {
        const params = new URLSearchParams(window.location.search);
        const fromUrl = params.get("workspace")?.trim().toLowerCase();
        if (fromUrl) return fromUrl;
        return window.localStorage.getItem(STORAGE_WORKSPACE_KEY)?.trim().toLowerCase() ?? EMPTY_STRING;
      } catch {
        return EMPTY_STRING;
      }
    },
    () => EMPTY_STRING
  );
}

export function saveClientPreference(key: string, value: string): void {
  try {
    const clean = value.trim();
    if (clean) {
      window.localStorage.setItem(key, clean);
    } else {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage access errors in private browsing
  }
}

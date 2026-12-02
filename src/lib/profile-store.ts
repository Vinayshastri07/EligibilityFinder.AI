"use client";

import { useMemo, useSyncExternalStore } from "react";
import type { UserProfile } from "./types";

// Guest-mode storage: the profile never leaves the browser in Phase 1.
// Phase 2 will additionally sync it to Supabase for signed-in users (protected by RLS).

const KEY = "eligibilityfinder.profile.v1";
const EVENT = "eligibilityfinder:profile";

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

const getRaw = () => window.localStorage.getItem(KEY);
const getServerRaw = () => null;
const subscribeNever = () => () => {};

export function saveProfile(profile: UserProfile) {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(profile));
  } catch {
    /* storage may be unavailable (private mode) — ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

export function clearProfile() {
  try {
    window.localStorage.removeItem(KEY);
  } catch {
    /* ignore */
  }
  window.dispatchEvent(new Event(EVENT));
}

/** `ready` is false during server render / hydration so UI can show a skeleton. */
export function useProfile(): { profile: UserProfile | null; ready: boolean } {
  const raw = useSyncExternalStore(subscribe, getRaw, getServerRaw);
  const ready = useSyncExternalStore(subscribeNever, () => true, () => false);
  const profile = useMemo<UserProfile | null>(() => {
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as UserProfile;
      return Array.isArray(parsed.roles) ? parsed : null;
    } catch {
      return null;
    }
  }, [raw]);
  return { profile, ready };
}

/** Immutable get / set by dot path, e.g. "student.level". */
export function getPath(obj: unknown, path: string): unknown {
  return path.split(".").reduce<unknown>((acc, key) => (acc && typeof acc === "object" ? (acc as Record<string, unknown>)[key] : undefined), obj);
}

export function setPath<T extends object>(obj: T, path: string, value: unknown): T {
  const [head, ...rest] = path.split(".");
  const record = obj as Record<string, unknown>;
  if (!rest.length) return { ...obj, [head]: value } as T;
  const child = (record[head] && typeof record[head] === "object" ? record[head] : {}) as object;
  return { ...obj, [head]: setPath(child, rest.join("."), value) } as T;
}

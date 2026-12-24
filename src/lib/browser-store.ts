"use client";

import { useSyncExternalStore } from "react";

export const STATUSES = ["saved", "applied", "interview", "offer", "closed"] as const;
export type Status = (typeof STATUSES)[number];
export type SavedJob = { id: string; title: string; company: string; applyUrl: string; status: Status; savedAt: number; expiresAt: number };

const JOBS = "jobspecs.saved.v1";
const COUNTRY = "jobspecs.country";
const EVENT = "jobspecs:storage";

function read(key: string): string {
  try {
    return localStorage.getItem(key) ?? "";
  } catch {
    return ""; // Storage can be blocked by the browser.
  }
}

/** Returns false when the browser refused to store it. */
function write(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
  } catch {
    return false;
  }
  dispatchEvent(new Event(EVENT));
  return true;
}

function subscribe(onChange: () => void) {
  addEventListener("storage", onChange); // other tabs
  addEventListener(EVENT, onChange); // this tab
  return () => {
    removeEventListener("storage", onChange);
    removeEventListener(EVENT, onChange);
  };
}

const isSavedJob = (j: unknown): j is SavedJob => {
  const v = j as SavedJob | null;
  return (
    typeof v === "object" && v !== null && typeof v.id === "string" && typeof v.title === "string" && typeof v.company === "string" &&
    typeof v.applyUrl === "string" && v.applyUrl.startsWith("https://") && STATUSES.includes(v.status)
  );
};

function parse(raw: string): SavedJob[] {
  try {
    const value: unknown = JSON.parse(raw || "[]");
    return Array.isArray(value) ? value.filter(isSavedJob) : [];
  } catch {
    return [];
  }
}

/** null while the page is still loading, so "nothing saved" never flashes. */
export function useSavedJobs(): SavedJob[] | null {
  const raw = useSyncExternalStore(subscribe, () => read(JOBS), () => null);
  return raw === null ? null : parse(raw);
}

const update = (change: (jobs: SavedJob[]) => SavedJob[]) => write(JOBS, JSON.stringify(change(parse(read(JOBS)))));

export const saveJob = (job: Omit<SavedJob, "status" | "savedAt">) =>
  update((jobs) => [{ ...job, status: "saved", savedAt: Date.now() }, ...jobs.filter((j) => j.id !== job.id)]);
export const removeJob = (id: string) => update((jobs) => jobs.filter((j) => j.id !== id));
export const setStatus = (id: string, status: Status) => update((jobs) => jobs.map((j) => (j.id === id ? { ...j, status } : j)));

export const useStoredCountry = () => useSyncExternalStore(subscribe, () => read(COUNTRY), () => "");
export const storeCountry = (code: string) => write(COUNTRY, code);

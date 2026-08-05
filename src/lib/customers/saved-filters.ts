import { subDays } from "date-fns";

import type { CustomerFilters } from "./use-customer-filters";

export type SavedFilter = {
  id: string;
  name: string;
  filters: CustomerFilters;
};

const STORAGE_KEY = "crm.savedFilters";

const EMPTY: CustomerFilters = {
  search: "",
  status: [],
  company: [],
  phone: "",
  email: "",
  from: undefined,
  to: undefined,
};

const isoDay = (date: Date) => date.toISOString().slice(0, 10);

/**
 * A function rather than a constant because "Recent contacts" is relative to
 * today; a module-level date would be frozen at import time and could differ
 * between the server and client bundles.
 */
export function filterTemplates(today = new Date()): SavedFilter[] {
  return [
    {
      id: "tpl:active-customers",
      name: "Active customers",
      filters: { ...EMPTY, status: ["active"] },
    },
    {
      id: "tpl:recent-contacts",
      name: "Recent contacts",
      filters: { ...EMPTY, from: isoDay(subDays(today, 30)), to: isoDay(today) },
    },
    {
      id: "tpl:inactive-leads",
      name: "Inactive leads",
      filters: { ...EMPTY, status: ["lead", "inactive"] },
    },
  ];
}

function isSavedFilter(value: unknown): value is SavedFilter {
  if (typeof value !== "object" || value === null) return false;
  const candidate = value as Partial<SavedFilter>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.name === "string" &&
    typeof candidate.filters === "object" &&
    candidate.filters !== null
  );
}

/** Returns `[]` on the server, on unparseable JSON, or when a private-mode
 *  localStorage throws. Entries are merged over EMPTY so a partial or
 *  hand-edited record can't produce undefined arrays downstream. */
export function readSavedFilters(): SavedFilter[] {
  if (typeof window === "undefined") return [];

  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
    if (!Array.isArray(parsed)) return [];

    return parsed.filter(isSavedFilter).map((entry) => ({
      id: entry.id,
      name: entry.name,
      filters: { ...EMPTY, ...entry.filters },
    }));
  } catch {
    return [];
  }
}

export function writeSavedFilters(filters: SavedFilter[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(filters));
  } catch {
    // Storage can be full or blocked; the in-memory list still works.
  }
}

export function toSavedFilter(name: string, filters: CustomerFilters): SavedFilter {
  return {
    id: `usr:${crypto.randomUUID()}`,
    name,
    filters: { ...EMPTY, ...filters },
  };
}

export function filtersEqual(a: CustomerFilters, b: CustomerFilters): boolean {
  const sameList = (x: readonly string[], y: readonly string[]) =>
    x.length === y.length && [...x].sort().join() === [...y].sort().join();

  return (
    a.search === b.search &&
    a.phone === b.phone &&
    a.email === b.email &&
    (a.from ?? "") === (b.from ?? "") &&
    (a.to ?? "") === (b.to ?? "") &&
    sameList(a.status, b.status) &&
    sameList(a.company, b.company)
  );
}

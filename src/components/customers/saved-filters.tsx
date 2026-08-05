"use client";

import { useState } from "react";
import { TrashIcon } from "lucide-react";

import {
  filterTemplates,
  filtersEqual,
  readSavedFilters,
  toSavedFilter,
  writeSavedFilters,
  type SavedFilter,
} from "@/lib/customers/saved-filters";
import type { CustomerFilters } from "@/lib/customers/use-customer-filters";
import { cn } from "@/lib/utils";

import { FilterSection, SectionAction, FILTER_INPUT } from "./filter-sections";

export function SavedFilters({
  current,
  onApply,
}: {
  current: CustomerFilters;
  onApply: (filters: CustomerFilters) => void;
}) {
  // Lazy initialiser: localStorage is read once on mount, never during SSR.
  const [saved, setSaved] = useState<SavedFilter[]>(readSavedFilters);
  const [name, setName] = useState("");
  const [naming, setNaming] = useState(false);

  const templates = filterTemplates();
  const hasFilters = !filtersEqual(current, {
    search: current.search,
    status: [],
    company: [],
    phone: "",
    email: "",
    from: undefined,
    to: undefined,
  });

  const persist = (next: SavedFilter[]) => {
    setSaved(next);
    writeSavedFilters(next);
  };

  const submit = (event: React.FormEvent) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;

    persist([...saved, toSavedFilter(trimmed, current)]);
    setName("");
    setNaming(false);
  };

  return (
    <FilterSection
      title="Saved views"
      className="border-b-0"
      action={
        hasFilters && !naming ? (
          <SectionAction onClick={() => setNaming(true)}>+ Save</SectionAction>
        ) : null
      }
    >
      {naming ? (
        <form onSubmit={submit} className="mb-2 flex gap-1.5">
          <input
            autoFocus
            value={name}
            onChange={(event) => setName(event.target.value)}
            onKeyDown={(event) => event.key === "Escape" && setNaming(false)}
            placeholder="View name…"
            aria-label="Saved view name"
            className={cn(FILTER_INPUT, "font-sans")}
          />
          <button
            type="submit"
            className="rounded-[5px] border border-amber bg-amber px-2.5 text-[12px] font-semibold text-primary-foreground"
          >
            Save
          </button>
        </form>
      ) : null}

      {[...templates, ...saved].map((view) => {
        const active = filtersEqual(current, view.filters);
        const removable = !view.id.startsWith("tpl:");

        return (
          <div
            key={view.id}
            className={cn(
              "flex items-center rounded-[5px] text-[13px]",
              active ? "bg-amber-dim text-foreground" : "text-muted-foreground",
              !active && "hover:bg-secondary hover:text-foreground",
            )}
          >
            <button
              type="button"
              onClick={() => onApply(view.filters)}
              aria-current={active ? "true" : undefined}
              className="flex-1 px-2 py-[7px] text-left"
            >
              {view.name}
            </button>
            {removable ? (
              <button
                type="button"
                aria-label={`Delete ${view.name}`}
                onClick={() => persist(saved.filter((item) => item.id !== view.id))}
                className="grid size-7 shrink-0 place-items-center rounded-[5px] text-muted-foreground hover:text-brick"
              >
                <TrashIcon className="size-3.5" />
              </button>
            ) : null}
          </div>
        );
      })}
    </FilterSection>
  );
}

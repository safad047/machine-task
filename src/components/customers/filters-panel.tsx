"use client";

import { useRef, useState } from "react";

import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import type { CustomerQuery } from "@/lib/customers/query-schema";
import type { CustomerStatus } from "@/lib/customers/types";
import type { CustomerFilters } from "@/lib/customers/use-customer-filters";
import { cn } from "@/lib/utils";

import {
  CompanyFilter,
  DateRangeFilter,
  FilterSection,
  SectionAction,
  StatusFilter,
  FILTER_INPUT,
} from "./filter-sections";
import { SavedFilters } from "./saved-filters";

type FiltersPanelProps = {
  query: CustomerQuery;
  companies: string[];
  activeFilterCount: number;
  onChange: (patch: Partial<CustomerFilters>) => void;
  onClearAll: () => void;
};

function CountPill({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full bg-amber px-[7px] py-0.5 font-mono text-[10px] font-semibold text-primary-foreground">
      {children}
    </span>
  );
}

function FiltersBody({
  query,
  companies,
  activeFilterCount,
  onChange,
  onClearAll,
}: FiltersPanelProps) {
  const [phone, setPhone] = useState(query.phone);
  const [email, setEmail] = useState(query.email);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Same 300ms debounce as the topbar search, so typing doesn't rewrite the
  // URL and refetch on every keystroke.
  const debounced = (patch: Partial<CustomerFilters>) => {
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => onChange(patch), 300);
  };

  const clearAll = () => {
    clearTimeout(debounce.current);
    setPhone("");
    setEmail("");
    onClearAll();
  };

  const applySaved = (filters: CustomerFilters) => {
    clearTimeout(debounce.current);
    setPhone(filters.phone);
    setEmail(filters.email);
    onChange(filters);
  };

  return (
    <>
      <div className="flex-1 overflow-y-auto py-1">
        <StatusFilter
          selected={query.status}
          onChange={(status: CustomerStatus[]) => onChange({ status })}
        />

        <CompanyFilter
          selected={query.company}
          companies={companies}
          onChange={(company) => onChange({ company })}
        />

        <DateRangeFilter
          from={query.from}
          to={query.to}
          onChange={(range) => onChange(range)}
        />

        <FilterSection
          title="Match"
          action={
            phone || email ? (
              <SectionAction
                onClick={() => {
                  clearTimeout(debounce.current);
                  setPhone("");
                  setEmail("");
                  onChange({ phone: "", email: "" });
                }}
              >
                Clear
              </SectionAction>
            ) : null
          }
        >
          <div className="space-y-2.5">
            <input
              value={phone}
              onChange={(event) => {
                setPhone(event.target.value);
                debounced({ phone: event.target.value });
              }}
              placeholder="Phone contains"
              aria-label="Filter by phone"
              className={FILTER_INPUT}
            />
            <input
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                debounced({ email: event.target.value });
              }}
              placeholder="Email contains"
              aria-label="Filter by email"
              className={FILTER_INPUT}
            />
          </div>
        </FilterSection>

        <SavedFilters
          current={{
            search: query.search,
            status: query.status,
            company: query.company,
            phone: query.phone,
            email: query.email,
            from: query.from,
            to: query.to,
          }}
          onApply={applySaved}
        />
      </div>

      {/* No "Apply" button: filters commit as they change, so the reference's
          two-button footer collapses to the one action that still has meaning. */}
      <div className="border-t border-line-2 px-4 py-3">
        <button
          type="button"
          onClick={clearAll}
          disabled={activeFilterCount === 0}
          className="w-full rounded-md border border-line bg-secondary px-3 py-2 text-[13px] font-medium hover:border-muted-foreground disabled:pointer-events-none disabled:opacity-50"
        >
          Clear all
        </button>
      </div>
    </>
  );
}

/** Fixed pane from lg up; below that the same body renders inside a drawer. */
export function FiltersPane(props: FiltersPanelProps) {
  return (
    <aside
      aria-label="Filters"
      className="hidden w-61 shrink-0 flex-col overflow-hidden border-r border-line-2 bg-card lg:flex"
    >
      <div className="flex items-center gap-2.5 border-b border-line-2 px-4 pt-4 pb-3">
        <h2 className="mr-auto font-heading text-[13px] font-semibold tracking-[.02em]">
          Filters
        </h2>
        {props.activeFilterCount > 0 ? (
          <CountPill>{props.activeFilterCount} active</CountPill>
        ) : null}
      </div>
      <FiltersBody {...props} />
    </aside>
  );
}

export function FiltersDrawer({
  open,
  onOpenChange,
  ...props
}: FiltersPanelProps & {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="left"
        showCloseButton={false}
        className="flex w-[min(310px,88vw)] flex-col gap-0 border-r border-line bg-card p-0 lg:hidden"
      >
        <div className="flex items-center gap-2.5 border-b border-line-2 px-4 pt-4 pb-3">
          <SheetTitle className="mr-auto font-heading text-[13px] font-semibold tracking-[.02em]">
            Filters
          </SheetTitle>
          {props.activeFilterCount > 0 ? (
            <CountPill>{props.activeFilterCount} active</CountPill>
          ) : null}
          <button
            type="button"
            aria-label="Close filters"
            onClick={() => onOpenChange(false)}
            className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
          >
            <span aria-hidden className="text-base leading-none">
              ×
            </span>
          </button>
        </div>
        <FiltersBody {...props} />
      </SheetContent>
    </Sheet>
  );
}

export function FiltersButton({
  count,
  onClick,
  className,
}: {
  count: number;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "inline-flex h-9 items-center gap-1.5 rounded-md border border-line bg-secondary px-3 text-[13px] font-medium hover:border-muted-foreground lg:hidden",
        className,
      )}
    >
      Filters
      {count > 0 ? <CountPill>{count}</CountPill> : null}
    </button>
  );
}

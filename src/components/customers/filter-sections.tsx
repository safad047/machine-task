import { XIcon } from "lucide-react";

import { Checkbox } from "@/components/ui/checkbox";
import {
  CUSTOMER_STATUSES,
  CUSTOMER_STATUS_LABELS,
  type CustomerStatus,
} from "@/lib/customers/types";
import { cn } from "@/lib/utils";

export const FILTER_INPUT =
  "w-full rounded-[5px] border border-line bg-secondary px-2.5 py-1.5 font-mono text-[13px] text-foreground placeholder:font-sans placeholder:text-muted-foreground focus:border-cyan focus:outline-none";

export function FilterSection({
  title,
  action,
  className,
  children,
}: {
  title: string;
  action?: React.ReactNode;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <section className={cn("border-b border-line-2 px-4 py-3.5", className)}>
      <h3 className="mb-2.5 flex items-center justify-between font-mono text-[10px] font-medium tracking-[.13em] text-muted-foreground uppercase">
        {title}
        {action}
      </h3>
      {children}
    </section>
  );
}

export function SectionAction({
  children,
  ...props
}: React.ComponentProps<"button">) {
  return (
    <button
      type="button"
      className="font-sans text-[10px] tracking-[.06em] text-cyan normal-case hover:text-amber"
      {...props}
    >
      {children}
    </button>
  );
}

export function StatusFilter({
  selected,
  onChange,
}: {
  selected: CustomerStatus[];
  onChange: (status: CustomerStatus[]) => void;
}) {
  const toggle = (status: CustomerStatus, checked: boolean) =>
    onChange(
      checked ? [...selected, status] : selected.filter((item) => item !== status),
    );

  return (
    <FilterSection
      title="Status"
      action={
        selected.length > 0 ? (
          <SectionAction onClick={() => onChange([])}>Clear</SectionAction>
        ) : null
      }
    >
      {CUSTOMER_STATUSES.map((status) => {
        const checked = selected.includes(status);
        return (
          <label
            key={status}
            className={cn(
              "flex cursor-pointer items-center gap-2.5 py-[5px] text-[13px]",
              checked ? "text-foreground" : "text-muted-foreground hover:text-foreground",
            )}
          >
            <Checkbox
              checked={checked}
              onCheckedChange={(next) => toggle(status, next)}
              className="size-[15px] rounded-[3px]"
            />
            {CUSTOMER_STATUS_LABELS[status]}
          </label>
        );
      })}
    </FilterSection>
  );
}

export function CompanyFilter({
  selected,
  companies,
  onChange,
}: {
  selected: string[];
  companies: string[];
  onChange: (companies: string[]) => void;
}) {
  const available = companies.filter((company) => !selected.includes(company));

  return (
    <FilterSection
      title="Company"
      action={
        selected.length > 0 ? (
          <SectionAction onClick={() => onChange([])}>Clear</SectionAction>
        ) : null
      }
    >
      {selected.length > 0 ? (
        <div className="mb-2 flex flex-wrap gap-[5px]">
          {selected.map((company) => (
            <span
              key={company}
              className="inline-flex items-center gap-1.5 rounded-[4px] border border-line bg-secondary py-[3px] pr-[5px] pl-2.5 text-[12px]"
            >
              {company}
              <button
                type="button"
                aria-label={`Remove ${company}`}
                onClick={() => onChange(selected.filter((item) => item !== company))}
                className="text-muted-foreground hover:text-brick"
              >
                <XIcon className="size-3.5" />
              </button>
            </span>
          ))}
        </div>
      ) : null}

      {/* A native select is the shortest control that both lists every known
          company and stays keyboard-accessible; the chips above carry removal. */}
      <select
        value=""
        aria-label="Add company filter"
        disabled={available.length === 0}
        onChange={(event) => onChange([...selected, event.target.value])}
        className={cn(FILTER_INPUT, "font-sans disabled:opacity-50")}
      >
        <option value="" disabled>
          {available.length > 0 ? "Add company…" : "All companies selected"}
        </option>
        {available.map((company) => (
          <option key={company} value={company}>
            {company}
          </option>
        ))}
      </select>
    </FilterSection>
  );
}

export function DateRangeFilter({
  from,
  to,
  onChange,
}: {
  from: string | undefined;
  to: string | undefined;
  onChange: (range: { from?: string; to?: string }) => void;
}) {
  return (
    <FilterSection
      title="Last contact"
      action={
        from || to ? (
          <SectionAction onClick={() => onChange({ from: undefined, to: undefined })}>
            Clear
          </SectionAction>
        ) : null
      }
    >
      <div className="grid grid-cols-2 gap-2">
        <div>
          <label
            htmlFor="filter-from"
            className="mb-1 block font-mono text-[10px] tracking-[.08em] text-muted-foreground"
          >
            FROM
          </label>
          <input
            id="filter-from"
            type="date"
            value={from ?? ""}
            max={to}
            onChange={(event) => onChange({ from: event.target.value || undefined })}
            className={FILTER_INPUT}
          />
        </div>
        <div>
          <label
            htmlFor="filter-to"
            className="mb-1 block font-mono text-[10px] tracking-[.08em] text-muted-foreground"
          >
            TO
          </label>
          <input
            id="filter-to"
            type="date"
            value={to ?? ""}
            min={from}
            onChange={(event) => onChange({ to: event.target.value || undefined })}
            className={FILTER_INPUT}
          />
        </div>
      </div>
    </FilterSection>
  );
}

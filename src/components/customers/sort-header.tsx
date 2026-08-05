import { ArrowDownIcon, ArrowUpDownIcon, ArrowUpIcon } from "lucide-react";

import type { CustomerQuery } from "@/lib/customers/query-schema";
import type { SortField } from "@/lib/customers/types";
import { cn } from "@/lib/utils";

export const TABLE_HEAD_CLASS =
  "sticky top-0 z-2 border-b border-line bg-background px-3.5 py-2.5 text-left font-mono text-[10px] font-medium tracking-[.13em] whitespace-nowrap text-muted-foreground uppercase";

export function SortHeader({
  field,
  label,
  query,
  onSort,
  className,
}: {
  field: SortField;
  label: string;
  query: CustomerQuery;
  onSort: (field: SortField) => void;
  className?: string;
}) {
  const active = query.sort === field;
  const Arrow = query.dir === "asc" ? ArrowUpIcon : ArrowDownIcon;

  return (
    <th
      scope="col"
      aria-sort={active ? (query.dir === "asc" ? "ascending" : "descending") : "none"}
      className={cn(TABLE_HEAD_CLASS, className)}
    >
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1.5 tracking-[inherit] uppercase hover:text-amber"
      >
        {label}
        {active ? (
          <Arrow aria-hidden="true" className="size-3" />
        ) : (
          <ArrowUpDownIcon aria-hidden="true" className="size-3 opacity-60" />
        )}
      </button>
    </th>
  );
}

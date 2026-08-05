"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import { parseCustomerQuery, type CustomerQuery } from "./query-schema";

export type CustomerFilters = Pick<
  CustomerQuery,
  "search" | "status" | "company" | "phone" | "email" | "from" | "to"
>;

const DEFAULTS: Record<string, string> = {
  sort: "position",
  dir: "asc",
  page: "1",
  pageSize: "10",
};

function toSearchParams(query: CustomerQuery): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string) => {
    // Defaults are implied by the schema, so leaving them out keeps shared
    // URLs readable.
    if (value && value !== DEFAULTS[key]) params.set(key, value);
  };

  set("search", query.search);
  set("status", query.status.join(","));
  set("company", query.company.join(","));
  set("phone", query.phone);
  set("email", query.email);
  set("from", query.from ?? "");
  set("to", query.to ?? "");
  set("sort", query.sort);
  set("dir", query.dir);
  set("page", String(query.page));
  set("pageSize", String(query.pageSize));

  return params;
}

function countActiveFilters(query: CustomerQuery): number {
  return (
    query.status.length +
    query.company.length +
    (query.phone ? 1 : 0) +
    (query.email ? 1 : 0) +
    (query.from ? 1 : 0) +
    (query.to ? 1 : 0)
  );
}

/**
 * Holds the list's search, filter, sort and pagination state in the URL so
 * views are shareable and survive a refresh. Parsed with the same schema the
 * API uses, so a hand-edited URL can never produce an invalid query.
 */
export function useCustomerFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = parseCustomerQuery(new URLSearchParams(searchParams.toString()));

  const push = (next: CustomerQuery) => {
    const params = toSearchParams(next);
    router.replace(params.size ? `${pathname}?${params}` : pathname, {
      scroll: false,
    });
  };

  return {
    query,
    activeFilterCount: countActiveFilters(query),

    // Any filter change returns to page 1, otherwise a narrower result set can
    // strand the user on a page that no longer exists.
    setFilters: (patch: Partial<CustomerFilters>) =>
      push({ ...query, ...patch, page: 1 }),

    setSort: (sort: CustomerQuery["sort"]) =>
      push({
        ...query,
        sort,
        dir: query.sort === sort && query.dir === "asc" ? "desc" : "asc",
        page: 1,
      }),

    // Clamped against the caller's page count so `?page=999` lands on the last
    // real page instead of an empty table the empty state would blame on filters.
    setPage: (page: number, pageCount = Number.POSITIVE_INFINITY) =>
      push({ ...query, page: Math.min(Math.max(1, page), Math.max(1, pageCount)) }),
    setPageSize: (pageSize: CustomerQuery["pageSize"]) =>
      push({ ...query, pageSize, page: 1 }),

    clearAll: () => router.replace(pathname, { scroll: false }),
  };
}

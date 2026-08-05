"use client";

import { useRef, useState } from "react";

import { Topbar, TopbarSearch } from "@/components/layout/topbar";
import { useCustomers } from "@/lib/customers/queries";
import { useCustomerFilters } from "@/lib/customers/use-customer-filters";

export function CustomersView() {
  const { query, setFilters } = useCustomerFilters();
  const { data, isPending, isError, error } = useCustomers(query);

  const [searchInput, setSearchInput] = useState(query.search);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  // Debounced so typing doesn't rewrite the URL and refetch on every keystroke.
  const onSearchChange = (value: string) => {
    setSearchInput(value);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setFilters({ search: value }), 300);
  };

  return (
    <>
      <Topbar
        search={
          <TopbarSearch
            value={searchInput}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search name, email, or company…"
            aria-label="Search customers"
          />
        }
      />

      <div className="px-3.5 pt-5 sm:px-5.5">
        <h1 className="text-[26px] leading-none font-bold tracking-tight">Customers</h1>
        <p className="mt-1.5 text-[13px] text-muted-foreground">
          {isError
            ? error.message
            : isPending
              ? "Loading…"
              : `${data.total} of ${data.unfilteredTotal} customers`}
        </p>
      </div>
    </>
  );
}

"use client";

import { useRef, useState } from "react";

import { Topbar, TopbarSearch } from "@/components/layout/topbar";
import { useCustomers } from "@/lib/customers/queries";
import { useCustomerFilters } from "@/lib/customers/use-customer-filters";

import { CustomerTable } from "./customer-table";
import { PaginationBar } from "./pagination-bar";
import { TableSkeleton } from "./table-skeleton";

export function CustomersView() {
  const { query, setFilters, setSort, setPage, setPageSize } = useCustomerFilters();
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

      {isPending ? (
        <TableSkeleton rows={query.pageSize} />
      ) : isError ? (
        <div className="px-3.5 py-10 text-center sm:px-5.5">
          <p className="font-heading text-[15px] font-semibold text-brick">
            Could not load customers
          </p>
          <p className="mt-1.5 text-[13px] text-muted-foreground">{error.message}</p>
        </div>
      ) : data.total === 0 ? (
        <div className="px-3.5 py-10 text-center sm:px-5.5">
          <p className="font-heading text-[15px] font-semibold">No customers found</p>
          <p className="mt-1.5 text-[13px] text-muted-foreground">
            {data.unfilteredTotal > 0
              ? "No results match the current search and filters."
              : "Add your first customer to get started."}
          </p>
        </div>
      ) : (
        <>
          <CustomerTable customers={data.data} query={query} onSort={setSort} />
          <PaginationBar
            page={data.page}
            pageCount={data.pageCount}
            pageSize={data.pageSize}
            total={data.total}
            onPageChange={setPage}
            onPageSizeChange={setPageSize}
          />
        </>
      )}
    </>
  );
}

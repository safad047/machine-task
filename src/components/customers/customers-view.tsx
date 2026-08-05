"use client";

import { useRef, useState } from "react";

import { Topbar, TopbarSearch } from "@/components/layout/topbar";
import { useCustomers } from "@/lib/customers/queries";
import { useCustomerFilters } from "@/lib/customers/use-customer-filters";

import { CustomerDetailsDrawer } from "./customer-details-drawer";
import { CustomerFormDialog } from "./customer-form-dialog";
import { CustomerTable } from "./customer-table";
import { DeleteCustomerDialog } from "./delete-customer-dialog";
import { FiltersButton, FiltersDrawer, FiltersPane } from "./filters-panel";
import { PaginationBar } from "./pagination-bar";
import { TableSkeleton } from "./table-skeleton";

export function CustomersView() {
  const {
    query,
    activeFilterCount,
    setFilters,
    setSort,
    setPage,
    setPageSize,
    clearAll,
  } = useCustomerFilters();
  const { data, isPending, isFetching, isError, error } = useCustomers(query);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchInput, setSearchInput] = useState(query.search);
  const [adding, setAdding] = useState(false);
  const [viewingId, setViewingId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const debounce = useRef<ReturnType<typeof setTimeout>>(undefined);

  const onSearchChange = (value: string) => {
    setSearchInput(value);
    clearTimeout(debounce.current);
    debounce.current = setTimeout(() => setFilters({ search: value }), 300);
  };

  const companies = data?.companies ?? [];

  // Resolved against the live list rather than held as a snapshot, so an edit
  // refreshes the open drawer and a delete dismisses whatever it was showing.
  const byId = (id: string | null) =>
    id ? data?.data.find((customer) => customer.id === id) : undefined;

  const viewing = byId(viewingId);
  const editing = byId(editingId);
  const deleting = byId(deletingId);

  return (
    <div className="flex min-h-0 flex-1">
      <FiltersPane
        query={query}
        companies={companies}
        activeFilterCount={activeFilterCount}
        onChange={setFilters}
        onClearAll={clearAll}
      />

      <FiltersDrawer
        open={drawerOpen}
        onOpenChange={setDrawerOpen}
        query={query}
        companies={companies}
        activeFilterCount={activeFilterCount}
        onChange={setFilters}
        onClearAll={() => {
          clearAll();
          setDrawerOpen(false);
        }}
      />

      <div className="flex min-w-0 flex-1 flex-col sm:overflow-hidden">
        <Topbar
          search={
            <TopbarSearch
              value={searchInput}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search name, email, or company…"
              aria-label="Search customers"
            />
          }
        >
          <FiltersButton count={activeFilterCount} onClick={() => setDrawerOpen(true)} />
          <button
            type="button"
            onClick={() => setAdding(true)}
            className="inline-flex h-9 items-center rounded-md bg-amber px-3.5 text-[13px] font-semibold text-primary-foreground hover:bg-amber/90"
          >
            Add customer
          </button>
        </Topbar>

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
            <CustomerTable
              customers={data.data}
              query={query}
              onSort={setSort}
              busy={isFetching}
              onSelect={(customer) => setViewingId(customer.id)}
              onEdit={(customer) => setEditingId(customer.id)}
              onDelete={(customer) => setDeletingId(customer.id)}
            />
            <PaginationBar
              page={data.page}
              pageCount={data.pageCount}
              pageSize={data.pageSize}
              total={data.total}
              onPageChange={(page) => setPage(page, data.pageCount)}
              onPageSizeChange={setPageSize}
            />
          </>
        )}
      </div>

      {/* Both forms mount on demand so react-hook-form starts from fresh
          defaults each time rather than retaining the last session's input. */}
      {adding ? <CustomerFormDialog open onOpenChange={setAdding} /> : null}

      {editing ? (
        <CustomerFormDialog
          customer={editing}
          open
          onOpenChange={(open) => !open && setEditingId(null)}
        />
      ) : null}

      {viewing ? (
        <CustomerDetailsDrawer
          customer={viewing}
          open
          onOpenChange={(open) => !open && setViewingId(null)}
          onEdit={() => {
            setEditingId(viewing.id);
            setViewingId(null);
          }}
          onDelete={() => setDeletingId(viewing.id)}
        />
      ) : null}

      {deleting ? (
        <DeleteCustomerDialog
          customer={deleting}
          open
          onOpenChange={(open) => !open && setDeletingId(null)}
          onDeleted={() => setViewingId(null)}
        />
      ) : null}
    </div>
  );
}

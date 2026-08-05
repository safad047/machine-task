import { format, parseISO } from "date-fns";
import { PencilIcon, Trash2Icon } from "lucide-react";

import type { CustomerQuery } from "@/lib/customers/query-schema";
import type { Customer, SortField } from "@/lib/customers/types";
import { cn } from "@/lib/utils";

import { InitialsAvatar } from "./initials-avatar";
import { SortHeader, TABLE_HEAD_CLASS } from "./sort-header";
import { StatusTag } from "./status-tag";

const CELL =
  "border-b border-line-2 px-3.5 py-2.5 align-middle md:group-hover:bg-card max-md:block max-md:min-w-0 max-md:border-b-0 max-md:p-0";

// Below md each row is a card, so these cells grow a mono label from `content`
// in place of the hidden column header.
const LABELLED_CELL =
  "max-md:col-span-full max-md:grid max-md:grid-cols-[84px_minmax(0,1fr)] max-md:items-baseline max-md:gap-3 max-md:border-t max-md:border-line-2 max-md:py-[7px] max-md:before:font-mono max-md:before:text-[10px] max-md:before:tracking-[.11em] max-md:before:text-muted-foreground max-md:before:uppercase";

const MONO_CELL = "font-mono text-[12.5px] text-muted-foreground max-md:break-words";

export function CustomerTable({
  customers,
  query,
  onSort,
  busy,
  onSelect,
  onEdit,
  onDelete,
}: {
  customers: Customer[];
  query: CustomerQuery;
  onSort: (field: SortField) => void;
  busy?: boolean;
  onSelect: (customer: Customer) => void;
  onEdit: (customer: Customer) => void;
  onDelete: (customer: Customer) => void;
}) {
  return (
    <div
      aria-busy={busy}
      className={cn(
        "mt-4 flex-1 overflow-auto px-3.5 transition-opacity max-md:overflow-visible sm:px-5.5",
        busy && "opacity-60",
      )}
    >
      <table className="block w-full border-separate border-spacing-0 md:table md:min-w-[1000px]">
        <thead className="max-md:hidden">
          <tr>
            <SortHeader field="name" label="Name" query={query} onSort={onSort} />
            <SortHeader field="email" label="Email" query={query} onSort={onSort} />
            <th scope="col" className={TABLE_HEAD_CLASS}>
              Phone
            </th>
            <SortHeader field="company" label="Company" query={query} onSort={onSort} />
            <SortHeader field="status" label="Status" query={query} onSort={onSort} />
            <SortHeader
              field="lastContactDate"
              label="Last contact"
              query={query}
              onSort={onSort}
              className="w-[1%]"
            />
            <th scope="col" className={cn(TABLE_HEAD_CLASS, "w-[1%]")}>
              Actions
            </th>
          </tr>
        </thead>
        <tbody className="max-md:grid max-md:gap-2.5">
          {customers.map((customer) => (
            <tr
              key={customer.id}
              tabIndex={0}
              aria-label={`View ${customer.name}`}
              onClick={() => onSelect(customer)}
              onKeyDown={(event) => {
                if (event.key === "Enter") onSelect(customer);
              }}
              className="group cursor-pointer max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:rounded-[9px] max-md:border max-md:border-line-2 max-md:bg-card max-md:p-3 max-md:hover:border-line"
            >
              <td className={cn(CELL, "max-md:col-start-1 max-md:row-start-1")}>
                <div className="flex items-center gap-2.5">
                  <InitialsAvatar name={customer.name} className="max-md:size-8.5" />
                  <div className="min-w-0">
                    <div className="font-semibold max-md:text-[14px]">{customer.name}</div>
                    <div className="text-[12px] text-muted-foreground">{customer.role}</div>
                  </div>
                </div>
              </td>

              <td
                className={cn(
                  CELL,
                  LABELLED_CELL,
                  MONO_CELL,
                  "max-md:row-start-3 max-md:mt-[11px] max-md:before:content-['Email']",
                )}
              >
                {customer.email}
              </td>

              <td
                className={cn(
                  CELL,
                  LABELLED_CELL,
                  MONO_CELL,
                  "max-md:row-start-4 max-md:before:content-['Phone']",
                )}
              >
                {customer.phone}
              </td>

              <td
                className={cn(
                  CELL,
                  LABELLED_CELL,
                  "max-md:row-start-5 max-md:before:content-['Company']",
                )}
              >
                {customer.company}
              </td>

              <td
                className={cn(
                  CELL,
                  "max-md:col-span-full max-md:row-start-2 max-md:pt-[11px]",
                )}
              >
                <StatusTag status={customer.status} />
              </td>

              <td
                className={cn(
                  CELL,
                  LABELLED_CELL,
                  "w-[1%] whitespace-nowrap max-md:w-auto max-md:row-start-6 max-md:before:content-['Last_contact']",
                )}
              >
                <time
                  dateTime={customer.lastContactDate}
                  className="font-mono text-[12.5px] text-muted-foreground"
                >
                  {format(parseISO(customer.lastContactDate), "dd MMM")}
                </time>
              </td>

              <td
                className={cn(
                  CELL,
                  "w-[1%] whitespace-nowrap max-md:col-start-2 max-md:row-start-1 max-md:w-auto",
                )}
              >
                <div
                  className="flex items-center justify-end gap-0.5"
                  onClick={(event) => event.stopPropagation()}
                >
                  <button
                    type="button"
                    aria-label={`Edit ${customer.name}`}
                    onClick={() => onEdit(customer)}
                    className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-secondary hover:text-foreground"
                  >
                    <PencilIcon className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Delete ${customer.name}`}
                    onClick={() => onDelete(customer)}
                    className="grid size-7 place-items-center rounded-md text-muted-foreground hover:bg-brick-dim hover:text-brick"
                  >
                    <Trash2Icon className="size-3.5" />
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

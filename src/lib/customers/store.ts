import { generateCustomers } from "./seed";
import type { CustomerQuery } from "./query-schema";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "./types";

// In-memory store. Held on globalThis so the dataset survives dev-server hot
// reloads, which otherwise re-evaluate this module and discard every mutation.
// Trade-off: state resets on a real restart and is per-process, so this is a
// stand-in for a database, not a production persistence layer.
const globalStore = globalThis as typeof globalThis & {
  __customerStore?: Customer[];
};

function getStore(): Customer[] {
  globalStore.__customerStore ??= generateCustomers(150);
  return globalStore.__customerStore;
}

export type CustomerListResult = {
  data: Customer[];
  total: number;
  page: number;
  pageSize: number;
  pageCount: number;
  /** Total before filters, so the UI can show "x of y". */
  unfilteredTotal: number;
};

function matchesDigits(phone: string, term: string): boolean {
  // Compare digits only, so "5551234" matches "+1 (555) 123-4567" regardless
  // of how either side is punctuated.
  const digits = (value: string) => value.replace(/\D/g, "");
  const termDigits = digits(term);
  if (!termDigits) return true;
  return digits(phone).includes(termDigits);
}

export function filterCustomers(
  customers: readonly Customer[],
  query: CustomerQuery,
): Customer[] {
  const search = query.search.toLowerCase();
  const emailTerm = query.email.toLowerCase();
  const companies = new Set(query.company);

  return customers.filter((customer) => {
    // Global search spans name, email and company per the spec.
    if (search) {
      const haystack = `${customer.name} ${customer.email} ${customer.company}`.toLowerCase();
      if (!haystack.includes(search)) return false;
    }

    // Empty filter arrays mean "no constraint" rather than "match nothing".
    if (query.status.length > 0 && !query.status.includes(customer.status)) {
      return false;
    }

    if (companies.size > 0 && !companies.has(customer.company)) return false;

    if (emailTerm && !customer.email.toLowerCase().includes(emailTerm)) return false;

    if (query.phone && !matchesDigits(customer.phone, query.phone)) return false;

    // Both bounds are inclusive; ISO date strings compare correctly as strings.
    if (query.from && customer.lastContactDate < query.from) return false;
    if (query.to && customer.lastContactDate > query.to) return false;

    return true;
  });
}

export function sortCustomers(
  customers: Customer[],
  sort: CustomerQuery["sort"],
  dir: CustomerQuery["dir"],
): Customer[] {
  const direction = dir === "asc" ? 1 : -1;

  return [...customers].sort((a, b) => {
    const left = a[sort];
    const right = b[sort];

    const comparison =
      typeof left === "number" && typeof right === "number"
        ? left - right
        : // localeCompare keeps accented names in a sensible order.
          String(left).localeCompare(String(right), undefined, { sensitivity: "base" });

    // Fall back to position for a stable, deterministic order on ties.
    return comparison !== 0 ? comparison * direction : a.position - b.position;
  });
}

export function queryCustomers(query: CustomerQuery): CustomerListResult {
  const store = getStore();
  const filtered = filterCustomers(store, query);
  const sorted = sortCustomers(filtered, query.sort, query.dir);

  const total = sorted.length;
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize));
  // Clamp so deleting the last row of the final page can't strand the user on
  // an out-of-range page showing nothing.
  const page = Math.min(query.page, pageCount);
  const start = (page - 1) * query.pageSize;

  return {
    data: sorted.slice(start, start + query.pageSize),
    total,
    page,
    pageSize: query.pageSize,
    pageCount,
    unfilteredTotal: store.length,
  };
}

export function getCustomer(id: string): Customer | undefined {
  return getStore().find((customer) => customer.id === id);
}

export function listCompanies(): string[] {
  return [...new Set(getStore().map((customer) => customer.company))].sort();
}

export function createCustomer(input: CreateCustomerInput): Customer {
  const store = getStore();
  const maxPosition = store.reduce((max, c) => Math.max(max, c.position), -1);

  const customer: Customer = {
    ...input,
    id: `cus-${crypto.randomUUID().slice(0, 8)}`,
    createdAt: new Date().toISOString().slice(0, 10),
    position: maxPosition + 1,
    interactions: [],
  };

  store.push(customer);
  return customer;
}

export function updateCustomer(
  id: string,
  input: UpdateCustomerInput,
): Customer | undefined {
  const store = getStore();
  const index = store.findIndex((customer) => customer.id === id);
  if (index === -1) return undefined;

  const updated = { ...store[index]!, ...input };
  store[index] = updated;
  return updated;
}

export function deleteCustomer(id: string): boolean {
  const store = getStore();
  const index = store.findIndex((customer) => customer.id === id);
  if (index === -1) return false;

  store.splice(index, 1);
  return true;
}

/**
 * Applies a drag-and-drop reorder by rewriting `position` for the given ids.
 * Only the moved subset is sent, so positions are reassigned from the lowest
 * position currently held by those ids.
 */
export function reorderCustomers(orderedIds: string[]): Customer[] {
  const store = getStore();
  const affected = orderedIds
    .map((id) => store.find((customer) => customer.id === id))
    .filter((customer): customer is Customer => Boolean(customer));

  const positions = affected.map((customer) => customer.position).sort((a, b) => a - b);

  affected.forEach((customer, index) => {
    customer.position = positions[index]!;
  });

  return affected;
}

export function listCustomers(): Customer[] {
  return getStore();
}

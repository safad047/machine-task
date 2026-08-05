import type { CustomerQuery } from "./query-schema";
import type { CustomerStats } from "./stats";
import type { CustomerListResult } from "./store";
import type {
  CreateCustomerInput,
  Customer,
  UpdateCustomerInput,
} from "./types";

// Derived from the store's result type so the two can't drift: the GET handler
// returns exactly this shape, spreading the query result and adding `companies`.
export type CustomerListResponse = CustomerListResult & {
  companies: string[];
};

export function buildCustomerSearchParams(query: CustomerQuery): URLSearchParams {
  const params = new URLSearchParams();
  const set = (key: string, value: string | number | undefined) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  };

  set("search", query.search);
  set("status", query.status.join(","));
  set("company", query.company.join(","));
  set("phone", query.phone);
  set("email", query.email);
  set("from", query.from);
  set("to", query.to);
  set("sort", query.sort);
  set("dir", query.dir);
  set("page", query.page);
  set("pageSize", query.pageSize);

  return params;
}

async function request<T>(url: string, init?: RequestInit): Promise<T> {
  const response = await fetch(url, {
    ...init,
    headers: init?.body ? { "Content-Type": "application/json" } : undefined,
  });

  if (!response.ok) {
    // The API returns `{ message }` on every error path; fall back in case a
    // proxy or runtime failure returns something else.
    const body = await response.json().catch(() => null);
    throw new Error(body?.message ?? `Request failed with ${response.status}`);
  }

  return response.json();
}

export function fetchCustomers(query: CustomerQuery): Promise<CustomerListResponse> {
  return request(`/api/customers?${buildCustomerSearchParams(query)}`);
}

export function fetchStats(): Promise<CustomerStats> {
  return request("/api/stats");
}

export function createCustomer(input: CreateCustomerInput): Promise<Customer> {
  return request("/api/customers", {
    method: "POST",
    body: JSON.stringify(input),
  });
}

export function updateCustomer(
  id: string,
  input: UpdateCustomerInput,
): Promise<Customer> {
  return request(`/api/customers/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
}

export function deleteCustomer(id: string): Promise<{ id: string }> {
  return request(`/api/customers/${id}`, { method: "DELETE" });
}

export function reorderCustomers(orderedIds: string[]): Promise<{ updated: Customer[] }> {
  return request("/api/customers", {
    method: "PATCH",
    body: JSON.stringify({ orderedIds }),
  });
}

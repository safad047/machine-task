"use client";

import {
  useMutation,
  useQuery,
  useQueryClient,
  keepPreviousData,
} from "@tanstack/react-query";
import { toast } from "sonner";

import * as api from "./api";
import type { CustomerQuery } from "./query-schema";
import type { CreateCustomerInput, UpdateCustomerInput } from "./types";

export const customerKeys = {
  all: ["customers"] as const,
  list: (query: CustomerQuery) => ["customers", "list", query] as const,
};

export function useCustomers(query: CustomerQuery) {
  return useQuery({
    queryKey: customerKeys.list(query),
    queryFn: () => api.fetchCustomers(query),
    // Keeps the previous page on screen while the next one loads, so paging
    // and filtering don't flash an empty table.
    placeholderData: keepPreviousData,
  });
}

function useCustomerMutation<TVariables, TData>(
  mutationFn: (variables: TVariables) => Promise<TData>,
  successMessage: string,
) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: customerKeys.all });
      toast.success(successMessage);
    },
    onError: (error: Error) => toast.error(error.message),
  });
}

export function useCreateCustomer() {
  return useCustomerMutation(
    (input: CreateCustomerInput) => api.createCustomer(input),
    "Customer added",
  );
}

export function useUpdateCustomer() {
  return useCustomerMutation(
    ({ id, ...input }: UpdateCustomerInput & { id: string }) =>
      api.updateCustomer(id, input),
    "Customer updated",
  );
}

export function useDeleteCustomer() {
  return useCustomerMutation((id: string) => api.deleteCustomer(id), "Customer deleted");
}

export function useReorderCustomers() {
  return useCustomerMutation(
    (orderedIds: string[]) => api.reorderCustomers(orderedIds),
    "Order saved",
  );
}
